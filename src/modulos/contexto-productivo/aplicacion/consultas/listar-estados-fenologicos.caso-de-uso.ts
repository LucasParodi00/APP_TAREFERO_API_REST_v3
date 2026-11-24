import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { ErrorAccesoDenegado } from '../../dominio/errores';
import { EstadoFenologicoEntidad } from '../../dominio/enumeraciones';
import { ConsultaEstadosFenologicos } from './consulta-estados-fenologicos.puerto';
import { EstadoFenologicoLectura } from '../modelos-lectura/estado-fenologico.lectura';

export interface ParametrosListarEstadosFenologicos {
    contexto: ContextoSolicitud;
    empresaId: string;
    cultivoId: string;
    soloActivos?: boolean;
}

export class ListarEstadosFenologicosCasoDeUso {
    constructor(private readonly consultaEstados: ConsultaEstadosFenologicos) {}

    public async ejecutar(params: ParametrosListarEstadosFenologicos): Promise<EstadoFenologicoLectura[]> {
        const { contexto, empresaId, cultivoId, soloActivos } = params;

        const esSuperAdmin = contexto?.roles?.includes('SUPER_ADMINISTRADOR');
        if (!contexto?.permisos?.includes('CUL-UC-013') && !esSuperAdmin) {
            throw new ErrorAccesoDenegado('El actor no posee permiso para consultar estados fenológicos.');
        }

        if (!esSuperAdmin && contexto?.empresaId !== empresaId) {
            throw new ErrorAccesoDenegado('No se permite consultar estados fenológicos de otra empresa.');
        }

        return this.consultaEstados.listarPorCultivo({
            empresaId,
            cultivoId,
            estado: soloActivos ? EstadoFenologicoEntidad.ACTIVO : undefined,
        });
    }
}
