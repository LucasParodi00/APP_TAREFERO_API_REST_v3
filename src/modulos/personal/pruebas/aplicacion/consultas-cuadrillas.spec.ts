/* eslint-disable @typescript-eslint/unbound-method */
import { ContextoSolicitud, CriteriosPaginacion, ResultadoPaginado } from '../../../../comun/aplicacion';
import { ConsultaCuadrillas } from '../../aplicacion/puertos/consulta-cuadrillas.puerto';
import {
    CuadrillaResumenLectura,
    CuadrillaDetalleLectura,
    ComposicionCuadrillaLectura,
} from '../../aplicacion/modelos-lectura/cuadrilla-lectura';
import { ListarCuadrillasCasoDeUso } from '../../aplicacion/consultas/listar-cuadrillas.caso-de-uso';
import { ConsultarCuadrillaCasoDeUso } from '../../aplicacion/consultas/consultar-cuadrilla.caso-de-uso';
import { ConsultarComposicionCuadrillaCasoDeUso } from '../../aplicacion/consultas/consultar-composicion-cuadrilla.caso-de-uso';
import { ErrorAccesoDenegado, ErrorCapatazNoResponsable, ErrorCuadrillaNoEncontrada } from '../../dominio/errores';

describe('T09 — Aplicación: Consultas de Cuadrillas (PER-UC-007, PER-BR-011, PER-BR-021)', () => {
    const empresaId = '018f2d5c-9c76-7889-b88d-71b34fa365ba';
    const capataz1Id = '018f2d5c-9c76-7889-b88d-71b34fa365bb';
    const capataz2Id = '018f2d5c-9c76-7889-b88d-71b34fa365bc';
    const cuadrilla1Id = '018f2d5c-9c76-7889-b88d-71b34fa36501';

    let consultaCuadrillas: jest.Mocked<ConsultaCuadrillas>;
    let listarCuadrillas: ListarCuadrillasCasoDeUso;
    let consultarCuadrilla: ConsultarCuadrillaCasoDeUso;
    let consultarComposicion: ConsultarComposicionCuadrillaCasoDeUso;

    const contextoAdmin: ContextoSolicitud = {
        solicitudId: 'sol-admin',
        actorId: 'admin-1',
        empresaId,
        roles: ['ADMIN'],
        permisos: ['PER-UC-007'],
    };

    const contextoCapataz1: ContextoSolicitud = {
        solicitudId: 'sol-capataz1',
        actorId: capataz1Id,
        empleadoId: capataz1Id,
        empresaId,
        roles: ['CAPATAZ'],
        permisos: ['PER-UC-007'],
    };

    const contextoCapataz2: ContextoSolicitud = {
        solicitudId: 'sol-capataz2',
        actorId: capataz2Id,
        empleadoId: capataz2Id,
        empresaId,
        roles: ['CAPATAZ'],
        permisos: ['PER-UC-007'],
    };

    const mockResumen: CuadrillaResumenLectura = {
        id: cuadrilla1Id,
        empresaId,
        codigo: 'A01',
        nombre: 'Cuadrilla Los Pinos',
        estado: 'ACTIVA',
        creadorEmpleadoId: capataz1Id,
        capatazResponsableId: capataz1Id,
        liderActualId: 'emp-lider',
        cantidadIntegrantesActivos: 5,
        version: 1,
        creadoEn: '2025-01-01T08:00:00Z',
        actualizadoEn: '2025-01-01T08:00:00Z',
    };

    const mockDetalle: CuadrillaDetalleLectura = {
        ...mockResumen,
        integrantes: [],
        responsabilidades: [],
    };

    const mockComposicion: ComposicionCuadrillaLectura = {
        cuadrillaId: cuadrilla1Id,
        codigo: 'A01',
        nombre: 'Cuadrilla Los Pinos',
        capatazResponsableId: capataz1Id,
        liderActualId: 'emp-lider',
        integrantes: [
            {
                id: 'mem-1',
                empleadoId: 'emp-1',
                nombre: 'Juan',
                apellido: 'Pérez',
                documento: '30123456',
                telefono: '+54 376 4112233',
                inicio: '2025-01-01',
                esLider: false,
                activo: true,
            },
        ],
    };

    beforeEach(() => {
        consultaCuadrillas = {
            listar: jest.fn().mockResolvedValue(
                new ResultadoPaginado([mockResumen], {
                    limite: 10,
                    desplazamiento: 0,
                    total: 1,
                }),
            ),
            buscarDetallePorId: jest.fn().mockImplementation((_empresa, id) => {
                if (id === cuadrilla1Id) return Promise.resolve(mockDetalle);
                return Promise.resolve(null);
            }),
            obtenerComposicion: jest.fn().mockImplementation((_empresa, id) => {
                if (id === cuadrilla1Id) return Promise.resolve(mockComposicion);
                return Promise.resolve(null);
            }),
            listarHistoriaResponsables: jest.fn().mockResolvedValue([]),
        };

        listarCuadrillas = new ListarCuadrillasCasoDeUso(consultaCuadrillas);
        consultarCuadrilla = new ConsultarCuadrillaCasoDeUso(consultaCuadrillas);
        consultarComposicion = new ConsultarComposicionCuadrillaCasoDeUso(consultaCuadrillas);
    });

    describe('Listar cuadrillas (PER-UC-007, PER-BR-011)', () => {
        it('debe listar todas las cuadrillas cuando consulta un ADMIN', async () => {
            const res = await listarCuadrillas.ejecutar({}, contextoAdmin);
            expect(res.datos).toHaveLength(1);
            expect(consultaCuadrillas.listar).toHaveBeenCalledWith(
                empresaId,
                expect.any(CriteriosPaginacion),
                expect.objectContaining({ capatazId: undefined }),
            );
        });

        it('debe filtrar automáticamente por capatazId cuando consulta un CAPATAZ (PER-BR-011)', async () => {
            await listarCuadrillas.ejecutar({}, contextoCapataz1);
            expect(consultaCuadrillas.listar).toHaveBeenCalledWith(
                empresaId,
                expect.any(CriteriosPaginacion),
                expect.objectContaining({ capatazId: capataz1Id }),
            );
        });

        it('debe rechazar si no tiene PER-UC-007 ni es ADMIN', async () => {
            await expect(listarCuadrillas.ejecutar({}, { ...contextoCapataz1, permisos: [] })).rejects.toThrow(
                ErrorAccesoDenegado,
            );
        });
    });

    describe('Consultar detalle de cuadrilla (PER-UC-007, PER-BR-011)', () => {
        it('debe permitir a ADMIN consultar cualquier cuadrilla', async () => {
            const detalle = await consultarCuadrilla.ejecutar(cuadrilla1Id, contextoAdmin);
            expect(detalle.id).toBe(cuadrilla1Id);
        });

        it('debe permitir al Capataz responsable consultar su propia cuadrilla', async () => {
            const detalle = await consultarCuadrilla.ejecutar(cuadrilla1Id, contextoCapataz1);
            expect(detalle.id).toBe(cuadrilla1Id);
        });

        it('debe rechazar si otro Capataz intenta consultar la cuadrilla (PER-BR-011)', async () => {
            await expect(consultarCuadrilla.ejecutar(cuadrilla1Id, contextoCapataz2)).rejects.toThrow(ErrorCapatazNoResponsable);
        });

        it('debe rechazar si la cuadrilla no existe', async () => {
            await expect(consultarCuadrilla.ejecutar('inexistente', contextoAdmin)).rejects.toThrow(ErrorCuadrillaNoEncontrada);
        });
    });

    describe('Consultar composición actual (PER-BR-021)', () => {
        it('debe incluir el teléfono para rol ADMIN (PER-BR-021)', async () => {
            const comp = await consultarComposicion.ejecutar(cuadrilla1Id, contextoAdmin);
            expect(comp.integrantes[0].telefono).toBe('+54 376 4112233');
        });

        it('debe anonimizar/omitir el teléfono para un Capataz (PER-BR-021)', async () => {
            const comp = await consultarComposicion.ejecutar(cuadrilla1Id, contextoCapataz1);
            expect(comp.integrantes[0].telefono).toBeUndefined();
        });

        it('debe rechazar si otro Capataz intenta ver la composición (PER-BR-011)', async () => {
            await expect(consultarComposicion.ejecutar(cuadrilla1Id, contextoCapataz2)).rejects.toThrow(
                ErrorCapatazNoResponsable,
            );
        });
    });
});
