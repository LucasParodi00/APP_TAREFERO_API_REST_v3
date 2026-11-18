import {
    ConsultaAsignacionesTerritoriales,
    AsignacionTerritorialLectura,
} from '../puertos/consulta-asignaciones-territoriales.puerto';
import { ContextoSolicitud } from '../puertos/contexto-solicitud';
import { EstadoAsignacionTerritorial } from '../../dominio/asignaciones-territoriales/estado-asignacion-territorial.enum';
import { AccesoDenegado } from '../errores/errores-aplicacion';
import {
    EmpresaFueraDeAlcance,
    AsignacionTerritorialNoEncontrada,
    AsignacionTerritorialFueraDeAlcance,
} from '../../dominio/errores/errores-identidad-acceso';

export interface ParametrosConsultarAsignacionTerritorial {
    empresaId: string;
    asignacionId: string;
}

export class ConsultarAsignacionTerritorial {
    constructor(private readonly consulta: ConsultaAsignacionesTerritoriales) {}

    async ejecutar(
        parametros: ParametrosConsultarAsignacionTerritorial,
        contexto: ContextoSolicitud,
    ): Promise<AsignacionTerritorialLectura> {
        // 1. Permiso
        if (!contexto.permisos.includes('ACC-UC-016')) {
            throw new AccesoDenegado('No tiene permisos para consultar asignaciones territoriales.');
        }

        // 2. Multi-tenant (ACC-BR-002, soporte ACC-BR-011)
        const soporteValido = Boolean(
            contexto.soporte && new Date(contexto.soporte.venceEn) > new Date() && contexto.empresaId === parametros.empresaId,
        );
        const empresaValida = contexto.empresaId === parametros.empresaId || soporteValido;

        if (!empresaValida) {
            throw new EmpresaFueraDeAlcance('La Empresa no coincide con el contexto autorizado.');
        }

        // 3. Buscar asignación en la Empresa
        const asignacion = await this.consulta.consultarPorId(parametros.empresaId, parametros.asignacionId);
        if (!asignacion) {
            throw new AsignacionTerritorialNoEncontrada();
        }

        // 4. Alcance por actor (ACC-BR-029)
        const esAdminOPlataforma = contexto.roles.includes('ADMINISTRADOR') || contexto.roles.includes('SUPER_ADMINISTRADOR');

        if (!esAdminOPlataforma && contexto.roles.includes('CAPATAZ')) {
            const cuentaActor = contexto.cuentaEmpresaId ?? contexto.actorId;
            const esPropia = asignacion.cuentaEmpresaId === cuentaActor;
            const estaActiva = asignacion.estado === EstadoAsignacionTerritorial.ACTIVA;

            if (!esPropia || !estaActiva) {
                throw new AsignacionTerritorialFueraDeAlcance(
                    'La asignación territorial no se encuentra dentro del alcance del actor autorizado.',
                );
            }
        }

        return asignacion;
    }
}
