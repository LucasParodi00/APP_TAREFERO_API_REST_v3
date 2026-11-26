import { Inject, Injectable, Optional } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { GENERADOR_IDENTIFICADORES } from '../../../../comun/aplicacion';
import type { GeneradorIdentificadores } from '../../../../comun/aplicacion';
import { REPOSITORIO_ENTREGA, CONSULTA_ENTREGA } from '../puertos';
import type { RepositorioEntregaPuerto, ConsultaEntregaPuerto } from '../puertos';
import { EntregaDetalleLectura } from '../modelos-lectura/entrega.modelos-lectura';
import { ErrorEntregaNoEncontradaException } from '../../dominio/errores/errores-cosechas';

export interface RegistrarRecepcionConciliacionComando {
    entregaId: string;
    empresaId: string;
    fechaRecepcion: Date;
    cantidadAceptada: number;
    motivoDiferencia?: string;
    ticketDestinoArchivoId?: string;
}

@Injectable()
export class RegistrarRecepcionConciliacionCasoUso {
    constructor(
        @Inject(REPOSITORIO_ENTREGA)
        private readonly repoEntrega: RepositorioEntregaPuerto,
        @Inject(CONSULTA_ENTREGA)
        private readonly consultaEntrega: ConsultaEntregaPuerto,
        @Optional()
        @Inject(GENERADOR_IDENTIFICADORES)
        private readonly generadorIdentificadores?: GeneradorIdentificadores,
    ) {}

    async ejecutar(cmd: RegistrarRecepcionConciliacionComando): Promise<EntregaDetalleLectura> {
        const entrega = await this.repoEntrega.buscarPorIdYEmpresa(cmd.entregaId, cmd.empresaId);
        if (!entrega) {
            throw new ErrorEntregaNoEncontradaException(cmd.entregaId);
        }

        const recepcionId = this.generarId();

        entrega.asentarRecepcionYConciliacion({
            id: recepcionId,
            fechaRecepcion: cmd.fechaRecepcion,
            cantidadAceptada: cmd.cantidadAceptada,
            motivoDiferencia: cmd.motivoDiferencia,
            ticketDestinoArchivoId: cmd.ticketDestinoArchivoId,
        });

        await this.repoEntrega.guardar(entrega);

        const detalle = await this.consultaEntrega.obtenerDetallePorId(cmd.entregaId, cmd.empresaId);
        if (!detalle) {
            throw new Error('Error al recuperar la entrega conciliada.');
        }

        return detalle;
    }

    private generarId(): string {
        return this.generadorIdentificadores ? this.generadorIdentificadores.generar() : randomUUID();
    }
}
