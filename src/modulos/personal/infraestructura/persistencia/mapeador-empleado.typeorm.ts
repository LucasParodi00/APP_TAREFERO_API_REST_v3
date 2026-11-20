import { IdentificadorUuid, FechaCivil, FechaHoraUtc } from '../../../../comun/dominio';
import { TipoDocumento, GrupoSanguineo, FactorSanguineo, EstadoEmpleado } from '../../dominio/enumeraciones';
import {
    DocumentoIdentidad,
    NombrePersona,
    ApellidoPersona,
    TelefonoContacto,
    DomicilioEmpleado,
    EspecialidadEmpleado,
    NotasEmpleado,
    MotivoFinPeriodo,
} from '../../dominio/objetos-valor';
import { PeriodoLaboral, ContactoEmergencia, LicenciaEmpleado } from '../../dominio/entidades';
import { Empleado } from '../../dominio/agregados/empleado';
import { EmpleadoTypeOrmEntity } from './empleado.typeorm-entity';
import { PeriodoLaboralTypeOrmEntity } from './periodo-laboral.typeorm-entity';
import { ContactoEmergenciaTypeOrmEntity } from './contacto-emergencia.typeorm-entity';
import { LicenciaEmpleadoTypeOrmEntity } from './licencia-empleado.typeorm-entity';

export class MapeadorEmpleadoTypeOrm {
    static aDominio(entity: EmpleadoTypeOrmEntity): Empleado {
        const id = new IdentificadorUuid(entity.id);
        const empresaId = new IdentificadorUuid(entity.empresaId);
        const documento = DocumentoIdentidad.crear(
            entity.tipoDocumento as TipoDocumento,
            entity.numeroDocumento,
            entity.detalleTipoDocumento ?? undefined,
        );
        const nombre = NombrePersona.crear(entity.nombre);
        const apellido = ApellidoPersona.crear(entity.apellido);
        const telefonoContacto = TelefonoContacto.crear(entity.telefonoContacto);

        const fechaNacimiento = entity.fechaNacimiento ? new FechaCivil(entity.fechaNacimiento) : undefined;
        const domicilio = entity.domicilio ? DomicilioEmpleado.crear(entity.domicilio) : undefined;
        const especialidad = entity.especialidad ? EspecialidadEmpleado.crear(entity.especialidad) : undefined;
        const notas = entity.notas ? NotasEmpleado.crear(entity.notas) : undefined;

        const periodosLaborales = (entity.periodosLaborales || []).map(
            (p) =>
                new PeriodoLaboral({
                    id: new IdentificadorUuid(p.id),
                    empresaId: new IdentificadorUuid(p.empresaId),
                    empleadoId: new IdentificadorUuid(p.empleadoId),
                    inicio: new FechaCivil(p.inicio),
                    fin: p.fin ? new FechaCivil(p.fin) : undefined,
                    motivoFin: p.motivoFin ? MotivoFinPeriodo.crear(p.motivoFin) : undefined,
                }),
        );

        const contactosEmergencia = (entity.contactosEmergencia || []).map(
            (c) =>
                new ContactoEmergencia({
                    id: new IdentificadorUuid(c.id),
                    empresaId: new IdentificadorUuid(c.empresaId),
                    empleadoId: new IdentificadorUuid(c.empleadoId),
                    nombre: c.nombre,
                    vinculo: c.vinculo,
                    telefono: c.telefono,
                }),
        );

        const licencias = (entity.licencias || []).map(
            (l) =>
                new LicenciaEmpleado({
                    id: new IdentificadorUuid(l.id),
                    empresaId: new IdentificadorUuid(l.empresaId),
                    empleadoId: new IdentificadorUuid(l.empleadoId),
                    tipo: l.tipo,
                    numero: l.numero ?? undefined,
                    emitidaEn: l.emitidaEn ? new FechaCivil(l.emitidaEn) : undefined,
                    venceEn: l.venceEn ? new FechaCivil(l.venceEn) : undefined,
                    archivoId: l.archivoId ? new IdentificadorUuid(l.archivoId) : undefined,
                }),
        );

        return Empleado.reconstituir({
            id,
            empresaId,
            documento,
            nombre,
            apellido,
            telefonoContacto,
            estado: entity.estado as EstadoEmpleado,
            fechaNacimiento,
            domicilio,
            grupoSanguineo: (entity.grupoSanguineo as GrupoSanguineo) ?? undefined,
            factorSanguineo: (entity.factorSanguineo as FactorSanguineo) ?? undefined,
            especialidad,
            notas,
            version: entity.version,
            creadoEn: FechaHoraUtc.desdeDate(entity.creadoEn),
            actualizadoEn: FechaHoraUtc.desdeDate(entity.actualizadoEn),
            periodosLaborales,
            contactosEmergencia,
            licencias,
        });
    }

    static aPersistencia(dominio: Empleado): EmpleadoTypeOrmEntity {
        const entity = new EmpleadoTypeOrmEntity();
        entity.id = dominio.id.valor;
        entity.empresaId = dominio.empresaId.valor;
        entity.tipoDocumento = dominio.documento.tipo;
        entity.detalleTipoDocumento = dominio.documento.detalleTipo ?? null;
        entity.numeroDocumento = dominio.documento.numero;
        entity.nombre = dominio.nombre.valor;
        entity.apellido = dominio.apellido.valor;
        entity.telefonoContacto = dominio.telefonoContacto.valor;
        entity.fechaNacimiento = dominio.fechaNacimiento?.valor ?? null;
        entity.domicilio = dominio.domicilio?.valor ?? null;
        entity.grupoSanguineo = dominio.grupoSanguineo ?? null;
        entity.factorSanguineo = dominio.factorSanguineo ?? null;
        entity.especialidad = dominio.especialidad?.valor ?? null;
        entity.notas = dominio.notas?.valor ?? null;
        entity.estado = dominio.estado;
        entity.version = dominio.version;
        entity.creadoEn = dominio.creadoEn.aDate();
        entity.actualizadoEn = dominio.actualizadoEn.aDate();

        entity.periodosLaborales = dominio.periodosLaborales.map((p) => {
            const pEntity = new PeriodoLaboralTypeOrmEntity();
            pEntity.id = p.id.valor;
            pEntity.empresaId = p.empresaId.valor;
            pEntity.empleadoId = p.empleadoId.valor;
            pEntity.inicio = p.inicio.valor;
            pEntity.fin = p.fin?.valor ?? null;
            pEntity.motivoFin = p.motivoFin?.valor ?? null;
            return pEntity;
        });

        entity.contactosEmergencia = dominio.contactosEmergencia.map((c) => {
            const cEntity = new ContactoEmergenciaTypeOrmEntity();
            cEntity.id = c.id.valor;
            cEntity.empresaId = c.empresaId.valor;
            cEntity.empleadoId = c.empleadoId.valor;
            cEntity.nombre = c.nombre;
            cEntity.vinculo = c.vinculo;
            cEntity.telefono = c.telefono;
            return cEntity;
        });

        entity.licencias = dominio.licencias.map((l) => {
            const lEntity = new LicenciaEmpleadoTypeOrmEntity();
            lEntity.id = l.id.valor;
            lEntity.empresaId = l.empresaId.valor;
            lEntity.empleadoId = l.empleadoId.valor;
            lEntity.tipo = l.tipo;
            lEntity.numero = l.numero ?? null;
            lEntity.emitidaEn = l.emitidaEn?.valor ?? null;
            lEntity.venceEn = l.venceEn?.valor ?? null;
            lEntity.archivoId = l.archivoId?.valor ?? null;
            return lEntity;
        });

        return entity;
    }
}
