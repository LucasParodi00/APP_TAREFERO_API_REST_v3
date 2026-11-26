import { Inject, Injectable, Optional } from '@nestjs/common';
import { RELOJ } from '../../../../comun/aplicacion';
import type { Reloj } from '../../../../comun/aplicacion';
import { REPOSITORIO_HECHO_PRODUCTIVO } from '../puertos';
import type { RepositorioHechoProductivoPuerto } from '../puertos';
import { HechoProductivoDetalleLectura } from '../modelos-lectura/hecho-productivo.modelos-lectura';
import { HechoProductivoMapeador } from '../mapeadores/hecho-productivo.mapeador';
import { ErrorHechoNoEncontradoException } from '../../dominio/errores/errores-cosechas';

export interface ParametrosConfirmarHechoComando {
    id: string;
    empresaId: string;
    actorCuentaId: string;
}

@Injectable()
export class ConfirmarHechoProductivoCasoUso {
    constructor(
        @Inject(REPOSITORIO_HECHO_PRODUCTIVO)
        private readonly repositorio: RepositorioHechoProductivoPuerto,
        @Optional()
        @Inject(RELOJ)
        private readonly reloj?: Reloj,
    ) {}

    async ejecutar(cmd: ParametrosConfirmarHechoComando): Promise<HechoProductivoDetalleLectura> {
        const hecho = await this.repositorio.buscarPorIdYEmpresa(cmd.id, cmd.empresaId);
        if (!hecho) {
            throw new ErrorHechoNoEncontradoException(cmd.id);
        }

        const ahora = this.reloj ? this.reloj.ahora() : new Date();
        hecho.confirmar(cmd.actorCuentaId, ahora);

        await this.repositorio.guardar(hecho);

        return HechoProductivoMapeador.aDetalleLectura(hecho);
    }
}
