import { randomUUID } from 'crypto';
import { IdentificadorUuid, FechaCivil } from '../../../../comun/dominio';
import { TipoDocumento, EstadoEmpleado, TipoIndisponibilidad } from '../../dominio/enumeraciones';
import { Empleado } from '../../dominio/agregados/empleado';
import { RestriccionOperativa } from '../../dominio/agregados/restriccion-operativa';
import { Indisponibilidad } from '../../dominio/agregados/indisponibilidad';
import {
    DocumentoIdentidad,
    NombrePersona,
    ApellidoPersona,
    TelefonoContacto,
    MensajeOperativo,
    MotivoAnulacionNovedad,
} from '../../dominio/objetos-valor';
import { MapeadorEmpleadoTypeOrm, MapeadorNovedadesTypeOrm } from '../../infraestructura/persistencia';
import { CrearTablasPersonal1731460000000 } from '../../../../../migraciones/personal/1731460000000-CrearTablasPersonal';

describe('T09 — Infraestructura: Entidades TypeORM, Mapeadores y Migración de Personal', () => {
    const empresaUuid = new IdentificadorUuid(randomUUID());
    const empleadoUuid = new IdentificadorUuid(randomUUID());

    it('MapeadorEmpleadoTypeOrm: round-trip dominio -> persistencia -> dominio conserva todos los datos', () => {
        const empleado = Empleado.crearNuevo({
            id: empleadoUuid,
            empresaId: empresaUuid,
            documento: DocumentoIdentidad.crear(TipoDocumento.DNI, '30123456'),
            nombre: NombrePersona.crear('Juan'),
            apellido: ApellidoPersona.crear('Pérez'),
            telefonoContacto: TelefonoContacto.crear('+54 376 4112233'),
            fechaInicioLaboral: new FechaCivil('2026-01-15'),
        });

        empleado.sincronizarContactos([
            {
                id: new IdentificadorUuid(randomUUID()),
                nombre: 'María Gómez',
                vinculo: 'Cónyuge',
                telefono: '+54 376 4999888',
            },
        ]);

        empleado.sincronizarLicencias([
            {
                id: new IdentificadorUuid(randomUUID()),
                tipo: 'Licencia B',
                numero: '12345',
                emitidaEn: new FechaCivil('2024-01-01'),
                venceEn: new FechaCivil('2029-01-01'),
            },
        ]);

        const persistencia = MapeadorEmpleadoTypeOrm.aPersistencia(empleado);
        expect(persistencia.id).toBe(empleado.id.valor);
        expect(persistencia.empresaId).toBe(empleado.empresaId.valor);
        expect(persistencia.tipoDocumento).toBe('DNI');
        expect(persistencia.numeroDocumento).toBe('30123456');
        expect(persistencia.estado).toBe(EstadoEmpleado.ACTIVO);
        expect(persistencia.periodosLaborales).toHaveLength(1);
        expect(persistencia.contactosEmergencia).toHaveLength(1);
        expect(persistencia.licencias).toHaveLength(1);

        const reconstituido = MapeadorEmpleadoTypeOrm.aDominio(persistencia);
        expect(reconstituido.id.equals(empleado.id)).toBe(true);
        expect(reconstituido.empresaId.equals(empleado.empresaId)).toBe(true);
        expect(reconstituido.documento.numero).toBe('30123456');
        expect(reconstituido.nombre.valor).toBe('Juan');
        expect(reconstituido.periodosLaborales).toHaveLength(1);
        expect(reconstituido.contactosEmergencia).toHaveLength(1);
        expect(reconstituido.licencias).toHaveLength(1);
    });

    it('MapeadorNovedadesTypeOrm: round-trip RestriccionOperativa e Indisponibilidad', () => {
        const restriccion = RestriccionOperativa.crearNueva({
            id: new IdentificadorUuid(randomUUID()),
            empresaId: empresaUuid,
            empleadoId: empleadoUuid,
            tipo: 'Salud',
            inicio: new FechaCivil('2026-03-01'),
            fin: new FechaCivil('2026-03-15'),
            mensajeOperativo: MensajeOperativo.crear('Liviano'),
        });

        restriccion.anular(new IdentificadorUuid(randomUUID()), MotivoAnulacionNovedad.crear('Recuperado'));

        const restPersistida = MapeadorNovedadesTypeOrm.restriccionAPersistencia(restriccion);
        const restReconstituida = MapeadorNovedadesTypeOrm.restriccionADominio(restPersistida);

        expect(restReconstituida.id.equals(restriccion.id)).toBe(true);
        expect(restReconstituida.estaAnulada()).toBe(true);
        expect(restReconstituida.motivoAnulacion?.valor).toBe('Recuperado');

        const indisponibilidad = Indisponibilidad.crearNueva({
            id: new IdentificadorUuid(randomUUID()),
            empresaId: empresaUuid,
            empleadoId: empleadoUuid,
            tipo: TipoIndisponibilidad.VACACIONES,
            inicio: new FechaCivil('2026-07-01'),
            fin: new FechaCivil('2026-07-15'),
            mensajeOperativo: MensajeOperativo.crear('Vacaciones'),
        });

        const indispPersistida = MapeadorNovedadesTypeOrm.indisponibilidadAPersistencia(indisponibilidad);
        const indispReconstituida = MapeadorNovedadesTypeOrm.indisponibilidadADominio(indispPersistida);

        expect(indispReconstituida.id.equals(indisponibilidad.id)).toBe(true);
        expect(indispReconstituida.tipo).toBe(TipoIndisponibilidad.VACACIONES);
        expect(indispReconstituida.inicio.toString()).toBe('2026-07-01');
    });

    it('migración 1731460000000-CrearTablasPersonal debe definir métodos up y down', () => {
        const migracion = new CrearTablasPersonal1731460000000();
        expect(typeof migracion.up).toBe('function');
        expect(typeof migracion.down).toBe('function');
    });
});
