import { Repository } from 'typeorm';
import { CriteriosPaginacion, ResultadoPaginado } from '../../../../../../comun/aplicacion';
import { EstadoHabilitacion } from '../../../../dominio/enumeraciones';
import {
    ConsultaHabilitaciones,
    FiltrosConsultaHabilitacionesCultivo,
    FiltrosConsultaHabilitacionesVariedad,
} from '../../../../aplicacion/consultas/consulta-habilitaciones.puerto';
import {
    HabilitacionCultivoLectura,
    HabilitacionVariedadLectura,
} from '../../../../aplicacion/modelos-lectura/habilitacion.lectura';
import { HabilitacionCultivoEmpresaTypeOrmEntity, HabilitacionVariedadEmpresaTypeOrmEntity } from '../entidades';

export class ConsultaHabilitacionesTypeOrm implements ConsultaHabilitaciones {
    constructor(
        private readonly repoHabCultivo: Repository<HabilitacionCultivoEmpresaTypeOrmEntity>,
        private readonly repoHabVariedad: Repository<HabilitacionVariedadEmpresaTypeOrmEntity>,
    ) {}

    public async listarCultivosHabilitados(
        criterios: CriteriosPaginacion,
        filtros: FiltrosConsultaHabilitacionesCultivo,
    ): Promise<ResultadoPaginado<HabilitacionCultivoLectura>> {
        const qb = this.repoHabCultivo
            .createQueryBuilder('h')
            .innerJoin('cultivos', 'c', 'c.id = h.cultivo_id')
            .select([
                'h.id AS id',
                'h.empresa_id AS "empresaId"',
                'h.cultivo_id AS "cultivoId"',
                'c.codigo AS "cultivoCodigo"',
                'c.nombre AS "cultivoNombre"',
                'h.estado AS estado',
            ])
            .where('h.empresa_id = :empresaId', { empresaId: filtros.empresaId });

        if (filtros.estado) {
            qb.andWhere('h.estado = :estado', { estado: filtros.estado });
        }

        qb.orderBy('c.nombre', 'ASC').addOrderBy('h.id', 'ASC');

        const total = await qb.getCount();
        const rawResults = await qb.offset(criterios.desplazamiento).limit(criterios.limite).getRawMany<{
            id: string;
            empresaId: string;
            cultivoId: string;
            cultivoCodigo: string;
            cultivoNombre: string;
            estado: string;
        }>();

        const items: HabilitacionCultivoLectura[] = rawResults.map((r) => ({
            id: r.id,
            empresaId: r.empresaId,
            cultivoId: r.cultivoId,
            cultivoCodigo: r.cultivoCodigo,
            cultivoNombre: r.cultivoNombre,
            estado: r.estado as EstadoHabilitacion,
        }));

        return ResultadoPaginado.crear(items, total, criterios);
    }

    public async listarVariedadesHabilitadas(
        criterios: CriteriosPaginacion,
        filtros: FiltrosConsultaHabilitacionesVariedad,
    ): Promise<ResultadoPaginado<HabilitacionVariedadLectura>> {
        const qb = this.repoHabVariedad
            .createQueryBuilder('h')
            .innerJoin('variedades', 'v', 'v.id = h.variedad_id')
            .select([
                'h.id AS id',
                'h.empresa_id AS "empresaId"',
                'h.variedad_id AS "variedadId"',
                'v.codigo AS "variedadCodigo"',
                'v.nombre AS "variedadNombre"',
                'h.cultivo_id AS "cultivoId"',
                'h.estado AS estado',
            ])
            .where('h.empresa_id = :empresaId', { empresaId: filtros.empresaId });

        if (filtros.cultivoId) {
            qb.andWhere('h.cultivo_id = :cultivoId', { cultivoId: filtros.cultivoId });
        }

        if (filtros.estado) {
            qb.andWhere('h.estado = :estado', { estado: filtros.estado });
        }

        qb.orderBy('v.nombre', 'ASC').addOrderBy('h.id', 'ASC');

        const total = await qb.getCount();
        const rawResults = await qb.offset(criterios.desplazamiento).limit(criterios.limite).getRawMany<{
            id: string;
            empresaId: string;
            variedadId: string;
            variedadCodigo: string;
            variedadNombre: string;
            cultivoId: string;
            estado: string;
        }>();

        const items: HabilitacionVariedadLectura[] = rawResults.map((r) => ({
            id: r.id,
            empresaId: r.empresaId,
            variedadId: r.variedadId,
            variedadCodigo: r.variedadCodigo,
            variedadNombre: r.variedadNombre,
            cultivoId: r.cultivoId,
            estado: r.estado as EstadoHabilitacion,
        }));

        return ResultadoPaginado.crear(items, total, criterios);
    }
}
