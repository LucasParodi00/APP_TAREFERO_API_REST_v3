import type { Response } from 'express';
import { ControladorLotes } from '../../presentacion/controladores/controlador-lotes';
import type { RegistrarLoteCasoDeUso } from '../../aplicacion/comandos/registrar-lote.caso-de-uso';
import type { DelimitarLoteCasoDeUso } from '../../aplicacion/comandos/delimitar-lote.caso-de-uso';
import type { ModificarLoteCasoDeUso } from '../../aplicacion/comandos/modificar-lote.caso-de-uso';
import type { InactivarLoteCasoDeUso } from '../../aplicacion/comandos/inactivar-lote.caso-de-uso';
import type { ReactivarLoteCasoDeUso } from '../../aplicacion/comandos/reactivar-lote.caso-de-uso';
import type { ConsultarLoteCasoDeUso } from '../../aplicacion/consultas/consultar-lote.caso-de-uso';
import type { ListarLotesCasoDeUso } from '../../aplicacion/consultas/listar-lotes.caso-de-uso';
import type { ConsultarVersionesGeometricasCasoDeUso } from '../../aplicacion/consultas/consultar-versiones-geometricas.caso-de-uso';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { EstadoLote, CondicionGeometricaLote } from '../../dominio/enumeraciones';
import { ListarLotesDto } from '../../presentacion/dtos/listar-lotes.dto';

