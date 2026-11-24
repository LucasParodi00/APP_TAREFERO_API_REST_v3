import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import type { ConsultaImplantaciones, ImplantacionLectura } from '../../aplicacion/puertos';

export interface FiltrosListarImplantaciones {
    loteId?: string;
    cultivoId?: string;
    estado?: string;
}

export class ListarImplantacionesCasoDeUso {
    constructor(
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
