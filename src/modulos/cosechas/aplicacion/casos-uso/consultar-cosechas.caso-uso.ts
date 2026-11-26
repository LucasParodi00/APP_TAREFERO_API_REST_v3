import { Inject, Injectable } from '@nestjs/common';
import { CONSULTA_COSECHA } from '../puertos/consulta-cosecha.puerto';
import type { ConsultaCosechaPuerto, FiltrosListarCosechas } from '../puertos/consulta-cosecha.puerto';
import {
    CosechaDetalleLectura,
    PesajeCosechaLectura,
    ResultadoPaginadoCosechas,
} from '../modelos-lectura/cosecha.modelos-lectura';
import { ErrorCosechaNoEncontradaException } from '../../dominio/errores/errores-cosechas';

@Injectable()
export class ConsultarCosechasCasoUso {
    constructor(
        @Inject(CONSULTA_COSECHA)
        private readonly consulta: ConsultaCosechaPuerto,
    ) {}

    async listarPaginado(filtros: FiltrosListarCosechas): Promise<ResultadoPaginadoCosechas> {
        return this.consulta.listarPaginado(filtros);
    }

    async obtenerPorId(id: string, empresaId: string): Promise<CosechaDetalleLectura> {
        const cosecha = await this.consulta.obtenerDetallePorId(id, empresaId);
        if (!cosecha) {
            throw new ErrorCosechaNoEncontradaException(id);
        }
        return cosecha;
    }

    async listarPesajes(cosechaId: string, empresaId: string): Promise<PesajeCosechaLectura[]> {
        return this.consulta.listarPesajes(cosechaId, empresaId);
    }
}
