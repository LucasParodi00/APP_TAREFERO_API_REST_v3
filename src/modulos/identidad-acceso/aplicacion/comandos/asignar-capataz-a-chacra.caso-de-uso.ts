import { randomUUID } from 'crypto';
import { RepositorioAsignacionesTerritoriales } from '../../dominio/repositorios/repositorio-asignaciones-territoriales';
import { RepositorioCuentasEmpresa } from '../../dominio/repositorios/repositorio-cuentas-empresa';
import { ResolvedorChacra, ChacraAcceso } from '../puertos/resolvedor-chacra.puerto';
import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { AsignacionTerritorialLectura } from '../puertos/consulta-asignaciones-territoriales.puerto';
import { AsignacionTerritorialCapataz } from '../../dominio/asignaciones-territoriales/asignacion-territorial-capataz.entidad';
import { EstadoAsignacionTerritorial } from '../../dominio/asignaciones-territoriales/estado-asignacion-territorial.enum';
import { RolCodigo } from '../../dominio/enumeraciones/rol-codigo.enum';
import { AccesoDenegado } from '../errores/errores-aplicacion';
import {
    EmpresaFueraDeAlcance,
    CuentaCapatazNoDisponible,
    ChacraNoDisponible,
    AsignacionTerritorialExistente,
    TransicionAsignacionTerritorialInvalida,
    ValidacionTerritorialNoDisponible,
    ErrorDominioIdentidadAcceso,
} from '../../dominio/errores/errores-identidad-acceso';

export interface ComandoAsignarCapatazAChacra {
    id?: string;
    empresaId: string;
    cuentaEmpresaId: string;
    chacraId: string;
}

export class AsignarCapatazAChacra {
    constructor(
        private readonly repoAsignaciones: RepositorioAsignacionesTerritoriales,
        private readonly repoCuentas: RepositorioCuentasEmpresa,
        private readonly resolvedorChacra: ResolvedorChacra,
    ) {}

    async ejecutar(comando: ComandoAsignarCapatazAChacra, contexto: ContextoSolicitud): Promise<AsignacionTerritorialLectura> {
        // 1. Permiso
        if (!contexto.permisos.includes('ACC-UC-013')) {
            throw new AccesoDenegado('No tiene permisos para administrar asignaciones territoriales.');
        }

        // 2. Multi-tenant (ACC-BR-002, soporte ACC-BR-011)
        const soporteValido = Boolean(
            contexto.soporte && new Date(contexto.soporte.venceEn) > new Date() && contexto.empresaId === comando.empresaId,
        );
        const empresaValida = contexto.empresaId === comando.empresaId || soporteValido;

        if (!empresaValida) {
            throw new EmpresaFueraDeAlcance('La Empresa de la asignación no coincide con el contexto autorizado.');
        }

        // 3. Validar Cuenta (ACC-BR-023)
        const cuenta = await this.repoCuentas.buscarPorId(comando.cuentaEmpresaId, comando.empresaId);
        if (!cuenta || !cuenta.estaActiva() || !cuenta.roles.includes(RolCodigo.CAPATAZ)) {
            throw new CuentaCapatazNoDisponible('La Cuenta de Empresa no existe, no está ACTIVA o no posee el rol Capataz.');
        }

        // 4. Validar Chacra con TER (ACC-DEP-005, ACC-BR-024)
        let chacra: ChacraAcceso | null = null;
        try {
            chacra = await this.resolvedorChacra.resolverPorId(comando.chacraId);
        } catch (error) {
            if (error instanceof ErrorDominioIdentidadAcceso) {
                throw error;
            }
            throw new ValidacionTerritorialNoDisponible('No se pudo verificar la Chacra en el módulo de Territorio.');
        }

        if (!chacra || chacra.empresaId !== comando.empresaId || chacra.estado !== 'ACTIVA') {
            throw new ChacraNoDisponible('La Chacra no existe, no está ACTIVA o pertenece a otra Empresa.');
        }

        // 5. Validar Unicidad y Transición previa (ACC-BR-025, ACC-BR-026)
        const asignacionExistente = await this.repoAsignaciones.buscarPorCuentaYChacra(
            comando.cuentaEmpresaId,
            comando.chacraId,
            comando.empresaId,
        );

        if (asignacionExistente) {
            if (asignacionExistente.estado === EstadoAsignacionTerritorial.ACTIVA) {
                throw new AsignacionTerritorialExistente(
                    'Ya existe una asignación territorial activa para este Capataz y Chacra.',
                );
            }
            throw new TransicionAsignacionTerritorialInvalida(
                'Ya existe una asignación territorial inactiva para este par; se requiere reactivación explícita.',
            );
        }

        // 6. Crear asignación ACTIVA (ACC-BR-026)
        const asignacion = AsignacionTerritorialCapataz.crear({
            id: comando.id ?? randomUUID(),
            empresaId: comando.empresaId,
            cuentaEmpresaId: comando.cuentaEmpresaId,
            chacraId: comando.chacraId,
        });

        await this.repoAsignaciones.guardar(asignacion);

        return {
            id: asignacion.id,
            empresaId: asignacion.empresaId,
            cuentaEmpresaId: asignacion.cuentaEmpresaId,
            chacraId: asignacion.chacraId,
            estado: asignacion.estado,
            version: asignacion.version,
            creadoEn: asignacion.creadoEn,
            actualizadoEn: asignacion.actualizadoEn,
        };
    }
}
