import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { ErrorImplantacionNoEncontrada } from '../../dominio/errores';
import type { ConsultaImplantaciones, ImplantacionLectura } from '../../aplicacion/puertos';

export class ConsultarImplantacionCasoDeUso {
    constructor(
        private readonly consultaImplantaciones: ConsultaImplantaciones,
    ) {}

    public async ejecutar(id: string, contexto: ContextoSolicitud): Promise<ImplantacionLectura> {
        const empresaId = contexto.empresaId;
        if (!empresaId) {
            throw new ErrorImplantacionNoEncontrada('El contexto de la solicitud no especifica empresaId.');
        }

        const implantacion = await this.consultaImplantaciones.obtenerPorId(id, empresaId);
        if (!implantacion) {
            throw new ErrorImplantacionNoEncontrada('La implantación indicada no existe para la empresa.');
        }

        return implantacion;
    }
}
