import { Inject, Injectable, Optional } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { GENERADOR_IDENTIFICADORES, RELOJ } from '../../../../comun/aplicacion';
import type { GeneradorIdentificadores, Reloj } from '../../../../comun/aplicacion';
import { MomentoPesaje } from '../../dominio/enumeraciones/momento-pesaje.enum';
import { ErrorCosechaNoEncontradaException } from '../../dominio/errores/errores-cosechas';
import { REPOSITORIO_COSECHA, CONSULTA_COSECHA } from '../puertos';
import type { RepositorioCosechaPuerto, ConsultaCosechaPuerto } from '../puertos';
import { PesajeCosechaLectura } from '../modelos-lectura/cosecha.modelos-lectura';

export interface RegistrarPesajeCosechaComando {
    id?: string;
    cosechaId: string;
    empresaId: string;
    pesoBruto: number;
    pesoTara: number;
    balanza: string;
    momento: MomentoPesaje;
    fecha?: Date;
    ticketArchivoId?: string;
    observaciones?: string;
}

@Injectable()
export class RegistrarPesajeCosechaCasoUso {
    constructor(
        @Inject(REPOSITORIO_COSECHA)
        private readonly repositorio: RepositorioCosechaPuerto,
        @Inject(CONSULTA_COSECHA)
        private readonly consulta: ConsultaCosechaPuerto,
        @Optional()
        @Inject(GENERADOR_IDENTIFICADORES)
        private readonly generadorIdentificadores?: GeneradorIdentificadores,
        @Optional()
        @Inject(RELOJ)
        private readonly reloj?: Reloj,
    ) {}

    async ejecutar(cmd: RegistrarPesajeCosechaComando): Promise<PesajeCosechaLectura> {
        const cosecha = await this.repositorio.buscarPorIdYEmpresa(cmd.cosechaId, cmd.empresaId);
        if (!cosecha) {
            throw new ErrorCosechaNoEncontradaException(cmd.cosechaId);
        }

        const pesajeId = cmd.id || this.generarId();
        const fecha = cmd.fecha || (this.reloj ? this.reloj.ahora() : new Date());

        const pesaje = cosecha.registrarPesaje({
            id: pesajeId,
            pesoBruto: cmd.pesoBruto,
            pesoTara: cmd.pesoTara,
            balanza: cmd.balanza,
            momento: cmd.momento,
            fecha,
            ticketArchivoId: cmd.ticketArchivoId,
            observaciones: cmd.observaciones,
        });

        await this.repositorio.guardar(cosecha);

        return {
            id: pesaje.id,
            cosechaId: pesaje.cosechaId,
            empresaId: pesaje.empresaId,
            fecha: pesaje.fecha,
            pesoBruto: pesaje.pesada.pesoBruto,
            pesoTara: pesaje.pesada.pesoTara,
            pesoNeto: pesaje.pesada.pesoNeto,
            balanza: pesaje.balanza,
            momento: pesaje.momento,
            ticketArchivoId: pesaje.ticketArchivoId,
            observaciones: pesaje.observaciones,
        };
    }

    private generarId(): string {
        return this.generadorIdentificadores ? this.generadorIdentificadores.generar() : randomUUID();
    }
}