describe('T13 - ControladorLotes (Presentación HTTP)', () => {
    let controlador: ControladorLotes;
    let registrarMock: { ejecutar: jest.Mock };
    let delimitarMock: { ejecutar: jest.Mock };
    let modificarMock: { ejecutar: jest.Mock };
    let inactivarMock: { ejecutar: jest.Mock };
    let reactivarMock: { ejecutar: jest.Mock };
    let consultarMock: { ejecutar: jest.Mock };
    let listarMock: { ejecutar: jest.Mock };
    let consultarVersionesMock: { ejecutar: jest.Mock };
    let resMock: { setHeader: jest.Mock };

    const contexto: ContextoSolicitud = {
        solicitudId: 'sol-001',
        actorId: 'usr-admin',
        empresaId: 'emp-001',
        roles: ['ADMINISTRADOR'],
        permisos: ['territorio:lotes:crear'],
    };

    beforeEach(() => {
        registrarMock = { ejecutar: jest.fn() };
        delimitarMock = { ejecutar: jest.fn() };
        modificarMock = { ejecutar: jest.fn() };
        inactivarMock = { ejecutar: jest.fn() };
        reactivarMock = { ejecutar: jest.fn() };
        consultarMock = { ejecutar: jest.fn() };
        listarMock = { ejecutar: jest.fn() };
        consultarVersionesMock = { ejecutar: jest.fn() };

        resMock = {
            setHeader: jest.fn(),
        };

        controlador = new ControladorLotes(
            registrarMock as unknown as RegistrarLoteCasoDeUso,
            delimitarMock as unknown as DelimitarLoteCasoDeUso,
            modificarMock as unknown as ModificarLoteCasoDeUso,
            inactivarMock as unknown as InactivarLoteCasoDeUso,
            reactivarMock as unknown as ReactivarLoteCasoDeUso,
            consultarMock as unknown as ConsultarLoteCasoDeUso,
            listarMock as unknown as ListarLotesCasoDeUso,
            consultarVersionesMock as unknown as ConsultarVersionesGeometricasCasoDeUso,
        );
    });

    it('POST /chacras/:id/lotes debe registrar un lote y fijar ETag', async () => {
        registrarMock.ejecutar.mockResolvedValueOnce({
            id: 'lot-001',
            empresaId: 'emp-001',
            chacraId: 'cha-001',
            codigo: 'L-01',
            nombre: 'Lote 1',
            estado: EstadoLote.ACTIVO,
            condicionGeometrica: CondicionGeometricaLote.SIN_DELIMITAR,
            superficieOficialHectareas: null,
            version: 1,
        });

        const dto = { codigo: 'L-01', nombre: 'Lote 1' };
        const resultado = await controlador.registrar('cha-001', dto, contexto, resMock as unknown as Response);

        expect(resultado.id).toBe('lot-001');
        expect(resMock.setHeader).toHaveBeenCalledWith('ETag', 'W/"1"');
        expect(registrarMock.ejecutar).toHaveBeenCalledWith(
            expect.objectContaining({
                chacraId: 'cha-001',
                codigo: 'L-01',
                nombre: 'Lote 1',
            }),
        );
    });

    it('GET /lotes/:id debe consultar un lote y fijar ETag', async () => {
        consultarMock.ejecutar.mockResolvedValueOnce({
            id: 'lot-001',
            empresaId: 'emp-001',
            chacraId: 'cha-001',
            codigo: 'L-01',
            nombre: 'Lote 1',
            estado: EstadoLote.ACTIVO,
            condicionGeometrica: CondicionGeometricaLote.SIN_DELIMITAR,
            superficieOficialHectareas: null,
            tipoSuelo: null,
            sistemaRiego: null,
            notas: null,
            version: 3,
            versionGeometricaVigente: null,
            creadoEn: new Date(),
            actualizadoEn: new Date(),
            creadoPor: 'usr-admin',
            actualizadoPor: 'usr-admin',
        });

        const resultado = await controlador.consultar('lot-001', contexto, resMock as unknown as Response);

        expect(resultado.id).toBe('lot-001');
        expect(resMock.setHeader).toHaveBeenCalledWith('ETag', 'W/"3"');
    });

    it('PUT /lotes/:id debe modificar datos y fijar ETag', async () => {
        modificarMock.ejecutar.mockResolvedValueOnce({
            id: 'lot-001',
            empresaId: 'emp-001',
            chacraId: 'cha-001',
            codigo: 'L-01',
            nombre: 'Lote Modificado',
            estado: EstadoLote.ACTIVO,
            condicionGeometrica: CondicionGeometricaLote.SIN_DELIMITAR,
            superficieOficialHectareas: null,
            tipoSuelo: null,
            sistemaRiego: null,
            notas: null,
            version: 4,
        });

        const resultado = await controlador.modificar(
            'lot-001',
            { nombre: 'Lote Modificado' },
            3,
            contexto,
            resMock as unknown as Response,
        );

        expect(resultado.nombre).toBe('Lote Modificado');
        expect(resMock.setHeader).toHaveBeenCalledWith('ETag', 'W/"4"');
    });

    it('POST /lotes/:id/delimitar debe delimitar un lote y fijar ETag', async () => {
        delimitarMock.ejecutar.mockResolvedValueOnce({
            id: 'ver-001',
            loteId: 'lot-001',
            geometria: { type: 'Polygon', coordinates: [] },
            superficieHectareas: 14.5,
            vigenteDesde: new Date(),
            motivo: 'Delimitación inicial',
            condicionGeometrica: CondicionGeometricaLote.DELIMITADO,
            versionLote: 2,
        });

        const resultado = await controlador.delimitar(
            'lot-001',
            { delimitacion: { type: 'Polygon', coordinates: [] }, motivo: 'Delimitación inicial' },
            contexto,
            resMock as unknown as Response,
        );

        expect(resultado.id).toBe('ver-001');
        expect(resMock.setHeader).toHaveBeenCalledWith('ETag', 'W/"2"');
    });

    it('POST /lotes/:id/inactivar debe inactivar un lote y fijar ETag', async () => {
        inactivarMock.ejecutar.mockResolvedValueOnce({
            id: 'lot-001',
            estado: EstadoLote.INACTIVO,
            version: 5,
        });

        const resultado = await controlador.inactivar('lot-001', 4, contexto, resMock as unknown as Response);

        expect(resultado.estado).toBe(EstadoLote.INACTIVO);
        expect(resMock.setHeader).toHaveBeenCalledWith('ETag', 'W/"5"');
    });

    it('POST /lotes/:id/reactivar debe reactivar un lote y fijar ETag', async () => {
        reactivarMock.ejecutar.mockResolvedValueOnce({
            id: 'lot-001',
            estado: EstadoLote.ACTIVO,
            version: 6,
        });

        const resultado = await controlador.reactivar('lot-001', 5, contexto, resMock as unknown as Response);

        expect(resultado.estado).toBe(EstadoLote.ACTIVO);
        expect(resMock.setHeader).toHaveBeenCalledWith('ETag', 'W/"6"');
    });

    it('GET /lotes/:id/geometrias debe devolver el historial de geometrías', async () => {
        consultarVersionesMock.ejecutar.mockResolvedValueOnce([]);

        const resultado = await controlador.consultarVersionesGeometricas('lot-001', contexto);
        expect(resultado).toEqual([]);
    });

    it('GET /lotes debe listar lotes con filtros y paginación', async () => {
        listarMock.ejecutar.mockResolvedValueOnce({
            datos: [],
            paginacion: { total: 0, limite: 10, desplazamiento: 0 },
        });

        const query = Object.assign(new ListarLotesDto(), { limite: 10, desplazamiento: 0 });
        const resultado = await controlador.listar(query, contexto);
        expect(resultado.datos).toEqual([]);
    });

    it('GET /chacras/:id/lotes debe listar lotes de una chacra específica', async () => {
        listarMock.ejecutar.mockResolvedValueOnce({
            datos: [],
            paginacion: { total: 0, limite: 10, desplazamiento: 0 },
        });

        const query = Object.assign(new ListarLotesDto(), { limite: 10, desplazamiento: 0 });
        const resultado = await controlador.listarPorChacra('cha-001', query, contexto);
        expect(resultado.datos).toEqual([]);
        expect(listarMock.ejecutar).toHaveBeenCalledWith(expect.objectContaining({ chacraId: 'cha-001' }));
    });
});
