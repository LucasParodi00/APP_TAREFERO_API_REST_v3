import { Inject, Injectable, Optional } from '@nestjs/common';
import { RELOJ } from '../../../../comun/aplicacion';
import type { Reloj } from '../../../../comun/aplicacion';
import { REPOSITORIO_COSECHA, SERVICIO_ENTRADA_EXISTENCIAS } from '../puertos';
import type { RepositorioCosechaPuerto, ServicioEntradaExistenciasPuerto } from '../puertos';
import { LineaCosechaLectura } from '../modelos-lectura/cosecha.modelos-lectura';
import { ErrorSobreasignacionCosechaException, ErrorLineaCosechaInvalidaException } from '../../dominio/errores/errores-cosechas';

export interface DestinarLineaAlmacenamientoComando {
    lineaCosechaId: string;
    cantidad: number;
    almacenId: string;
    empresaId: string;
    fecha?: Date;
}

@Injectable()
export class DestinarLineaAlmacenamientoCasoUso {
    constructor(
        @Inject(REPOSITORIO_COSECHA)
        private readonly repoCosecha: RepositorioCosechaPuerto,
        @Inject(SERVICIO_ENTRADA_EXISTENCIAS)
        private readonly servicioExistencias: ServicioEntradaExistenciasPuerto,
        @Optional()
        @Inject(RELOJ)
        private readonly reloj?: Reloj,
    ) {}

    async ejecutar(cmd: DestinarLineaAlmacenamientoComando): Promise<LineaCosechaLectura> {
        const cosecha = await this.repoCosecha.buscarPorLineaId(cmd.lineaCosechaId, cmd.empresaId);
        if (!cosecha) {
            throw new ErrorLineaCosechaInvalidaException(`La línea de cosecha "${cmd.lineaCosechaId}" no existe.`);
        }

        const linea = cosecha.lineas.find((l) => l.id === cmd.lineaCosechaId);
        if (!linea) {
            throw new ErrorLineaCosechaInvalidaException(`La línea de cosecha "${cmd.lineaCosechaId}" no existe.`);
        }

        if (cmd.cantidad <= 0 || cmd.cantidad > linea.cantidadDisponible) {
            throw new ErrorSobreasignacionCosechaException(
                `La cantidad solicitada (${cmd.cantidad}) supera la cantidad disponible (${linea.cantidadDisponible}) de la línea.`,
            );
        }

        // 1. Asignar almacenamiento en la línea de cosecha
        linea.asignarAlmacenamiento(cmd.cantidad);

        // 2. Persistir cosecha
        await this.repoCosecha.guardar(cosecha);

        // 3. Emitir entrada de stock a Inventario (COS-DEP-008)
        const fecha = cmd.fecha || (this.reloj ? this.reloj.ahora() : new Date());
        await this.servicioExistencias.registrarEntradaStock({
            empresaId: cmd.empresaId,
            almacenId: cmd.almacenId,
            productoId: linea.productoId,
            partida: linea.partida.valor,
            cantidad: cmd.cantidad,
            unidadId: linea.unidad.unidadId,
            fecha,
            referenciaOrigenId: linea.id,
        });

        return {
            id: linea.id,
            cosechaId: linea.cosechaId,
            productoId: linea.productoId,
            partida: linea.partida.valor,
            clasificacion: linea.clasificacion,
            cantidadTotal: linea.cantidadTotal,
            cantidadDisponible: linea.cantidadDisponible,
            cantidadAlmacenada: linea.cantidadAlmacenada,
            cantidadDespachada: linea.cantidadDespachada,
            unidadId: linea.unidad.unidadId,
            unidadCodigo: linea.unidad.codigo,
            unidadSimbolo: linea.unidad.simbolo,
        };
    }
}
