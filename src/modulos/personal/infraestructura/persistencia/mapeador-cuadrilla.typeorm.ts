import { IdentificadorUuid, FechaCivil, FechaHoraUtc } from '../../../../comun/dominio';
import { EstadoCuadrilla } from '../../dominio/enumeraciones';
import { CodigoCuadrilla, NombreCuadrilla } from '../../dominio/objetos-valor';
import { Cuadrilla } from '../../dominio/agregados/cuadrilla';
import { PeriodoResponsabilidadCuadrilla, MembresiaCuadrilla, PeriodoLiderazgoCuadrilla } from '../../dominio/entidades';
import { CuadrillaTypeOrmEntity } from './cuadrilla.typeorm-entity';
import { PeriodoResponsabilidadCuadrillaTypeOrmEntity } from './periodo-responsabilidad-cuadrilla.typeorm-entity';
import { MembresiaCuadrillaTypeOrmEntity } from './membresia-cuadrilla.typeorm-entity';
import { PeriodoLiderazgoCuadrillaTypeOrmEntity } from './periodo-liderazgo-cuadrilla.typeorm-entity';

export class MapeadorCuadrillaTypeOrm {
    static aPersistencia(dominio: Cuadrilla): CuadrillaTypeOrmEntity {
        const entity = new CuadrillaTypeOrmEntity();
        entity.id = dominio.id.valor;
        entity.empresaId = dominio.empresaId.valor;
        entity.codigo = dominio.codigo.valor;
        entity.nombre = dominio.nombre.valor;
        entity.estado = dominio.estado;
        entity.creadorEmpleadoId = dominio.creadorEmpleadoId.valor;
        entity.version = dominio.version;
        entity.creadoEn = dominio.creadoEn.aDate();
        entity.actualizadoEn = dominio.actualizadoEn.aDate();

        entity.responsabilidades = dominio.responsabilidades.map((r) => {
            const respEntity = new PeriodoResponsabilidadCuadrillaTypeOrmEntity();
            respEntity.id = r.id.valor;
            respEntity.empresaId = r.empresaId.valor;
            respEntity.cuadrillaId = r.cuadrillaId.valor;
            respEntity.capatazEmpleadoId = r.capatazEmpleadoId.valor;
            respEntity.inicio = r.inicio.aDate();
            respEntity.fin = r.fin ? r.fin.aDate() : null;
            respEntity.asignadaPorCuentaId = r.asignadaPorCuentaId.valor;
            return respEntity;
        });

        entity.membresias = dominio.membresias.map((m) => {
            const memEntity = new MembresiaCuadrillaTypeOrmEntity();
            memEntity.id = m.id.valor;
            memEntity.empresaId = m.empresaId.valor;
            memEntity.cuadrillaId = m.cuadrillaId.valor;
            memEntity.empleadoId = m.empleadoId.valor;
            memEntity.inicio = m.inicio.valor;
            memEntity.fin = m.fin ? m.fin.valor : null;
            return memEntity;
        });

        entity.liderazgos = dominio.liderazgos.map((l) => {
            const lidEntity = new PeriodoLiderazgoCuadrillaTypeOrmEntity();
            lidEntity.id = l.id.valor;
            lidEntity.empresaId = l.empresaId.valor;
            lidEntity.cuadrillaId = l.cuadrillaId.valor;
            lidEntity.empleadoId = l.empleadoId.valor;
            lidEntity.inicio = l.inicio.valor;
            lidEntity.fin = l.fin ? l.fin.valor : null;
            return lidEntity;
        });

        return entity;
    }

    static aDominio(persistencia: CuadrillaTypeOrmEntity): Cuadrilla {
        const responsabilidades = (persistencia.responsabilidades ?? []).map(
            (r) =>
                new PeriodoResponsabilidadCuadrilla({
                    id: new IdentificadorUuid(r.id),
                    empresaId: new IdentificadorUuid(r.empresaId),
                    cuadrillaId: new IdentificadorUuid(r.cuadrillaId),
                    capatazEmpleadoId: new IdentificadorUuid(r.capatazEmpleadoId),
                    inicio: FechaHoraUtc.desdeDate(r.inicio),
                    fin: r.fin ? FechaHoraUtc.desdeDate(r.fin) : null,
                    asignadaPorCuentaId: new IdentificadorUuid(r.asignadaPorCuentaId),
                }),
        );

        const membresias = (persistencia.membresias ?? []).map(
            (m) =>
                new MembresiaCuadrilla({
                    id: new IdentificadorUuid(m.id),
                    empresaId: new IdentificadorUuid(m.empresaId),
                    cuadrillaId: new IdentificadorUuid(m.cuadrillaId),
                    empleadoId: new IdentificadorUuid(m.empleadoId),
                    inicio: new FechaCivil(m.inicio),
                    fin: m.fin ? new FechaCivil(m.fin) : null,
                }),
        );

        const liderazgos = (persistencia.liderazgos ?? []).map(
            (l) =>
                new PeriodoLiderazgoCuadrilla({
                    id: new IdentificadorUuid(l.id),
                    empresaId: new IdentificadorUuid(l.empresaId),
                    cuadrillaId: new IdentificadorUuid(l.cuadrillaId),
                    empleadoId: new IdentificadorUuid(l.empleadoId),
                    inicio: new FechaCivil(l.inicio),
                    fin: l.fin ? new FechaCivil(l.fin) : null,
                }),
        );

        return Cuadrilla.reconstituir({
            id: new IdentificadorUuid(persistencia.id),
            empresaId: new IdentificadorUuid(persistencia.empresaId),
            codigo: CodigoCuadrilla.crear(persistencia.codigo),
            nombre: NombreCuadrilla.crear(persistencia.nombre),
            estado: persistencia.estado as EstadoCuadrilla,
            creadorEmpleadoId: new IdentificadorUuid(persistencia.creadorEmpleadoId),
            version: persistencia.version,
            creadoEn: FechaHoraUtc.desdeDate(persistencia.creadoEn),
            actualizadoEn: FechaHoraUtc.desdeDate(persistencia.actualizadoEn),
            responsabilidades,
            membresias,
            liderazgos,
        });
    }
}
