import { Inject, Injectable } from '@nestjs/common';
import { CasoDeUsoConsulta, ContextoSolicitud } from '../../../../comun/aplicacion';
import { ConsultaImplantaciones, CONSULTA_IMPLANTACIONES, ImplantacionLectura } from '../../aplicacion/puertos';

export interface FiltrosListarImplantaciones {
    loteId?: string;
    cultivoId?: string;
    estado?: string;
}

@Injectable()
export class ListarImplantacionesCasoDeUso implements CasoDeUsoConsulta<FiltrosListarImplantaciones, ImplantacionLectura[]> {
    constructor(
        @Inject(CONSULTA_IMPLANTACIONES)
        private readonly consultaImplantaciones: ConsultaImplantaciones,
    ) {}

    public async ejecutar(filtros: FiltrosListarImplantaciones, contexto: ContextoSolicitud): Promise<ImplantacionLectura[]> {
        const empresaId = contexto.empresaId ?? '';
        return this.consultaImplantaciones.listar({
            empresaId,
            loteId: filtros.loteId,
            cultivoId: filtros.cultivoId,
            estado: filtros.estado,
        });
    }
}
