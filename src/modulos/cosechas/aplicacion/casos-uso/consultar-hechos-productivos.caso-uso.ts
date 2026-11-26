import { Inject, Injectable } from '@nestjs/common';
import { CONSULTA_HECHO_PRODUCTIVO } from '../puertos/consulta-hecho-productivo.puerto';
import type { ConsultaHechoProductivoPuerto, FiltrosListarHechos } from '../puertos/consulta-hecho-productivo.puerto';
import { HechoProductivoDetalleLectura, ResultadoPaginadoHechos } from '../modelos-lectura/hecho-productivo.modelos-lectura';
import { ErrorHechoNoEncontradoException } from '../../dominio/errores/errores-cosechas';

@Injectable()
export class ConsultarHechosProductivosCasoUso {
    constructor(
        @Inject(CONSULTA_HECHO_PRODUCTIVO)
        private readonly consulta: ConsultaHechoProductivoPuerto,
    ) {}

    async listarPaginado(filtros: FiltrosListarHechos): Promise<ResultadoPaginadoHechos> {
        return this.consulta.listarPaginado(filtros);
    }

    async obtenerPorId(id: string, empresaId: string): Promise<HechoProductivoDetalleLectura> {
        const detalle = await this.consulta.obtenerDetallePorId(id, empresaId);
        if (!detalle) {
            throw new ErrorHechoNoEncontradoException(id);
        }
        return detalle;
    }
}
