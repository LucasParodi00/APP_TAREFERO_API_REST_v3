import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { ErrorCicloNoEncontrado } from '../../dominio/errores';
import type {
    ConsultaCiclosProductivos,
    ConsultaCampanas,
    CicloProductivoLectura,
} from '../../aplicacion/puertos';

export class ConsultarCicloProductivoCasoDeUso {
    constructor(
        private readonly consultaCiclos: ConsultaCiclosProductivos,
        private readonly consultaCampanas: ConsultaCampanas,
    ) {}

    public async ejecutar(id: string, contexto: ContextoSolicitud): Promise<CicloProductivoLectura> {
        const empresaId = contexto.empresaId;
        if (!empresaId) {
            throw new ErrorCicloNoEncontrado('El contexto de la solicitud no especifica empresaId.');
        }

        const ciclo = await this.consultaCiclos.obtenerPorId(id);
        if (!ciclo) {
            throw new ErrorCicloNoEncontrado('El ciclo productivo especificado no fue encontrado.');
        }

        // Validar pertenencia a la empresa vía la campaña
        const campana = await this.consultaCampanas.obtenerPorId(ciclo.campanaId, empresaId);
        if (!campana) {
            throw new ErrorCicloNoEncontrado('El ciclo productivo no pertenece a la empresa solicitante.');
        }

        return ciclo;
    }
}
