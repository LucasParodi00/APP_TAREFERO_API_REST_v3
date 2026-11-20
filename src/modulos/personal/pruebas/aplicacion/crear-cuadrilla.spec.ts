/* eslint-disable @typescript-eslint/unbound-method */
import { randomUUID } from 'crypto';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { RepositorioCuadrillas } from '../../dominio/repositorios/repositorio-cuadrillas';
import { CrearCuadrillaCasoDeUso } from '../../aplicacion/comandos/crear-cuadrilla.caso-de-uso';
import { ErrorAccesoDenegado, ErrorCodigosCuadrillaAgotados, ErrorDatoPersonalInvalido } from '../../dominio/errores';

describe('T04 — Aplicación: CrearCuadrillaCasoDeUso (PER-UC-004)', () => {
    const empresaId = '018f2d5c-9c76-7889-b88d-71b34fa365ba';
    const capatazId = '018f2d5c-9c76-7889-b88d-71b34fa365bb';

    const contextoCapataz: ContextoSolicitud = {
        solicitudId: 'sol-1',
        actorId: 'usr-1',
        empleadoId: capatazId,
        roles: ['CAPATAZ'],
        permisos: ['PER-UC-004'],
        empresaId,
    };

    let repoCuadrillas: jest.Mocked<RepositorioCuadrillas>;
    let generadorId: { generar: jest.Mock };
    let reloj: { ahora: jest.Mock };
    let casoDeUso: CrearCuadrillaCasoDeUso;

    beforeEach(() => {
        repoCuadrillas = {
            guardar: jest.fn().mockResolvedValue(undefined),
            buscarPorId: jest.fn().mockResolvedValue(null),
            buscarPorCodigo: jest.fn().mockResolvedValue(null),
            obtenerUltimoOrdinal: jest.fn().mockResolvedValue(0),
        };

        generadorId = {
            generar: jest.fn().mockReturnValue(randomUUID()),
        };

        reloj = {
            ahora: jest.fn().mockReturnValue(new Date('2026-02-01T10:00:00.000Z')),
        };

        casoDeUso = new CrearCuadrillaCasoDeUso(repoCuadrillas, generadorId, reloj);
    });

    it('@PER-UC-004 @AC-01: debe crear una Cuadrilla ACTIVA con código correlativo A01 y Capataz como responsable inicial', async () => {
        repoCuadrillas.obtenerUltimoOrdinal.mockResolvedValue(0);

        const res = await casoDeUso.ejecutar({ nombre: 'Los Pinos' }, contextoCapataz);

        expect(res.id).toBeDefined();
        expect(res.codigo).toBe('A01');
        expect(res.nombre).toBe('Los Pinos');
        expect(res.estado).toBe('ACTIVA');
        expect(res.creadorEmpleadoId).toBe(capatazId);
        expect(res.capatazResponsableId).toBe(capatazId);
        expect(res.version).toBe(1);

        expect(repoCuadrillas.guardar).toHaveBeenCalledTimes(1);
        const cuadrillaGuardada = repoCuadrillas.guardar.mock.calls[0][0];
        expect(cuadrillaGuardada.codigo.valor).toBe('A01');
        expect(cuadrillaGuardada.esResponsableVigente(new IdentificadorUuid(capatazId))).toBe(true);
    });

    it('@PER-UC-004 @AC-02: debe repetir nombre asignando el siguiente código secuencial', async () => {
        repoCuadrillas.obtenerUltimoOrdinal.mockResolvedValue(1); // Ya existe A01

        const res = await casoDeUso.ejecutar({ nombre: 'Los Pinos' }, contextoCapataz);

        expect(res.codigo).toBe('A02');
        expect(res.nombre).toBe('Los Pinos');
    });

    it('@PER-UC-004 @AC-03: debe denegar creación si el actor no posee el permiso PER-UC-004', async () => {
        const contextoSinPermiso: ContextoSolicitud = {
            solicitudId: 'sol-2',
            actorId: 'usr-2',
            empleadoId: 'emp-2',
            roles: ['EMPLEADO'],
            permisos: [],
            empresaId,
        };

        await expect(casoDeUso.ejecutar({ nombre: 'Cuadrilla X' }, contextoSinPermiso)).rejects.toThrow(ErrorAccesoDenegado);
    });

    it('debe rechazar con ErrorCodigosCuadrillaAgotados cuando se alcanza el límite 2574 (Z99)', async () => {
        repoCuadrillas.obtenerUltimoOrdinal.mockResolvedValue(2574);

        await expect(casoDeUso.ejecutar({ nombre: 'Cuadrilla Agotada' }, contextoCapataz)).rejects.toThrow(
            ErrorCodigosCuadrillaAgotados,
        );
    });

    it('debe rechazar nombre inválido o vacío', async () => {
        await expect(casoDeUso.ejecutar({ nombre: '' }, contextoCapataz)).rejects.toThrow(ErrorDatoPersonalInvalido);
    });
});
