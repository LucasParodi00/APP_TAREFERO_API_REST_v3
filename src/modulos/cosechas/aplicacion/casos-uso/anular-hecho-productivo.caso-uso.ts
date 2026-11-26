import { Inject, Injectable, Optional } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { GENERADOR_IDENTIFICADORES, RELOJ } from '../../../../comun/aplicacion';
import type { GeneradorIdentificadores, Reloj } from '../../../../comun/aplicacion';
import { MotivoModificacion } from '../../dominio/objetos-valor/motivo-modificacion.vo';
import { ErrorHechoNoEncontradoException } from '../../dominio/errores/errores-cosechas';
import { REPOSITORIO_HECHO_PRODUCTIVO } from '../puertos';
import type { RepositorioHechoProductivoPuerto } from '../puertos';
import { HechoProductivoDetalleLectura } from '../modelos-lectura/hecho-productivo.modelos-lectura';
import { HechoProductivoMapeador } from '../mapeadores/hecho-productivo.mapeador';

export interface ParametrosAnularHechoComando {
    id: string;
    empresaId: string;
    actorCuentaId: string;
    motivo: string;
}

@Injectable()
export class AnularHechoProductivoCasoUso {
    constructor(
        @Inject(REPOSITORIO_HECHO_PRODUCTIVO)
        private readonly repositorio: RepositorioHechoProductivoPuerto,
        @Optional()
        @Inject(GENERADOR_IDENTIFICADORES)
        private readonly generadorIdentificadores?: GeneradorIdentificadores,
        @Optional()
        @Inject(RELOJ)
        private readonly reloj?: Reloj,
    ) {}

    async ejecutar(cmd: ParametrosAnularHechoComando): Promise<HechoProductivoDetalleLectura> {
        const hecho = await this.repositorio.buscarPorIdYEmpresa(cmd.id, cmd.empresaId);
        if (!hecho) {
            throw new ErrorHechoNoEncontradoException(cmd.id);
        }

        const eventoId = this.generadorIdentificadores ? this.generadorIdentificadores.generar() : randomUUID();
        const ahora = this.reloj ? this.reloj.ahora() : new Date();
        const motivo = new MotivoModificacion(cmd.motivo);

        hecho.anular({
            eventoId,
            actorCuentaId: cmd.actorCuentaId,
            motivo,
            fecha: ahora,
        });

        await this.repositorio.guardar(hecho);

        return HechoProductivoMapeador.aDetalleLectura(hecho);
    }
}
