import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import type { ConsultaCampanas, CampanaLectura } from '../../aplicacion/puertos';

export interface FiltrosListarCampanas {
    estado?: string;
    anio?: number;
}

export class ListarCampanasCasoDeUso {
    constructor(
        private readonly consultaCampanas: ConsultaCampanas,
    ) {}

    public async ejecutar(filtros: FiltrosListarCampanas, contexto: ContextoSolicitud): Promise<CampanaLectura[]> {
        const empresaId = contexto.empresaId ?? '';
        return this.consultaCampanas.listar({
            empresaId,
            estado: filtros.estado,
            anio: filtros.anio,
        });
    }
}
