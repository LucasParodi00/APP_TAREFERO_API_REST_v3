import { RepositorioAsignacionesTerritoriales } from '../../dominio/repositorios/repositorio-asignaciones-territoriales';
import { ContextoSolicitud } from '../puertos/contexto-solicitud';
import { AsignacionTerritorialLectura } from '../puertos/consulta-asignaciones-territoriales.puerto';
import { AccesoDenegado, ConflictoVersionOptimista } from '../errores/errores-aplicacion';
import { EmpresaFueraDeAlcance, AsignacionTerritorialNoEncontrada } from '../../dominio/errores/errores-identidad-acceso';

export interface ComandoInactivarAsignacionTerritorial {
    empresaId: string;
    asignacionId: string;
    versionEsperada: number;
}

export class InactivarAsignacionTerritorial {
    constructor(private readonly repoAsignaciones: RepositorioAsignacionesTerritoriales) {}

    async ejecutar(
        comando: ComandoInactivarAsignacionTerritorial,
        contexto: ContextoSolicitud,
    ): Promise<AsignacionTerritorialLectura> {
        // 1. Permiso
        if (!contexto.permisos.includes('ACC-UC-014')) {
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

        // 5. Transición (ACC-BR-026)
        asignacion.inactivar();

        // 6. Guardar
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
