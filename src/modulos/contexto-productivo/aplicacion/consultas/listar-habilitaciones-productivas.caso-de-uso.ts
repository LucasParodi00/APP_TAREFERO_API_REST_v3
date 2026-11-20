import { ContextoSolicitud, CriteriosPaginacion, ResultadoPaginado } from '../../../../comun/aplicacion';
import { EstadoHabilitacion } from '../../dominio/enumeraciones';
import { ErrorAccesoDenegado } from '../../dominio/errores';
import { HabilitacionCultivoLectura, HabilitacionVariedadLectura } from '../modelos-lectura';
import { ConsultaHabilitaciones } from './consulta-habilitaciones.puerto';

export interface ParametrosListarHabilitacionesProductivas {
    contexto: ContextoSolicitud;
    empresaId: string;
    tipo: 'CULTIVO' | 'VARIEDAD';
    cultivoId?: string;
    estado?: EstadoHabilitacion;
    paginacion: CriteriosPaginacion;
}

export class ListarHabilitacionesProductivasCasoDeUso {
    constructor(private readonly consultaHabilitaciones: ConsultaHabilitaciones) {}

    public async ejecutar(
        params: ParametrosListarHabilitacionesProductivas,
    ): Promise<ResultadoPaginado<HabilitacionCultivoLectura> | ResultadoPaginado<HabilitacionVariedadLectura>> {
        const { contexto, empresaId, tipo, cultivoId, estado, paginacion } = params;

        const esSuperAdmin = contexto?.roles?.includes('SUPER_ADMINISTRADOR');
        if (!contexto?.permisos?.includes('CUL-UC-012') && !esSuperAdmin) {
            throw new ErrorAccesoDenegado('El actor no posee permiso CUL-UC-012 para consultar habilitaciones.');
        }

        if (!esSuperAdmin && contexto?.empresaId !== empresaId) {
            throw new ErrorAccesoDenegado('No se permite consultar habilitaciones para otra empresa.');
        }

        if (tipo === 'CULTIVO') {
            return this.consultaHabilitaciones.listarCultivosHabilitados(paginacion, {
                empresaId,
                estado,
            });
        }

        return this.consultaHabilitaciones.listarVariedadesHabilitadas(paginacion, {
            empresaId,
            cultivoId,
            estado,
        });
    }
}
