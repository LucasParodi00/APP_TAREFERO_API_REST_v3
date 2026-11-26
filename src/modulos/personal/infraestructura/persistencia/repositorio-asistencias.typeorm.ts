import { Repository } from 'typeorm';
import { FechaCivil, FechaHoraUtc, IdentificadorUuid } from '../../../../comun/dominio';
import { EstadoAsistencia, ResultadoAsistencia } from '../../dominio/enumeraciones';
import { Asistencia } from '../../dominio/agregados/asistencia';
import { IntervaloAsistencia, VersionAsistencia } from '../../dominio/entidades';
import { IntervaloHorario, MotivoCorreccionAsistencia } from '../../dominio/objetos-valor';
import { RepositorioAsistencias } from '../../dominio/repositorios/repositorio-asistencias';
import { AsistenciaTypeOrmEntity } from './asistencia.typeorm-entity';
import { IntervaloAsistenciaTypeOrmEntity } from './intervalo-asistencia.typeorm-entity';
import { IntervaloSnapshotItem, VersionAsistenciaTypeOrmEntity } from './version-asistencia.typeorm-entity';

export class RepositorioAsistenciasTypeOrm implements RepositorioAsistencias {
    constructor(private readonly repo: Repository<AsistenciaTypeOrmEntity>) {}

    async guardar(asistencia: Asistencia): Promise<void> {
        const entity = new AsistenciaTypeOrmEntity();
        entity.id = asistencia.id.valor;
        entity.empresaId = asistencia.empresaId.valor;
        entity.empleadoId = asistencia.empleadoId.valor;
        entity.fecha = asistencia.fecha.valor;
        entity.estado = asistencia.estado;
        entity.resultado = asistencia.resultado;
        entity.horasTotales = asistencia.horasTotales();
        entity.minutosTotales = asistencia.minutosTotales();

        entity.intervalos = asistencia.intervalos.map((i) => {
            const intEntity = new IntervaloAsistenciaTypeOrmEntity();
            intEntity.id = i.id;
            intEntity.asistenciaId = asistencia.id.valor;
            intEntity.ingreso = i.ingreso;
            intEntity.egreso = i.egreso;
            intEntity.duracionMinutos = i.duracionMinutos();
            intEntity.duracionHoras = i.duracionHoras();
            return intEntity;
        });

        entity.versiones = asistencia.versiones.map((v) => {
            const vEntity = new VersionAsistenciaTypeOrmEntity();
            vEntity.id = v.id;
            vEntity.asistenciaId = asistencia.id.valor;
            vEntity.numeroVersion = v.numeroVersion;
            vEntity.resultado = v.resultado;
            vEntity.motivoCorreccion = v.motivoCorreccion ? v.motivoCorreccion.valor : null;
            vEntity.modificadoPorCuentaId = v.modificadoPorCuentaId;
            vEntity.fechaHoraUtc = new Date(v.fechaHoraUtc.valor);
            vEntity.intervalosSnapshot = v.intervalos.map((vi) => ({
                id: vi.id,
                ingreso: vi.ingreso,
                egreso: vi.egreso,
                duracionMinutos: vi.duracionMinutos(),
                duracionHoras: vi.duracionHoras(),
            }));
            return vEntity;
        });

        await this.repo.save(entity);
    }

    async buscarPorId(empresaId: IdentificadorUuid, id: IdentificadorUuid): Promise<Asistencia | null> {
        const entity = await this.repo.findOne({
            where: { empresaId: empresaId.valor, id: id.valor },
            relations: { intervalos: true, versiones: true },
        });

        if (!entity) return null;
        return this.aDominio(entity);
    }

    async buscarPorEmpleadoYFecha(
        empresaId: IdentificadorUuid,
        empleadoId: IdentificadorUuid,
        fecha: FechaCivil,
    ): Promise<Asistencia | null> {
        const entity = await this.repo.findOne({
            where: {
                empresaId: empresaId.valor,
                empleadoId: empleadoId.valor,
                fecha: fecha.valor,
            },
            relations: { intervalos: true, versiones: true },
        });

        if (!entity) return null;
        return this.aDominio(entity);
    }

    private aDominio(entity: AsistenciaTypeOrmEntity): Asistencia {
        const intervalos = (entity.intervalos ?? []).map((i) =>
            IntervaloAsistencia.reconstituir(i.id, IntervaloHorario.crear(i.ingreso, i.egreso)),
        );

        const versiones = (entity.versiones ?? []).map((v) => {
            const snapshots = (v.intervalosSnapshot ?? []).map((vi: IntervaloSnapshotItem) =>
                IntervaloAsistencia.reconstituir(vi.id, IntervaloHorario.crear(vi.ingreso, vi.egreso)),
            );

            return VersionAsistencia.crear({
                id: v.id,
                numeroVersion: v.numeroVersion,
                resultado: v.resultado as ResultadoAsistencia,
                intervalos: snapshots,
                motivoCorreccion: v.motivoCorreccion ? MotivoCorreccionAsistencia.crear(v.motivoCorreccion) : null,
                modificadoPorCuentaId: v.modificadoPorCuentaId,
                fechaHoraUtc: new FechaHoraUtc(v.fechaHoraUtc.toISOString()),
            });
        });

        return Asistencia.reconstituir({
            id: new IdentificadorUuid(entity.id),
            empresaId: new IdentificadorUuid(entity.empresaId),
            empleadoId: new IdentificadorUuid(entity.empleadoId),
            fecha: new FechaCivil(entity.fecha),
            estado: entity.estado as EstadoAsistencia,
            resultado: entity.resultado as ResultadoAsistencia,
            intervalos,
            versiones,
        });
    }
}
