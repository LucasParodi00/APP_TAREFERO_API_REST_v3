import { Inject, Injectable, Optional } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { GENERADOR_IDENTIFICADORES, RELOJ } from '../../../../comun/aplicacion';
import type { GeneradorIdentificadores, Reloj } from '../../../../comun/aplicacion';
import { Cosecha, ParametroLineaInicialCosecha } from '../../dominio/agregados/cosecha';
import { ContextoAgronomicoSnapshot } from '../../dominio/objetos-valor/contexto-agronomico-snapshot.vo';
import { UnidadMedidaSnapshot } from '../../dominio/objetos-valor/unidad-medida-snapshot.vo';
import { ErrorUnidadHechoInvalidaException } from '../../dominio/errores/errores-cosechas';
import {
    REPOSITORIO_COSECHA,
    CONSULTA_COSECHA,
    VALIDADOR_TERRITORIO_COSECHA,
    VALIDADOR_CONTEXTO_PRODUCTIVO_COSECHA,
    VALIDADOR_UNIDAD_CANONICA,
} from '../puertos';
import type {
    RepositorioCosechaPuerto,
    ConsultaCosechaPuerto,
    ValidadorTerritorioCosechaPuerto,
    ValidadorContextoProductivoCosechaPuerto,
    ValidadorUnidadCanonicaPuerto,
} from '../puertos';
import { CosechaDetalleLectura } from '../modelos-lectura/cosecha.modelos-lectura';

export interface ParametroLineaRegistroDto {
    productoId: string;
    partida: string;
    clasificacion?: string;
    cantidadTotal: number;
    unidadCodigo?: string;
    unidadId?: string;
}

export interface RegistrarCosechaComando {
    id?: string;
    empresaId: string;
    responsableId: string;
    fecha: Date;
    chacraId: string;
    loteId: string;
    implantacionId: string;
    cicloProductivoId: string;
    laborId?: string;
    lineas: ParametroLineaRegistroDto[];
    observaciones?: string;
}

@Injectable()
export class RegistrarCosechaCasoUso {
    constructor(
        @Inject(REPOSITORIO_COSECHA)
        private readonly repositorio: RepositorioCosechaPuerto,
        @Inject(CONSULTA_COSECHA)
        private readonly consulta: ConsultaCosechaPuerto,
        @Inject(VALIDADOR_TERRITORIO_COSECHA)
        private readonly validadorTerritorio: ValidadorTerritorioCosechaPuerto,
        @Inject(VALIDADOR_CONTEXTO_PRODUCTIVO_COSECHA)
        private readonly validadorContexto: ValidadorContextoProductivoCosechaPuerto,
        @Inject(VALIDADOR_UNIDAD_CANONICA)
        private readonly validadorUnidad: ValidadorUnidadCanonicaPuerto,
        @Optional()
        @Inject(GENERADOR_IDENTIFICADORES)
        private readonly generadorIdentificadores?: GeneradorIdentificadores,
        @Optional()
        @Inject(RELOJ)
        private readonly reloj?: Reloj,
    ) {}

    async ejecutar(cmd: RegistrarCosechaComando): Promise<CosechaDetalleLectura> {
        // 1. Validar territorio: lote y chacra de la empresa (COS-BR-006)
        await this.validadorTerritorio.validarLoteYChacra(cmd.loteId, cmd.chacraId, cmd.empresaId);

        // 2. Validar contexto productivo: implantación y ciclo (COS-BR-006)
        await this.validadorContexto.validarContextoProductivo(
            cmd.implantacionId,
            cmd.cicloProductivoId,
            cmd.loteId,
            cmd.empresaId,
        );

        // 3. Resolver unidades canónicas para cada línea
        const lineasIniciales: ParametroLineaInicialCosecha[] = [];
        for (const l of cmd.lineas) {
            const unidadInfo = l.unidadId
                ? await this.validadorUnidad.obtenerPorId(l.unidadId)
                : await this.validadorUnidad.obtenerPorCodigo(l.unidadCodigo!);

            if (!unidadInfo) {
                throw new ErrorUnidadHechoInvalidaException(
                    `La unidad "${l.unidadId || l.unidadCodigo}" no existe en el catálogo canónico.`,
                );
            }

            lineasIniciales.push({
                id: this.generarId(),
                productoId: l.productoId,
                partida: l.partida,
                clasificacion: l.clasificacion,
                cantidadTotal: l.cantidadTotal,
                unidad: new UnidadMedidaSnapshot(unidadInfo.id, unidadInfo.codigo, unidadInfo.simbolo, unidadInfo.magnitud),
            });
        }

        const cosechaId = cmd.id || this.generarId();
        const fecha = cmd.fecha || (this.reloj ? this.reloj.ahora() : new Date());

        const contexto = new ContextoAgronomicoSnapshot(
            cmd.chacraId,
            cmd.loteId,
            cmd.implantacionId,
            cmd.cicloProductivoId,
            cmd.laborId,
        );

        const cosecha = Cosecha.crear({
            id: cosechaId,
            empresaId: cmd.empresaId,
            fecha,
            responsableId: cmd.responsableId,
            contextoAgronomico: contexto,
            lineasIniciales,
            observaciones: cmd.observaciones,
        });

        await this.repositorio.guardar(cosecha);

        const detalle = await this.consulta.obtenerDetallePorId(cosechaId, cmd.empresaId);
        if (!detalle) {
            throw new Error('Error al recuperar la cosecha recién registrada.');
        }

        return detalle;
    }

    private generarId(): string {
        return this.generadorIdentificadores ? this.generadorIdentificadores.generar() : randomUUID();
    }
}
