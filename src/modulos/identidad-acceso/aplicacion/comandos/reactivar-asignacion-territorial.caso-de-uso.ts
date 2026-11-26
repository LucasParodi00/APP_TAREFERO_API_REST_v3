import { RepositorioAsignacionesTerritoriales } from '../../dominio/repositorios/repositorio-asignaciones-territoriales';
import { RepositorioCuentasEmpresa } from '../../dominio/repositorios/repositorio-cuentas-empresa';
import { ResolvedorChacra, ChacraAcceso } from '../puertos/resolvedor-chacra.puerto';
import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { AsignacionTerritorialLectura } from '../puertos/consulta-asignaciones-territoriales.puerto';
import { RolCodigo } from '../../dominio/enumeraciones/rol-codigo.enum';
import { AccesoDenegado, ConflictoVersionOptimista } from '../errores/errores-aplicacion';
import {
    EmpresaFueraDeAlcance,
    CuentaCapatazNoDisponible,
    ChacraNoDisponible,
    AsignacionTerritorialNoEncontrada,
    ValidacionTerritorialNoDisponible,
    ErrorDominioIdentidadAcceso,
} from '../../dominio/errores/errores-identidad-acceso';

export interface ComandoReactivarAsignacionTerritorial {
    empresaId: string;
    asignacionId: string;
    versionEsperada: number;
}

export class ReactivarAsignacionTerritorial {
    constructor(
        private readonly repoAsignaciones: RepositorioAsignacionesTerritoriales,
        private readonly repoCuentas: RepositorioCuentasEmpresa,
        private readonly resolvedorChacra: ResolvedorChacra,
    ) {}

    async ejecutar(
        comando: ComandoReactivarAsignacionTerritorial,
        contexto: ContextoSolicitud,
    ): Promise<AsignacionTerritorialLectura> {
        // 1. Permiso
        if (!contexto.permisos.includes('ACC-UC-015')) {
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

        // 3. Buscar asignación
        const asignacion = await this.repoAsignaciones.buscarPorId(comando.asignacionId, comando.empresaId);
        if (!asignacion) {
            throw new AsignacionTerritorialNoEncontrada();
        }

        // 4. Versión esperada (If-Match)
        if (asignacion.version !== comando.versionEsperada) {
            throw new ConflictoVersionOptimista();
        }

        // 5. Revalidar Cuenta (ACC-BR-023)
        const cuenta = await this.repoCuentas.buscarPorId(asignacion.cuentaEmpresaId, comando.empresaId);
        if (!cuenta || !cuenta.estaActiva() || !cuenta.roles.includes(RolCodigo.CAPATAZ)) {
            throw new CuentaCapatazNoDisponible('La Cuenta de Empresa no existe, no está ACTIVA o no posee el rol Capataz.');
        }

        // 6. Revalidar Chacra con TER (ACC-DEP-005, ACC-BR-024)
        let chacra: ChacraAcceso | null = null;
        try {
            chacra = await this.resolvedorChacra.resolverPorId(asignacion.chacraId);
        } catch (error) {
            if (error instanceof ErrorDominioIdentidadAcceso) {
                throw error;
            }
            throw new ValidacionTerritorialNoDisponible('No se pudo verificar la Chacra en el módulo de Territorio.');
        }

        if (!chacra || chacra.empresaId !== comando.empresaId || chacra.estado !== 'ACTIVA') {
            throw new ChacraNoDisponible('La Chacra no existe, no está ACTIVA o pertenece a otra Empresa.');
        }

        // 7. Transición (ACC-BR-026)
        asignacion.reactivar();

        // 8. Guardar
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
