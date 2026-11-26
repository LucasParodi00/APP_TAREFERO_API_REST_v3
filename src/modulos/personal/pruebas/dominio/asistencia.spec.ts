import { FechaCivil, FechaHoraUtc, IdentificadorUuid } from '../../../../comun/dominio';
import { EstadoAsistencia, ModalidadRemuneracion, ResultadoAsistencia } from '../../dominio/enumeraciones';
import { IntervaloHorario, MotivoCorreccionAsistencia } from '../../dominio/objetos-valor';
import { Asistencia } from '../../dominio/agregados/asistencia';
import { IntervaloAsistencia } from '../../dominio/entidades/intervalo-asistencia';
import {
    ErrorAsistenciaYaConfirmada,
    ErrorIntervalosObligatoriosPorHora,
    ErrorIntervalosSuperpuestos,
    ErrorMotivoCorreccionRequerido,
} from '../../dominio/errores';

describe('T02 — Dominio: Agregado Asistencia, IntervaloAsistencia y VersionAsistencia', () => {
    const empresaId = new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa36501');
    const empleadoId = new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa36502');
    const fecha = new FechaCivil('2025-05-10');
    const cuentaId = '018f2d5c-9c76-7889-b88d-71b34fa36503';
    const ahoraUtc = new FechaHoraUtc('2025-05-10T18:00:00Z');

    it('debe crear una Asistencia en estado BORRADOR con resultado inicial', () => {
        const id = new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa36504');
        const asistencia = Asistencia.crearBorrador({
            id,
            empresaId,
            empleadoId,
            fecha,
            resultado: ResultadoAsistencia.PRESENTE,
        });

        expect(asistencia.id.equals(id)).toBe(true);
        expect(asistencia.empresaId.equals(empresaId)).toBe(true);
        expect(asistencia.empleadoId.equals(empleadoId)).toBe(true);
        expect(asistencia.fecha.equals(fecha)).toBe(true);
        expect(asistencia.estado).toBe(EstadoAsistencia.BORRADOR);
        expect(asistencia.resultado).toBe(ResultadoAsistencia.PRESENTE);
        expect(asistencia.intervalos).toHaveLength(0);
        expect(asistencia.versiones).toHaveLength(0);
    });

    it('debe permitir agregar intervalos válidos sin superposición en estado BORRADOR', () => {
        const id = new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa36504');
        const asistencia = Asistencia.crearBorrador({
            id,
            empresaId,
            empleadoId,
            fecha,
            resultado: ResultadoAsistencia.PRESENTE,
        });

        const int1 = IntervaloAsistencia.crear(IntervaloHorario.crear('08:00', '12:00'));
        const int2 = IntervaloAsistencia.crear(IntervaloHorario.crear('13:00', '17:00'));

        asistencia.agregarIntervalo(int1);
        asistencia.agregarIntervalo(int2);

        expect(asistencia.intervalos).toHaveLength(2);
        expect(asistencia.horasTotales()).toBe(8);
    });

    it('debe rechazar agregar intervalo si se superpone con otro existente (PER-BR-018)', () => {
        const id = new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa36504');
        const asistencia = Asistencia.crearBorrador({
            id,
            empresaId,
            empleadoId,
            fecha,
            resultado: ResultadoAsistencia.PRESENTE,
        });

        asistencia.agregarIntervalo(IntervaloAsistencia.crear(IntervaloHorario.crear('08:00', '12:00')));

        expect(() => {
            asistencia.agregarIntervalo(IntervaloAsistencia.crear(IntervaloHorario.crear('11:30', '15:00')));
        }).toThrow(ErrorIntervalosSuperpuestos);
    });

    it('debe confirmar asistencia generando la versión 1 inmutable', () => {
        const id = new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa36504');
        const asistencia = Asistencia.crearBorrador({
            id,
            empresaId,
            empleadoId,
            fecha,
            resultado: ResultadoAsistencia.PRESENTE,
        });

        asistencia.agregarIntervalo(IntervaloAsistencia.crear(IntervaloHorario.crear('08:00', '16:00')));
        asistencia.confirmar(cuentaId, ahoraUtc, ModalidadRemuneracion.JORNAL);

        expect(asistencia.estado).toBe(EstadoAsistencia.CONFIRMADA);
        expect(asistencia.versiones).toHaveLength(1);

        const v1 = asistencia.versiones[0];
        expect(v1.numeroVersion).toBe(1);
        expect(v1.resultado).toBe(ResultadoAsistencia.PRESENTE);
        expect(v1.intervalos).toHaveLength(1);
        expect(v1.motivoCorreccion).toBeNull();
        expect(v1.modificadoPorCuentaId).toBe(cuentaId);
    });

    it('debe exigir intervalos en la confirmación si la modalidad es POR_HORA (PER-BR-019)', () => {
        const id = new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa36504');
        const asistencia = Asistencia.crearBorrador({
            id,
            empresaId,
            empleadoId,
            fecha,
            resultado: ResultadoAsistencia.PRESENTE,
        });

        expect(() => {
            asistencia.confirmar(cuentaId, ahoraUtc, ModalidadRemuneracion.POR_HORA);
        }).toThrow(ErrorIntervalosObligatoriosPorHora);
    });

    it('debe rechazar modificar o agregar intervalos directamente si ya está CONFIRMADA', () => {
        const id = new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa36504');
        const asistencia = Asistencia.crearBorrador({
            id,
            empresaId,
            empleadoId,
            fecha,
            resultado: ResultadoAsistencia.PRESENTE,
        });
        asistencia.confirmar(cuentaId, ahoraUtc, ModalidadRemuneracion.MENSUAL);

        expect(() => {
            asistencia.agregarIntervalo(IntervaloAsistencia.crear(IntervaloHorario.crear('08:00', '12:00')));
        }).toThrow(ErrorAsistenciaYaConfirmada);
    });

    it('debe permitir corregir asistencia confirmada generando versión 2 con motivo (PER-BR-020)', () => {
        const id = new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa36504');
        const asistencia = Asistencia.crearBorrador({
            id,
            empresaId,
            empleadoId,
            fecha,
            resultado: ResultadoAsistencia.PRESENTE,
        });
        asistencia.agregarIntervalo(IntervaloAsistencia.crear(IntervaloHorario.crear('08:00', '12:00')));
        asistencia.confirmar(cuentaId, ahoraUtc, ModalidadRemuneracion.POR_HORA);

        const motivo = MotivoCorreccionAsistencia.crear('Se omitió el turno tarde en la carga de la cuadrilla');
        const nuevosIntervalos = [
            IntervaloAsistencia.crear(IntervaloHorario.crear('08:00', '12:00')),
            IntervaloAsistencia.crear(IntervaloHorario.crear('13:00', '17:00')),
        ];

        asistencia.corregir({
            nuevoResultado: ResultadoAsistencia.PRESENTE,
            nuevosIntervalos,
            motivo,
            modificadoPorCuentaId: cuentaId,
            fechaHoraUtc: new FechaHoraUtc('2025-05-11T09:00:00Z'),
            modalidadRemuneracion: ModalidadRemuneracion.POR_HORA,
        });

        expect(asistencia.versiones).toHaveLength(2);
        expect(asistencia.intervalos).toHaveLength(2);
        expect(asistencia.horasTotales()).toBe(8);

        const v2 = asistencia.versiones[1];
        expect(v2.numeroVersion).toBe(2);
        expect(v2.motivoCorreccion?.valor).toBe('Se omitió el turno tarde en la carga de la cuadrilla');
        expect(v2.intervalos).toHaveLength(2);
    });

    it('debe rechazar corrección si no se provee motivo (PER-BR-020)', () => {
        const id = new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa36504');
        const asistencia = Asistencia.crearBorrador({
            id,
            empresaId,
            empleadoId,
            fecha,
            resultado: ResultadoAsistencia.PRESENTE,
        });
        asistencia.confirmar(cuentaId, ahoraUtc, ModalidadRemuneracion.JORNAL);

        expect(() => {
            asistencia.corregir({
                nuevoResultado: ResultadoAsistencia.AUSENCIA_JUSTIFICADA,
                nuevosIntervalos: [],
                motivo: null as unknown as MotivoCorreccionAsistencia,
                modificadoPorCuentaId: cuentaId,
                fechaHoraUtc: ahoraUtc,
                modalidadRemuneracion: ModalidadRemuneracion.JORNAL,
            });
        }).toThrow(ErrorMotivoCorreccionRequerido);
    });
});
