/* eslint-disable @typescript-eslint/unbound-method */
import type { DataSource } from 'typeorm';
import { ServicioEspacialPostGis } from '../../infraestructura/servicios/servicio-espacial.postgis';
import { AdaptadorResolvedorLotePublico } from '../../infraestructura/adaptadores/adaptador-resolvedor-lote-publico';
import { ConsultaLotes } from '../../aplicacion/consultas/consulta-lotes.puerto';
import { PoligonoGeoJson } from '../../dominio/objetos-valor';
import { ErrorLotesSuperpuestos } from '../../dominio/errores';

describe('T11 - Repositorio, Consulta, ServicioEspacial y ResolvedorLotePublico', () => {
    let dataSourceMock: jest.Mocked<DataSource>;
    let queryRunnerMock: any;

    const poligonoValido = {
        type: 'Polygon' as const,
        coordinates: [
            [
                [-54.5, -26.5],
                [-54.4, -26.5],
                [-54.4, -26.4],
                [-54.5, -26.4],
                [-54.5, -26.5],
            ],
        ],
    };

    beforeEach(() => {
        queryRunnerMock = {
            connect: jest.fn().mockResolvedValue(undefined),
            startTransaction: jest.fn().mockResolvedValue(undefined),
            commitTransaction: jest.fn().mockResolvedValue(undefined),
            rollbackTransaction: jest.fn().mockResolvedValue(undefined),
            release: jest.fn().mockResolvedValue(undefined),
            query: jest.fn(),
            manager: {
                save: jest.fn().mockResolvedValue(undefined),
                findOne: jest.fn(),
                find: jest.fn(),
            },
        };

        dataSourceMock = {
            createQueryRunner: jest.fn().mockReturnValue(queryRunnerMock),
            query: jest.fn(),
            getRepository: jest.fn(),
        } as unknown as jest.Mocked<DataSource>;
    });

    describe('ServicioEspacialPostGis (D-02, D-03)', () => {
        it('debe calcular superficie y verificar que no haya superposición con otros lotes', async () => {
            // First query: area calculation
            // Second query: overlap check (count = 0)
            (dataSourceMock.query as jest.Mock)
                .mockResolvedValueOnce([{ area_hectareas: '12.3456' }])
                .mockResolvedValueOnce([{ superpuestos: '0' }]);

            const servicio = new ServicioEspacialPostGis(dataSourceMock);
            const resultado = await servicio.validarNoSuperposicionYCalcularSuperficie(
                'emp-001',
                PoligonoGeoJson.crear(poligonoValido),
            );

            expect(resultado.superficieHectareas).toBe(12.3456);
            expect(dataSourceMock.query).toHaveBeenCalledTimes(2);
        });

        it('debe lanzar ErrorLotesSuperpuestos si PostGIS detecta solapamiento con otro lote activo (TER-BR-014)', async () => {
            (dataSourceMock.query as jest.Mock)
                .mockResolvedValueOnce([{ area_hectareas: '12.3456' }])
                .mockResolvedValueOnce([{ superpuestos: '1' }]);

            const servicio = new ServicioEspacialPostGis(dataSourceMock);
            await expect(
                servicio.validarNoSuperposicionYCalcularSuperficie('emp-001', PoligonoGeoJson.crear(poligonoValido)),
            ).rejects.toThrow(ErrorLotesSuperpuestos);
        });
    });

    describe('AdaptadorResolvedorLotePublico (D-06, CUL-DEP-002)', () => {
        it('debe resolver la información pública de un Lote existente', async () => {
            const consultaMock = {
                resolverPublicoPorId: jest.fn().mockResolvedValue({
                    id: 'lot-001',
                    empresaId: 'emp-001',
                    chacraId: 'cha-001',
                    codigo: 'L-01',
                    estado: 'ACTIVO',
                    superficieOficialHectareas: 14.5,
                }),
            };

            const adaptador = new AdaptadorResolvedorLotePublico(consultaMock as unknown as ConsultaLotes);
            const res = await adaptador.resolverPorId('lot-001');

            expect(res).toEqual({
                id: 'lot-001',
                empresaId: 'emp-001',
                chacraId: 'cha-001',
                codigo: 'L-01',
                estado: 'ACTIVO',
                superficieOficialHectareas: 14.5,
            });
            expect(consultaMock.resolverPublicoPorId).toHaveBeenCalledWith('lot-001');
        });

        it('debe devolver null exclusivamente cuando el Lote no existe', async () => {
            const consultaMock = {
                resolverPublicoPorId: jest.fn().mockResolvedValue(null),
            };

            const adaptador = new AdaptadorResolvedorLotePublico(consultaMock as unknown as ConsultaLotes);
            const res = await adaptador.resolverPorId('lot-inexistente');

            expect(res).toBeNull();
            expect(consultaMock.resolverPublicoPorId).toHaveBeenCalledWith('lot-inexistente');
        });

        it('debe propagar fallas técnicas si ConsultaLotes falla', async () => {
            const errorTecnico = new Error('Fallo de conexión a la base de datos PostgreSQL');
            const consultaMock = {
                resolverPublicoPorId: jest.fn().mockRejectedValue(errorTecnico),
            };

            const adaptador = new AdaptadorResolvedorLotePublico(consultaMock as unknown as ConsultaLotes);

            await expect(adaptador.resolverPorId('lot-001')).rejects.toThrow(errorTecnico);
            expect(consultaMock.resolverPublicoPorId).toHaveBeenCalledWith('lot-001');
        });
    });
});
