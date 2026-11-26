import { Inject, Injectable, Optional } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { GENERADOR_IDENTIFICADORES, RELOJ } from '../../../../comun/aplicacion';
import type { GeneradorIdentificadores, Reloj } from '../../../../comun/aplicacion';
import { CantidadProductiva } from '../../dominio/objetos-valor/cantidad-productiva.vo';
import { UnidadMedidaSnapshot } from '../../dominio/objetos-valor/unidad-medida-snapshot.vo';
import { MotivoModificacion } from '../../dominio/objetos-valor/motivo-modificacion.vo';
import { ErrorHechoNoEncontradoException, ErrorUnidadHechoInvalidaException } from '../../dominio/errores/errores-cosechas';
import { REPOSITORIO_HECHO_PRODUCTIVO, VALIDADOR_UNIDAD_CANONICA } from '../puertos';
import type { RepositorioHechoProductivoPuerto, ValidadorUnidadCanonicaPuerto } from '../puertos';
import { HechoProductivoDetalleLectura } from '../modelos-lectura/hecho-productivo.modelos-lectura';
import { HechoProductivoMapeador } from '../mapeadores/hecho-productivo.mapeador';

export interface ParametrosCorregirHechoComando {
    id: string;
    empresaId: string;
    nuevaCantidad: number;
    nuevaUnidadId: string;
    actorCuentaId: string;
    motivo: string;
}

@Injectable()
export class CorregirHechoProductivoCasoUso {
    constructor(
        @Inject(REPOSITORIO_HECHO_PRODUCTIVO)
        private readonly repositorio: RepositorioHechoProductivoPuerto,
        @Inject(VALIDADOR_UNIDAD_CANONICA)
        private readonly validadorUnidad: ValidadorUnidadCanonicaPuerto,
        @Optional()
        @Inject(GENERADOR_IDENTIFICADORES)
        private readonly generadorIdentificadores?: GeneradorIdentificadores,
        @Optional()
        @Inject(RELOJ)
        private readonly reloj?: Reloj,
    ) {}

    async ejecutar(cmd: ParametrosCorregirHechoComando): Promise<HechoProductivoDetalleLectura> {
        const hecho = await this.repositorio.buscarPorIdYEmpresa(cmd.id, cmd.empresaId);
        if (!hecho) {
            throw new ErrorHechoNoEncontradoException(cmd.id);
        }

        const unidadInfo = await this.validadorUnidad.obtenerPorId(cmd.nuevaUnidadId);
        if (!unidadInfo || !unidadInfo.activa) {
            throw new ErrorUnidadHechoInvalidaException(
                `La unidad con ID "${cmd.nuevaUnidadId}" no es canónica, se encuentra inactiva o es inválida.`,
            );
        }

        const nuevaVersionId = this.generadorIdentificadores ? this.generadorIdentificadores.generar() : randomUUID();
        const eventoId = this.generadorIdentificadores ? this.generadorIdentificadores.generar() : randomUUID();
        const ahora = this.reloj ? this.reloj.ahora() : new Date();

        const nuevaCantidad = new CantidadProductiva(cmd.nuevaCantidad);
        const nuevaUnidad = new UnidadMedidaSnapshot(unidadInfo.id, unidadInfo.codigo, unidadInfo.simbolo, unidadInfo.magnitud);
        const motivo = new MotivoModificacion(cmd.motivo);

        hecho.corregir({
            nuevaVersionId,
            eventoId,
            nuevaCantidad,
            nuevaUnidad,
            actorCuentaId: cmd.actorCuentaId,
            motivo,
            fecha: ahora,
        });

        await this.repositorio.guardar(hecho);

        return HechoProductivoMapeador.aDetalleLectura(hecho);
    }
}
