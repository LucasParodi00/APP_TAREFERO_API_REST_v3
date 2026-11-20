import { IdentificadorUuid, FechaCivil, FechaHoraUtc } from '../../../../comun/dominio';
import { EstadoCuadrilla } from '../../dominio/enumeraciones';
import { CodigoCuadrilla, NombreCuadrilla } from '../../dominio/objetos-valor';
import { Cuadrilla } from '../../dominio/agregados/cuadrilla';
import {
    ErrorTransicionCuadrillaInvalida,
    ErrorMembresiaSuperpuesta,
    ErrorLiderInvalido,
    ErrorMembresiaCuadrillaInvalida,
} from '../../dominio/errores';

describe('T02 — Dominio: Agregado Cuadrilla e Historias Hijas (PER-ENT-009..012, PER-BR-010..014)', () => {
    const empresaId = new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa365ba');
    const creadorId = new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa365bb');
    const capatazDosId = new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa365bc');
    const empleado1Id = new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa365c1');
    const empleado2Id = new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa365c2');
    const adminCuentaId = new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa365ad');

    const ahora = new FechaHoraUtc('2026-02-01T10:00:00.000Z');
    const hoy = new FechaCivil('2026-02-01');

    it('debe crear una Cuadrilla ACTIVA con su primera responsabilidad para el Capataz creador (PER-UC-004)', () => {
        const cuadrilla = Cuadrilla.crearNueva({
            id: new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa36501'),
            empresaId,
            codigo: CodigoCuadrilla.crear('A01'),
            nombre: NombreCuadrilla.crear('Cuadrilla Los Pinos'),
            creadorEmpleadoId: creadorId,
            ahora,
        });

        expect(cuadrilla.id.valor).toBe('018f2d5c-9c76-7889-b88d-71b34fa36501');
        expect(cuadrilla.empresaId.valor).toBe(empresaId.valor);
        expect(cuadrilla.codigo.valor).toBe('A01');
        expect(cuadrilla.nombre.valor).toBe('Cuadrilla Los Pinos');
        expect(cuadrilla.estado).toBe(EstadoCuadrilla.ACTIVA);
        expect(cuadrilla.creadorEmpleadoId.valor).toBe(creadorId.valor);
        expect(cuadrilla.version).toBe(1);

        // Responsabilidad inicial
        expect(cuadrilla.responsabilidades).toHaveLength(1);
        const respInicial = cuadrilla.responsableVigente();
        expect(respInicial).not.toBeNull();
        expect(respInicial?.capatazEmpleadoId.valor).toBe(creadorId.valor);
        expect(respInicial?.fin).toBeNull();
        expect(cuadrilla.esResponsableVigente(creadorId)).toBe(true);
        expect(cuadrilla.esResponsableVigente(capatazDosId)).toBe(false);
    });

    describe('Ciclo de vida de Cuadrilla (PER-BR-010)', () => {
        it('debe inactivar y reactivar una Cuadrilla conservando cambios', () => {
            const cuadrilla = Cuadrilla.crearNueva({
                id: new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa36501'),
                empresaId,
                codigo: CodigoCuadrilla.crear('A01'),
                nombre: NombreCuadrilla.crear('Cuadrilla A'),
                creadorEmpleadoId: creadorId,
                ahora,
            });

            cuadrilla.inactivar(new FechaHoraUtc('2026-03-01T10:00:00.000Z'));
            expect(cuadrilla.estado).toBe(EstadoCuadrilla.INACTIVA);
            expect(cuadrilla.version).toBe(2);

            expect(() => cuadrilla.inactivar(new FechaHoraUtc('2026-03-02T10:00:00.000Z'))).toThrow(
                ErrorTransicionCuadrillaInvalida,
            );

            cuadrilla.reactivar(new FechaHoraUtc('2026-03-03T10:00:00.000Z'));
            expect(cuadrilla.estado).toBe(EstadoCuadrilla.ACTIVA);
            expect(cuadrilla.version).toBe(3);

            expect(() => cuadrilla.reactivar(new FechaHoraUtc('2026-03-04T10:00:00.000Z'))).toThrow(
                ErrorTransicionCuadrillaInvalida,
            );
        });

        it('debe permitir cambiar el nombre de la Cuadrilla incrementando versión', () => {
            const cuadrilla = Cuadrilla.crearNueva({
                id: new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa36501'),
                empresaId,
                codigo: CodigoCuadrilla.crear('A01'),
                nombre: NombreCuadrilla.crear('Nombre Inicial'),
                creadorEmpleadoId: creadorId,
                ahora,
            });

            cuadrilla.cambiarNombre(NombreCuadrilla.crear('Nombre Nuevo'), new FechaHoraUtc('2026-02-05T10:00:00.000Z'));
            expect(cuadrilla.nombre.valor).toBe('Nombre Nuevo');
            expect(cuadrilla.version).toBe(2);
        });
    });

    describe('Responsabilidad y Reasignación (PER-BR-011, PER-UC-006)', () => {
        it('debe reasignar responsable cerrando el período anterior y abriendo uno nuevo con trazabilidad', () => {
            const cuadrilla = Cuadrilla.crearNueva({
                id: new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa36501'),
                empresaId,
                codigo: CodigoCuadrilla.crear('A01'),
                nombre: NombreCuadrilla.crear('Cuadrilla B'),
                creadorEmpleadoId: creadorId,
                ahora,
            });

            const fechaReasignacion = new FechaHoraUtc('2026-04-01T08:00:00.000Z');
            cuadrilla.reasignarResponsable(capatazDosId, adminCuentaId, fechaReasignacion);

            expect(cuadrilla.responsabilidades).toHaveLength(2);
            expect(cuadrilla.responsabilidades[0].fin?.valor).toBe(fechaReasignacion.valor);
            expect(cuadrilla.responsabilidades[1].capatazEmpleadoId.valor).toBe(capatazDosId.valor);
            expect(cuadrilla.responsabilidades[1].fin).toBeNull();
            expect(cuadrilla.responsabilidades[1].asignadaPorCuentaId.valor).toBe(adminCuentaId.valor);

            expect(cuadrilla.esResponsableVigente(creadorId)).toBe(false);
            expect(cuadrilla.esResponsableVigente(capatazDosId)).toBe(true);
            expect(cuadrilla.creadorEmpleadoId.valor).toBe(creadorId.valor); // Creador inmutable
        });
    });

    describe('Membresías e Integrantes (PER-BR-010, PER-BR-013, PER-BR-014)', () => {
        let cuadrilla: Cuadrilla;

        beforeEach(() => {
            cuadrilla = Cuadrilla.crearNueva({
                id: new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa36501'),
                empresaId,
                codigo: CodigoCuadrilla.crear('A01'),
                nombre: NombreCuadrilla.crear('Cuadrilla C'),
                creadorEmpleadoId: creadorId,
                ahora,
            });
        });

        it('debe incorporar integrantes si la cuadrilla está ACTIVA', () => {
            cuadrilla.incorporarIntegrante(empleado1Id, hoy);
            expect(cuadrilla.membresias).toHaveLength(1);
            expect(cuadrilla.esIntegranteVigente(empleado1Id)).toBe(true);
            expect(cuadrilla.esIntegranteVigente(empleado2Id)).toBe(false);
        });

        it('debe rechazar incorporar integrante si la cuadrilla está INACTIVA (PER-BR-010)', () => {
            cuadrilla.inactivar(new FechaHoraUtc('2026-02-02T10:00:00.000Z'));
            expect(() => cuadrilla.incorporarIntegrante(empleado1Id, hoy)).toThrow(ErrorTransicionCuadrillaInvalida);
        });

        it('debe rechazar incorporar a un empleado que ya es integrante vigente (PER-BR-014)', () => {
            cuadrilla.incorporarIntegrante(empleado1Id, hoy);
            expect(() => cuadrilla.incorporarIntegrante(empleado1Id, new FechaCivil('2026-02-10'))).toThrow(
                ErrorMembresiaSuperpuesta,
            );
        });

        it('debe retirar un integrante vigente cerrando su período', () => {
            cuadrilla.incorporarIntegrante(empleado1Id, hoy);
            const fin = new FechaCivil('2026-03-01');
            cuadrilla.retirarIntegrante(empleado1Id, fin);

            expect(cuadrilla.esIntegranteVigente(empleado1Id)).toBe(false);
            expect(cuadrilla.membresias[0].fin?.valor).toBe('2026-03-01');
        });

        it('debe permitir reincorporación abriendo un nuevo período histórico (PER-BR-014 flujo A1)', () => {
            cuadrilla.incorporarIntegrante(empleado1Id, hoy);
            cuadrilla.retirarIntegrante(empleado1Id, new FechaCivil('2026-02-15'));

            // Reincorporación posterior
            cuadrilla.incorporarIntegrante(empleado1Id, new FechaCivil('2026-03-01'));
            expect(cuadrilla.membresias).toHaveLength(2);
            expect(cuadrilla.esIntegranteVigente(empleado1Id)).toBe(true);
        });

        it('debe rechazar fecha de fin anterior a la de inicio al retirar integrante', () => {
            cuadrilla.incorporarIntegrante(empleado1Id, new FechaCivil('2026-02-10'));
            expect(() => cuadrilla.retirarIntegrante(empleado1Id, new FechaCivil('2026-02-01'))).toThrow(
                ErrorMembresiaCuadrillaInvalida,
            );
        });
    });

    describe('Liderazgo de Cuadrilla (PER-BR-014)', () => {
        let cuadrilla: Cuadrilla;

        beforeEach(() => {
            cuadrilla = Cuadrilla.crearNueva({
                id: new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa36501'),
                empresaId,
                codigo: CodigoCuadrilla.crear('A01'),
                nombre: NombreCuadrilla.crear('Cuadrilla D'),
                creadorEmpleadoId: creadorId,
                ahora,
            });
            cuadrilla.incorporarIntegrante(empleado1Id, hoy);
            cuadrilla.incorporarIntegrante(empleado2Id, hoy);
        });

        it('debe designar líder a un integrante vigente', () => {
            cuadrilla.designarLider(empleado1Id, hoy);
            expect(cuadrilla.liderazgos).toHaveLength(1);
            const lider = cuadrilla.liderVigente();
            expect(lider?.empleadoId.valor).toBe(empleado1Id.valor);
            expect(lider?.fin).toBeNull();
        });

        it('debe rechazar designar líder a un empleado que no es integrante vigente (PER-BR-014)', () => {
            const noIntegrante = new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa365ff');
            expect(() => cuadrilla.designarLider(noIntegrante, hoy)).toThrow(ErrorLiderInvalido);
        });

        it('debe cerrar el liderazgo anterior al designar un nuevo líder', () => {
            cuadrilla.designarLider(empleado1Id, hoy);

            const nuevoInicio = new FechaCivil('2026-02-15');
            cuadrilla.designarLider(empleado2Id, nuevoInicio);

            expect(cuadrilla.liderazgos).toHaveLength(2);
            expect(cuadrilla.liderazgos[0].fin?.valor).toBe('2026-02-15');
            expect(cuadrilla.liderVigente()?.empleadoId.valor).toBe(empleado2Id.valor);
        });

        it('debe dejar el liderazgo vacante si el líder es retirado de la cuadrilla (PER-BR-014)', () => {
            cuadrilla.designarLider(empleado1Id, hoy);
            expect(cuadrilla.liderVigente()).not.toBeNull();

            // Retirar al líder de los integrantes
            const fechaSalida = new FechaCivil('2026-03-01');
            cuadrilla.retirarIntegrante(empleado1Id, fechaSalida);

            expect(cuadrilla.esIntegranteVigente(empleado1Id)).toBe(false);
            expect(cuadrilla.liderVigente()).toBeNull();
            expect(cuadrilla.liderazgos[0].fin?.valor).toBe('2026-03-01');
        });

        it('debe permitir retirar explícitamente al líder dejando vacante el liderazgo', () => {
            cuadrilla.designarLider(empleado1Id, hoy);
            cuadrilla.retirarLider(new FechaCivil('2026-02-20'));

            expect(cuadrilla.liderVigente()).toBeNull();
            expect(cuadrilla.esIntegranteVigente(empleado1Id)).toBe(true);
        });
    });
});
