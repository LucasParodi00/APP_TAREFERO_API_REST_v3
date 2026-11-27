import { Inject, Injectable, Optional } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { GENERADOR_IDENTIFICADORES, RELOJ } from '../../../../comun/aplicacion';
import type { GeneradorIdentificadores, Reloj } from '../../../../comun/aplicacion';
import { EntregaCosecha, ParametroLineaDespachoDto } from '../../dominio/agregados/entrega-cosecha';
import { Cosecha } from '../../dominio/agregados/cosecha';
import { RemitoTraslado } from '../../dominio/objetos-valor/remito-traslado.vo';
import { TrazabilidadTransporte } from '../../dominio/objetos-valor/trazabilidad-transporte.vo';
import { REPOSITORIO_COSECHA, REPOSITORIO_ENTREGA, CONSULTA_ENTREGA, VALIDADOR_DESTINO_TERCERO } from '../puertos';
import type {
    RepositorioCosechaPuerto,
    RepositorioEntregaPuerto,
    ConsultaEntregaPuerto,
    ValidadorDestinoTerceroPuerto,
} from '../puertos';
import { EntregaDetalleLectura } from '../modelos-lectura/entrega.modelos-lectura';
import {
    ErrorSobreasignacionCosechaException,
    ErrorLineaCosechaInvalidaException,
    ErrorDespachoInvalidoException,
} from '../../dominio/errores/errores-cosechas';

export interface ParametroLineaDespachoComando {
    lineaCosechaId: string;
    cantidadDespachada: number;
}

export interface RegistrarEntregaDespachoComando {
    id?: string;
    empresaId: string;
    numeroRemito: string;
    destinoTerceroId: string;
    fechaSalida?: Date;
    transportistaTerceroId?: string;
    vehiculoPatente?: string;
    choferNombre?: string;
    lineas: ParametroLineaDespachoComando[];
}

@Injectable()
export class RegistrarEntregaDespachoCasoUso {
    constructor(
        @Inject(REPOSITORIO_COSECHA)
        private readonly repoCosecha: RepositorioCosechaPuerto,
        @Inject(REPOSITORIO_ENTREGA)
        private readonly repoEntrega: RepositorioEntregaPuerto,
        @Inject(CONSULTA_ENTREGA)
        private readonly consultaEntrega: ConsultaEntregaPuerto,
        @Inject(VALIDADOR_DESTINO_TERCERO)
        private readonly validadorDestino: ValidadorDestinoTerceroPuerto,
        @Optional()
        @Inject(GENERADOR_IDENTIFICADORES)
        private readonly generadorIdentificadores?: GeneradorIdentificadores,
        @Optional()
        @Inject(RELOJ)
        private readonly reloj?: Reloj,
    ) {}

    async ejecutar(cmd: RegistrarEntregaDespachoComando): Promise<EntregaDetalleLectura> {
        // 1. Validar destino receptor (COS-DEP-009)
        await this.validadorDestino.validarDestino(cmd.destinoTerceroId, cmd.empresaId);

        if (!cmd.lineas || cmd.lineas.length === 0) {
            throw new ErrorDespachoInvalidoException('El despacho debe incluir al menos una línea de cosecha.');
        }

        // 2. Cargar líneas de cosecha y descontar atómicamente la cantidad a despachar
        const lineasEntregaDto: ParametroLineaDespachoDto[] = [];
        const cosechasModificadas = new Map<string, Cosecha>();

        for (const sol of cmd.lineas) {
            const cosecha = await this.repoCosecha.buscarPorLineaId(sol.lineaCosechaId, cmd.empresaId);
            if (!cosecha) {
                throw new ErrorLineaCosechaInvalidaException(`La línea de cosecha "${sol.lineaCosechaId}" no existe.`);
            }

            const lineaCosecha = cosecha.lineas.find((l) => l.id === sol.lineaCosechaId);
            if (!lineaCosecha) {
                throw new ErrorLineaCosechaInvalidaException(`La línea de cosecha "${sol.lineaCosechaId}" no existe.`);
            }

            if (sol.cantidadDespachada <= 0 || sol.cantidadDespachada > lineaCosecha.cantidadDisponible) {
                throw new ErrorSobreasignacionCosechaException(
                    `La cantidad despachada (${sol.cantidadDespachada}) supera la cantidad disponible (${lineaCosecha.cantidadDisponible}) de la línea de cosecha.`,
                );
            }

            lineaCosecha.asignarDespacho(sol.cantidadDespachada);
            cosechasModificadas.set(cosecha.id, cosecha);

            lineasEntregaDto.push({
                id: this.generarId(),
                lineaCosechaId: lineaCosecha.id,
                cosechaId: cosecha.id,
                productoId: lineaCosecha.productoId,
                partida: lineaCosecha.partida,
                cantidadDespachada: sol.cantidadDespachada,
                unidad: lineaCosecha.unidad,
            });
        }

        // 3. Persistir cosechas modificadas
        for (const cosecha of cosechasModificadas.values()) {
            await this.repoCosecha.guardar(cosecha);
        }

        // 4. Crear el agregado EntregaCosecha
        const entregaId = cmd.id || this.generarId();
        const fechaSalida = cmd.fechaSalida || (this.reloj ? this.reloj.ahora() : new Date());

        const entrega = EntregaCosecha.crearDespacho({
            id: entregaId,
            empresaId: cmd.empresaId,
            numeroRemito: new RemitoTraslado(cmd.numeroRemito),
            destinoTerceroId: cmd.destinoTerceroId,
            fechaSalida,
            transporte: new TrazabilidadTransporte(cmd.choferNombre, cmd.vehiculoPatente, cmd.transportistaTerceroId),
            lineas: lineasEntregaDto,
        });

        // 5. Persistir entrega
        await this.repoEntrega.guardar(entrega);

        const detalle = await this.consultaEntrega.obtenerDetallePorId(entregaId, cmd.empresaId);
        if (!detalle) {
            throw new Error('Error al recuperar la entrega recién registrada.');
        }

        return detalle;
    }

    private generarId(): string {
        return this.generadorIdentificadores ? this.generadorIdentificadores.generar() : randomUUID();
    }
}
