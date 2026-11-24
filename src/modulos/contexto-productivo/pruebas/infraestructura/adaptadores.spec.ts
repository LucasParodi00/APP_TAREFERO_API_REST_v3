/* eslint-disable @typescript-eslint/unbound-method */
import * as path from 'path';
import {
    AdaptadorVerificadorEmpresa,
    AdaptadorVerificadorLote,
    AdaptadorResolvedorUnidad,
} from '../../infraestructura/adaptadores';
import { ResolvedorEmpresaPublico } from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import { ResolvedorLotePublico } from '../../../territorio/aplicacion/puertos/resolvedor-lote-publico.puerto';

describe('T15 — Adaptadores de Infraestructura de Contexto Productivo (EMP, TER, Unidades)', () => {
    describe('AdaptadorVerificadorEmpresa', () => {
        let resolvedorEmpresaMock: jest.Mocked<ResolvedorEmpresaPublico>;
        let adaptador: AdaptadorVerificadorEmpresa;

        beforeEach(() => {
            resolvedorEmpresaMock = {
                resolverPorId: jest.fn(),
                resolverPorAlias: jest.fn(),
            };
            adaptador = new AdaptadorVerificadorEmpresa(resolvedorEmpresaMock);
        });

        it('retorna true cuando la empresa existe y está ACTIVA', async () => {
            resolvedorEmpresaMock.resolverPorId.mockResolvedValueOnce({
                id: 'emp-1',
                alias: 'Empresa 1',
                estado: 'ACTIVA',
            });

            const activa = await adaptador.verificarEmpresaActiva('emp-1');
            expect(activa).toBe(true);
            expect(resolvedorEmpresaMock.resolverPorId).toHaveBeenCalledWith('emp-1');
        });

        it('retorna false cuando la empresa está SUSPENDIDA o CERRADA', async () => {
            resolvedorEmpresaMock.resolverPorId.mockResolvedValueOnce({
                id: 'emp-2',
                alias: 'Empresa 2',
                estado: 'SUSPENDIDA',
            });

            const activa = await adaptador.verificarEmpresaActiva('emp-2');
            expect(activa).toBe(false);
        });

        it('retorna false cuando la empresa no existe (null)', async () => {
            resolvedorEmpresaMock.resolverPorId.mockResolvedValueOnce(null);

            const activa = await adaptador.verificarEmpresaActiva('emp-inexistente');
            expect(activa).toBe(false);
        });

        it('propaga error técnico si el proveedor de empresas falla', async () => {
            resolvedorEmpresaMock.resolverPorId.mockRejectedValueOnce(new Error('Falla de conexión con base de datos'));

            await expect(adaptador.verificarEmpresaActiva('emp-err')).rejects.toThrow('Falla de conexión con base de datos');
        });
    });

    describe('AdaptadorVerificadorLote', () => {
        let resolvedorLoteMock: jest.Mocked<ResolvedorLotePublico>;
        let adaptador: AdaptadorVerificadorLote;

        beforeEach(() => {
            resolvedorLoteMock = {
                resolverPorId: jest.fn(),
            };
            adaptador = new AdaptadorVerificadorLote(resolvedorLoteMock);
        });

        it('retorna true si el lote existe, está ACTIVO y pertenece a la empresa indicada', async () => {
            resolvedorLoteMock.resolverPorId.mockResolvedValueOnce({
                id: 'lote-1',
                empresaId: 'emp-1',
                chacraId: 'chacra-1',
                codigo: 'L01',
                estado: 'ACTIVO',
                superficieOficialHectareas: 25,
            });

            const valido = await adaptador.verificarLoteActivoDeEmpresa('lote-1', 'emp-1');
            expect(valido).toBe(true);
        });

        it('retorna false si el lote pertenece a otra empresa (aislamiento tenant)', async () => {
            resolvedorLoteMock.resolverPorId.mockResolvedValueOnce({
                id: 'lote-1',
                empresaId: 'emp-otra',
                chacraId: 'chacra-1',
                codigo: 'L01',
                estado: 'ACTIVO',
                superficieOficialHectareas: 25,
            });

            const valido = await adaptador.verificarLoteActivoDeEmpresa('lote-1', 'emp-1');
            expect(valido).toBe(false);
        });

        it('retorna false si el lote está INACTIVO', async () => {
            resolvedorLoteMock.resolverPorId.mockResolvedValueOnce({
                id: 'lote-1',
                empresaId: 'emp-1',
                chacraId: 'chacra-1',
                codigo: 'L01',
                estado: 'INACTIVO',
                superficieOficialHectareas: 25,
            });

            const valido = await adaptador.verificarLoteActivoDeEmpresa('lote-1', 'emp-1');
            expect(valido).toBe(false);
        });

        it('retorna false si el lote no existe (null)', async () => {
            resolvedorLoteMock.resolverPorId.mockResolvedValueOnce(null);

            const valido = await adaptador.verificarLoteActivoDeEmpresa('lote-inexistente', 'emp-1');
            expect(valido).toBe(false);
        });

        it('propaga error técnico si el proveedor de territorio falla', async () => {
            resolvedorLoteMock.resolverPorId.mockRejectedValueOnce(new Error('Falla en servicio de territorio'));

            await expect(adaptador.verificarLoteActivoDeEmpresa('lote-1', 'emp-1')).rejects.toThrow(
                'Falla en servicio de territorio',
            );
        });
    });

    describe('AdaptadorResolvedorUnidad (ADR-0015 / D-08)', () => {
        const rutaCatalogoReal = path.resolve(__dirname, '../../../../../recursos/catalogos/unidades.v1.json');

        it('carga y resuelve unidades válidas del catálogo semilla oficial', async () => {
            const adaptador = new AdaptadorResolvedorUnidad(rutaCatalogoReal);
            const unidadKg = await adaptador.resolverPorId('01a20d79-0203-7748-bc3e-c767c59929db');

            expect(unidadKg).not.toBeNull();
            expect(unidadKg?.codigo).toBe('KILOGRAMO');
            expect(unidadKg?.simbolo).toBe('kg');
            expect(unidadKg?.magnitud).toBe('MASA');
            expect(unidadKg?.activa).toBe(true);
        });

        it('retorna null para un id inexistente', async () => {
            const adaptador = new AdaptadorResolvedorUnidad(rutaCatalogoReal);
            const res = await adaptador.resolverPorId('01a20d79-0000-0000-0000-000000000000');
            expect(res).toBeNull();
        });

        it('falla al instanciar si el archivo de catálogo no existe', () => {
            expect(() => new AdaptadorResolvedorUnidad('/ruta/inexistente/unidades.json')).toThrow();
        });

        it('falla al instanciar si el contenido contiene duplicados o esquema inválido', () => {
            const jsonInvalido = JSON.stringify([
                { id: 'uuid-1', codigo: 'KG', simbolo: 'kg', magnitud: 'MASA', estado: 'ACTIVA' },
                { id: 'uuid-1', codigo: 'G', simbolo: 'g', magnitud: 'MASA', estado: 'ACTIVA' },
            ]);
            expect(() => AdaptadorResolvedorUnidad.desdeJson(jsonInvalido)).toThrow();
        });
    });
});
