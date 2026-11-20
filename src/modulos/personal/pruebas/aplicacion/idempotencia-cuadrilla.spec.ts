/* eslint-disable @typescript-eslint/unbound-method */
import {
    ContextoSolicitud,
    EjecutorIdempotente,
    GeneradorIdentificadores,
    ParametrosEjecucionIdempotente,
    Reloj,
    RespuestaEjecucionIdempotente,
} from '../../../../comun/aplicacion';
import { RepositorioCuadrillas } from '../../dominio/repositorios/repositorio-cuadrillas';
import { CrearCuadrillaCasoDeUso } from '../../aplicacion/comandos/crear-cuadrilla.caso-de-uso';
import { CuadrillaResumenLectura } from '../../aplicacion/modelos-lectura/cuadrilla-lectura';

describe('T10 — Idempotencia en creación de cuadrillas (PER-UC-004)', () => {
    const empresaId = '018f2d5c-9c76-7889-b88d-71b34fa365ba';
    const capatazId = '018f2d5c-9c76-7889-b88d-71b34fa365bb';

    const contexto: ContextoSolicitud = {
        solicitudId: 'sol-1',
        actorId: capatazId,
        empleadoId: capatazId,
        empresaId,
        roles: ['CAPATAZ'],
        permisos: ['PER-UC-004'],
    };

    let repoCuadrillas: jest.Mocked<RepositorioCuadrillas>;
    let generadorId: jest.Mocked<GeneradorIdentificadores>;
    let reloj: jest.Mocked<Reloj>;

    beforeEach(() => {
        repoCuadrillas = {
            guardar: jest.fn().mockResolvedValue(undefined),
            buscarPorId: jest.fn().mockResolvedValue(null),
            buscarPorCodigo: jest.fn().mockResolvedValue(null),
            obtenerUltimoOrdinal: jest.fn().mockResolvedValue(0),
        };

        generadorId = {
            generar: jest.fn().mockReturnValue('018f2d5c-9c76-7889-b88d-71b34fa36501'),
        };

        reloj = {
            ahora: jest.fn().mockReturnValue(new Date('2025-01-01T08:00:00Z')),
        };
    });

    it('debe delegar en EjecutorIdempotente cuando se proporciona claveIdempotencia', async () => {
        const ejecutorIdempotente: jest.Mocked<EjecutorIdempotente> = {
            ejecutar: jest.fn().mockImplementation(async <T>(params: ParametrosEjecucionIdempotente<T>) => {
                const datos = await params.operacion();
                return {
                    datos,
                    fueRepetido: false,
                } as RespuestaEjecucionIdempotente<T>;
            }),
        };

        const casoDeUso = new CrearCuadrillaCasoDeUso(repoCuadrillas, generadorId, reloj, ejecutorIdempotente);

        const res = await casoDeUso.ejecutar(
            {
                nombre: 'Cuadrilla Los Pinos',
                claveIdempotencia: 'clave-123',
            },
            contexto,
        );

        expect(ejecutorIdempotente.ejecutar).toHaveBeenCalled();
        expect(res.codigo).toBe('A01');
        expect(repoCuadrillas.guardar).toHaveBeenCalled();
    });

    it('debe devolver respuesta en replay sin reinsertar si el ejecutor indica fueRepetido', async () => {
        const resultadoCached: CuadrillaResumenLectura = {
            id: '018f2d5c-9c76-7889-b88d-71b34fa36501',
            empresaId,
            codigo: 'A01',
            nombre: 'Cuadrilla Los Pinos',
            estado: 'ACTIVA',
            creadorEmpleadoId: capatazId,
            capatazResponsableId: capatazId,
            cantidadIntegrantesActivos: 0,
            version: 1,
            creadoEn: '2025-01-01T08:00:00.000Z',
            actualizadoEn: '2025-01-01T08:00:00.000Z',
        };

        const ejecutorIdempotente: jest.Mocked<EjecutorIdempotente> = {
            ejecutar: jest.fn().mockResolvedValue({
                datos: resultadoCached,
                fueRepetido: true,
            }),
        };

        const casoDeUso = new CrearCuadrillaCasoDeUso(repoCuadrillas, generadorId, reloj, ejecutorIdempotente);

        const res = await casoDeUso.ejecutar(
            {
                nombre: 'Cuadrilla Los Pinos',
                claveIdempotencia: 'clave-123',
            },
            contexto,
        );

        expect(res.id).toBe(resultadoCached.id);
        // No debe haber guardado de nuevo en el repo
        expect(repoCuadrillas.guardar).not.toHaveBeenCalled();
    });
});
