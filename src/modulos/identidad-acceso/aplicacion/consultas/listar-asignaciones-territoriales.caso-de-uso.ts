import {
    ConsultaAsignacionesTerritoriales,
    FiltrosListarAsignacionesTerritoriales,
    ResultadoListadoAsignacionesTerritoriales,
} from '../puertos/consulta-asignaciones-territoriales.puerto';
import { ContextoSolicitud } from '../puertos/contexto-solicitud';
import { EstadoAsignacionTerritorial } from '../../dominio/asignaciones-territoriales/estado-asignacion-territorial.enum';
import { AccesoDenegado } from '../errores/errores-aplicacion';
import { EmpresaFueraDeAlcance } from '../../dominio/errores/errores-identidad-acceso';

export interface ParametrosListarAsignacionesTerritoriales {
    empresaId: string;
    filtros: FiltrosListarAsignacionesTerritoriales;
}

export class ListarAsignacionesTerritoriales {
    constructor(private readonly consulta: ConsultaAsignacionesTerritoriales) {}

    async ejecutar(
        parametros: ParametrosListarAsignacionesTerritoriales,
        contexto: ContextoSolicitud,
    ): Promise<ResultadoListadoAsignacionesTerritoriales> {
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

        // 3. Alcance por actor (ACC-BR-029, D-07)
        const esAdminOPlataforma = contexto.roles.includes('ADMINISTRADOR') || contexto.roles.includes('SUPER_ADMINISTRADOR');

        let filtrosEfectivos: FiltrosListarAsignacionesTerritoriales = {
            ...parametros.filtros,
        };

        if (!esAdminOPlataforma && contexto.roles.includes('CAPATAZ')) {
            const cuentaActor = contexto.cuentaEmpresaId ?? contexto.actorId;
            // Capataz: fuerza su cuentaEmpresaId y estado=ACTIVA ignorando cualquier intento de ampliar
            filtrosEfectivos = {
                ...parametros.filtros,
                cuentaEmpresaId: cuentaActor,
                estado: EstadoAsignacionTerritorial.ACTIVA,
            };
        }

        return this.consulta.listar(parametros.empresaId, filtrosEfectivos);
    }
}
