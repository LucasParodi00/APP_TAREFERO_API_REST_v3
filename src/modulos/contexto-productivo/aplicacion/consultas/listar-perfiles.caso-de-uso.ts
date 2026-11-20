import { ContextoSolicitud, CriteriosPaginacion, ResultadoPaginado } from '../../../../comun/aplicacion';
import { ConsultaPerfiles, FiltrosConsultaPerfiles } from './consulta-perfiles.puerto';
import { PerfilResumenLectura } from '../modelos-lectura/perfil.lectura';

export interface ParametrosListarPerfiles {
    contexto: ContextoSolicitud;
    criterios: CriteriosPaginacion;
    filtros?: FiltrosConsultaPerfiles;
}

export class ListarPerfilesCasoDeUso {
    constructor(private readonly consultaPerfiles: ConsultaPerfiles) {}

    public async ejecutar(params: ParametrosListarPerfiles): Promise<ResultadoPaginado<PerfilResumenLectura>> {
        const { criterios, filtros } = params;
        return this.consultaPerfiles.listar(criterios, filtros);
    }
}
