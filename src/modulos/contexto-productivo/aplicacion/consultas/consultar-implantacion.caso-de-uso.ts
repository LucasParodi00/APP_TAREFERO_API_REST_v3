import { Inject, Injectable } from '@nestjs/common';
import { CasoDeUsoConsulta, ContextoSolicitud } from '../../../../comun/aplicacion';
import { ErrorImplantacionNoEncontrada } from '../../dominio/errores';
import { ConsultaImplantaciones, CONSULTA_IMPLANTACIONES, ImplantacionLectura } from '../../aplicacion/puertos';

@Injectable()
export class ConsultarImplantacionCasoDeUso implements CasoDeUsoConsulta<string, ImplantacionLectura> {
    constructor(
        @Inject(CONSULTA_IMPLANTACIONES)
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
