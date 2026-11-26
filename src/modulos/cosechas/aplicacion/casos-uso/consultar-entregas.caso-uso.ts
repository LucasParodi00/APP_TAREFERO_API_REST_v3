import { Inject, Injectable } from '@nestjs/common';
import { CONSULTA_ENTREGA } from '../puertos/consulta-entrega.puerto';
import type { ConsultaEntregaPuerto, FiltrosListarEntregas } from '../puertos/consulta-entrega.puerto';
import { EntregaDetalleLectura, ResultadoPaginadoEntregas } from '../modelos-lectura/entrega.modelos-lectura';
import { ErrorEntregaNoEncontradaException } from '../../dominio/errores/errores-cosechas';

@Injectable()
export class ConsultarEntregasCasoUso {
    constructor(
        @Inject(CONSULTA_ENTREGA)
        private readonly consultaEntrega: ConsultaEntregaPuerto,
    ) {}

    async listarPaginado(filtros: FiltrosListarEntregas): Promise<ResultadoPaginadoEntregas> {
        return this.consultaEntrega.listarPaginado(filtros);
    }

    async obtenerPorId(id: string, empresaId: string): Promise<EntregaDetalleLectura> {
        const entrega = await this.consultaEntrega.obtenerDetallePorId(id, empresaId);
        if (!entrega) {
            throw new ErrorEntregaNoEncontradaException(id);
        }
        return entrega;
    }
}
