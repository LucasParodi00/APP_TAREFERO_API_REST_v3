import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { ErrorCampanaNoEncontrada } from '../../dominio/errores';
import type {
    ConsultaCampanas,
    ConsultaCiclosProductivos,
} from '../../aplicacion/puertos';
import type { CampanaDetalleLectura } from '../../aplicacion/modelos-lectura';

export class ConsultarCampanaCasoDeUso {
    constructor(
        private readonly consultaCampanas: ConsultaCampanas,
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
