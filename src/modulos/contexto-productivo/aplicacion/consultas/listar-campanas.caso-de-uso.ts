import { Inject, Injectable } from '@nestjs/common';
import { CasoDeUsoConsulta, ContextoSolicitud } from '../../../../comun/aplicacion';
import { ConsultaCampanas, CONSULTA_CAMPANAS, CampanaLectura } from '../../aplicacion/puertos';

export interface FiltrosListarCampanas {
    estado?: string;
    anio?: number;
}

@Injectable()
export class ListarCampanasCasoDeUso implements CasoDeUsoConsulta<FiltrosListarCampanas, CampanaLectura[]> {
    constructor(
        @Inject(CONSULTA_CAMPANAS)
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
