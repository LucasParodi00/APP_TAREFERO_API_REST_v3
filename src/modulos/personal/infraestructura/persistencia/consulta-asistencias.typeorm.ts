import { Repository } from 'typeorm';
import { ConsultaAsistenciasPuerto, FiltrosConsultaAsistencias } from '../../aplicacion/puertos/consulta-asistencias.puerto';
import { AsistenciaLectura, VersionAsistenciaLectura } from '../../aplicacion/modelos-lectura';
import { AsistenciaTypeOrmEntity } from './asistencia.typeorm-entity';
import { IntervaloSnapshotItem, VersionAsistenciaTypeOrmEntity } from './version-asistencia.typeorm-entity';

export class ConsultaAsistenciasTypeOrm implements ConsultaAsistenciasPuerto {
    constructor(
        private readonly repoAsistencia: Repository<AsistenciaTypeOrmEntity>,
        private readonly repoVersion: Repository<VersionAsistenciaTypeOrmEntity>,
    ) {}

    async listar(filtros: FiltrosConsultaAsistencias): Promise<AsistenciaLectura[]> {
        const qb = this.repoAsistencia
            .createQueryBuilder('a')
            .leftJoinAndSelect('a.intervalos', 'i')
            .leftJoinAndSelect('a.versiones', 'v')
            .where('a.empresa_id = :empresaId', { empresaId: filtros.empresaId });

        if (filtros.empleadoId) {
            qb.andWhere('a.empleado_id = :empleadoId', { empleadoId: filtros.empleadoId });
        }
        if (filtros.fechaDesde) {
            qb.andWhere('a.fecha >= :fechaDesde', { fechaDesde: filtros.fechaDesde });
        }
        if (filtros.fechaHasta) {
            qb.andWhere('a.fecha <= :fechaHasta', { fechaHasta: filtros.fechaHasta });
        }
        if (filtros.estado) {
            qb.andWhere('a.estado = :estado', { estado: filtros.estado });
        }

        qb.orderBy('a.fecha', 'DESC');
        if (filtros.limite) qb.take(filtros.limite);
        if (filtros.desplazamiento) qb.skip(filtros.desplazamiento);

        const entities = await qb.getMany();
        return entities.map((e) => this.aLectura(e));
    }

    async obtenerPorId(empresaId: string, id: string): Promise<AsistenciaLectura | null> {
        const entity = await this.repoAsistencia.findOne({
            where: { empresaId, id },
            relations: { intervalos: true, versiones: true },
        });

        if (!entity) return null;
        return this.aLectura(entity);
    }

    async obtenerPorEmpleadoYFecha(empresaId: string, empleadoId: string, fecha: string): Promise<AsistenciaLectura | null> {
        const entity = await this.repoAsistencia.findOne({
            where: { empresaId, empleadoId, fecha },
            relations: { intervalos: true, versiones: true },
        });

        if (!entity) return null;
        return this.aLectura(entity);
    }

    async obtenerHistorial(empresaId: string, id: string): Promise<VersionAsistenciaLectura[]> {
        const versions = await this.repoVersion.find({
            where: { asistenciaId: id },
            order: { numeroVersion: 'ASC' },
        });

        return versions.map((v) => ({
            id: v.id,
            numeroVersion: v.numeroVersion,
            resultado: v.resultado,
            intervalos: (v.intervalosSnapshot ?? []).map((vi: IntervaloSnapshotItem) => ({
                id: vi.id,
                ingreso: vi.ingreso,
                egreso: vi.egreso,
                duracionMinutos: Number(vi.duracionMinutos),
                duracionHoras: Number(vi.duracionHoras),
            })),
            motivoCorreccion: v.motivoCorreccion,
            modificadoPorCuentaId: v.modificadoPorCuentaId,
            fechaHoraUtc: v.fechaHoraUtc.toISOString(),
        }));
    }

    private aLectura(entity: AsistenciaTypeOrmEntity): AsistenciaLectura {
        return {
            id: entity.id,
            empresaId: entity.empresaId,
            empleadoId: entity.empleadoId,
            fecha: entity.fecha,
            estado: entity.estado,
            resultado: entity.resultado,
            horasTotales: Number(entity.horasTotales),
            minutosTotales: Number(entity.minutosTotales),
            intervalos: (entity.intervalos ?? []).map((i) => ({
                id: i.id,
                ingreso: i.ingreso,
                egreso: i.egreso,
                duracionMinutos: Number(i.duracionMinutos),
                duracionHoras: Number(i.duracionHoras),
            })),
            versiones: (entity.versiones ?? []).map((v) => ({
                id: v.id,
                numeroVersion: v.numeroVersion,
                resultado: v.resultado,
                intervalos: (v.intervalosSnapshot ?? []).map((vi: IntervaloSnapshotItem) => ({
                    id: vi.id,
                    ingreso: vi.ingreso,
                    egreso: vi.egreso,
                    duracionMinutos: Number(vi.duracionMinutos),
                    duracionHoras: Number(vi.duracionHoras),
                })),
                motivoCorreccion: v.motivoCorreccion,
                modificadoPorCuentaId: v.modificadoPorCuentaId,
                fechaHoraUtc: v.fechaHoraUtc.toISOString(),
            })),
        };
    }
}
