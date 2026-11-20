import { Repository } from 'typeorm';
import { ConsultaNovedades } from '../../aplicacion/puertos';
import { RestriccionOperativaLectura, IndisponibilidadLectura } from '../../aplicacion/modelos-lectura';
import { RestriccionOperativaTypeOrmEntity } from './restriccion-operativa.typeorm-entity';
import { IndisponibilidadTypeOrmEntity } from './indisponibilidad.typeorm-entity';

export class ConsultaNovedadesTypeOrm implements ConsultaNovedades {
    constructor(
        private readonly repoRestricciones: Repository<RestriccionOperativaTypeOrmEntity>,
        private readonly repoIndisponibilidades: Repository<IndisponibilidadTypeOrmEntity>,
    ) {}

    async listarRestriccionesPorEmpleado(empresaId: string, empleadoId: string): Promise<RestriccionOperativaLectura[]> {
        const entities = await this.repoRestricciones.find({
            where: { empresaId, empleadoId },
            order: { inicio: 'DESC' },
        });

        return entities.map((e) => this.mapearRestriccion(e));
    }

    async buscarRestriccionPorId(empresaId: string, id: string): Promise<RestriccionOperativaLectura | null> {
        const entity = await this.repoRestricciones.findOne({
            where: { id, empresaId },
        });

        if (!entity) {
            return null;
        }

        return this.mapearRestriccion(entity);
    }

    async listarIndisponibilidadesPorEmpleado(empresaId: string, empleadoId: string): Promise<IndisponibilidadLectura[]> {
        const entities = await this.repoIndisponibilidades.find({
            where: { empresaId, empleadoId },
            order: { inicio: 'DESC' },
        });

        return entities.map((e) => this.mapearIndisponibilidad(e));
    }

    async buscarIndisponibilidadPorId(empresaId: string, id: string): Promise<IndisponibilidadLectura | null> {
        const entity = await this.repoIndisponibilidades.findOne({
            where: { id, empresaId },
        });

        if (!entity) {
            return null;
        }

        return this.mapearIndisponibilidad(entity);
    }

    private mapearRestriccion(e: RestriccionOperativaTypeOrmEntity): RestriccionOperativaLectura {
        return {
            id: e.id,
            empresaId: e.empresaId,
            empleadoId: e.empleadoId,
            tipo: e.tipo,
            inicio: e.inicio,
            fin: e.fin ?? undefined,
            mensajeOperativo: e.mensajeOperativo,
            anulada: Boolean(e.anuladaEn),
            anuladaEn: e.anuladaEn ? (e.anuladaEn instanceof Date ? e.anuladaEn.toISOString() : String(e.anuladaEn)) : undefined,
            anuladaPorCuentaId: e.anuladaPorCuentaId ?? undefined,
            motivoAnulacion: e.motivoAnulacion ?? undefined,
            version: e.version,
            creadoEn: e.creadoEn instanceof Date ? e.creadoEn.toISOString() : String(e.creadoEn),
            actualizadoEn: e.actualizadoEn instanceof Date ? e.actualizadoEn.toISOString() : String(e.actualizadoEn),
        };
    }

    private mapearIndisponibilidad(e: IndisponibilidadTypeOrmEntity): IndisponibilidadLectura {
        return {
            id: e.id,
            empresaId: e.empresaId,
            empleadoId: e.empleadoId,
            tipo: e.tipo,
            inicio: e.inicio,
            fin: e.fin,
            mensajeOperativo: e.mensajeOperativo,
            archivoId: e.archivoId ?? undefined,
            anulada: Boolean(e.anuladaEn),
            anuladaEn: e.anuladaEn ? (e.anuladaEn instanceof Date ? e.anuladaEn.toISOString() : String(e.anuladaEn)) : undefined,
            anuladaPorCuentaId: e.anuladaPorCuentaId ?? undefined,
            motivoAnulacion: e.motivoAnulacion ?? undefined,
            version: e.version,
            creadoEn: e.creadoEn instanceof Date ? e.creadoEn.toISOString() : String(e.creadoEn),
            actualizadoEn: e.actualizadoEn instanceof Date ? e.actualizadoEn.toISOString() : String(e.actualizadoEn),
        };
    }
}
