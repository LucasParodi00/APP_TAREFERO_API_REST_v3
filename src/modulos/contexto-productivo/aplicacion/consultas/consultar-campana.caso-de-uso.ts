import { Inject, Injectable } from '@nestjs/common';
import { CasoDeUsoConsulta, ContextoSolicitud } from '../../../../comun/aplicacion';
import { ErrorCampanaNoEncontrada } from '../../dominio/errores';
import {
    ConsultaCampanas,
    CONSULTA_CAMPANAS,
    ConsultaCiclosProductivos,
    CONSULTA_CICLOS_PRODUCTIVOS,
} from '../../aplicacion/puertos';
import { CampanaDetalleLectura } from '../../aplicacion/modelos-lectura';

@Injectable()
export class ConsultarCampanaCasoDeUso implements CasoDeUsoConsulta<string, CampanaDetalleLectura> {
    constructor(
        @Inject(CONSULTA_CAMPANAS)
        private readonly consultaCampanas: ConsultaCampanas,
        @Inject(CONSULTA_CICLOS_PRODUCTIVOS)
        private readonly consultaCiclos: ConsultaCiclosProductivos,
    ) {}

    public async ejecutar(id: string, contexto: ContextoSolicitud): Promise<CampanaDetalleLectura> {
        const empresaId = contexto.empresaId;
        if (!empresaId) {
            throw new ErrorCampanaNoEncontrada('El contexto de la solicitud no especifica empresaId.');
        }

        const campana = await this.consultaCampanas.obtenerPorId(id, empresaId);
        if (!campana) {
            throw new ErrorCampanaNoEncontrada('La campaña especificada no fue encontrada.');
        }

        const ciclos = await this.consultaCiclos.listarPorCampana(id);

        return {
            ...campana,
            ciclos,
        };
    }
}
