import { Test, TestingModule } from '@nestjs/testing';
import { Module, Global } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { LaboresModule } from '../../labores.module';
import { TiposLaborController } from '../../presentacion/controladores/tipos-labor.controller';
import { OrdenesLaborController } from '../../presentacion/controladores/ordenes-labor.controller';
import { EjecucionesLaborController } from '../../presentacion/controladores/ejecuciones-labor.controller';
import {
    CrearTipoLaborCasoUso,
    ListarTiposLaborCasoUso,
    CrearOrdenLaborCasoUso,
    PlanificarOrdenLaborCasoUso,
    ModificarOrdenLaborCasoUso,
    CompletarOrdenLaborCasoUso,
    CancelarOrdenLaborCasoUso,
    ConsultarOrdenLaborCasoUso,
    ListarOrdenesLaborCasoUso,
    IniciarEjecucionLaborCasoUso,
    RegistrarParticipacionLaborCasoUso,
    DeclararConsumosYEvidenciasCasoUso,
    CambiarEstadoOperativoEjecucionCasoUso,
    ConsultarEjecucionLaborCasoUso,
    ListarEjecucionesLaborCasoUso,
} from '../../aplicacion/casos-uso';
import {
    TOKEN_TIPO_LABOR_REPOSITORIO,
    TOKEN_PROVEEDOR_UNIDADES,
    TOKEN_ORDEN_LABOR_REPOSITORIO,
    TOKEN_EJECUCION_LABOR_REPOSITORIO,
    TOKEN_PROVEEDOR_CAMPANIAS,
    TOKEN_PROVEEDOR_TERRITORIO,
    TOKEN_PROVEEDOR_PERSONAL,
    TOKEN_PROVEEDOR_OBSERVACIONES,
} from '../../aplicacion/puertos';
import { RESOLVEDOR_EMPRESA_PUBLICO } from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';

describe('T09 - Composición e Integración: LaboresModule', () => {
    let moduleRef: TestingModule;

    beforeEach(async () => {
        const mockDataSource = {
            getRepository: jest.fn().mockReturnValue({
                save: jest.fn(),
                findOne: jest.fn(),
                createQueryBuilder: jest.fn().mockReturnValue({
                    leftJoinAndSelect: jest.fn().mockReturnThis(),
                    where: jest.fn().mockReturnThis(),
                    andWhere: jest.fn().mockReturnThis(),
                    orderBy: jest.fn().mockReturnThis(),
                    take: jest.fn().mockReturnThis(),
                    skip: jest.fn().mockReturnThis(),
                    getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
                    getOne: jest.fn().mockResolvedValue(null),
                }),
            }),
            transaction: jest.fn().mockImplementation(async (cb) => {
                const manager = {
                    getRepository: jest.fn().mockReturnValue({
                        delete: jest.fn().mockResolvedValue(undefined),
                        save: jest.fn().mockResolvedValue(undefined),
                    }),
                };
                return cb(manager);
            }),
        };

        const mockResolvedorEmpresa = {
            resolverPorId: jest.fn().mockResolvedValue({
                id: '018f3a2b-8c6e-7000-8000-000000000001',
                alias: 'empresa-test',
                estado: 'ACTIVA',
            }),
            resolverPorAlias: jest.fn(),
        };

        @Global()
        @Module({
            providers: [
                { provide: DataSource, useValue: mockDataSource },
                { provide: RESOLVEDOR_EMPRESA_PUBLICO, useValue: mockResolvedorEmpresa },
            ],
            exports: [DataSource, RESOLVEDOR_EMPRESA_PUBLICO],
        })
        class TestGlobalModule {}

        moduleRef = await Test.createTestingModule({
            imports: [TestGlobalModule, LaboresModule],
        }).compile();
    });

    afterEach(async () => {
        if (moduleRef) {
            await moduleRef.close();
        }
    });

    it('debe resolver TiposLaborController, OrdenesLaborController y EjecucionesLaborController', () => {
        const tiposController = moduleRef.get<TiposLaborController>(TiposLaborController);
        expect(tiposController).toBeDefined();

        const ordenesController = moduleRef.get<OrdenesLaborController>(OrdenesLaborController);
        expect(ordenesController).toBeDefined();

        const ejecucionesController = moduleRef.get<EjecucionesLaborController>(EjecucionesLaborController);
        expect(ejecucionesController).toBeDefined();
    });

    it('debe resolver todos los casos de uso de órdenes y ejecuciones de labor', () => {
        expect(moduleRef.get(CrearOrdenLaborCasoUso)).toBeDefined();
        expect(moduleRef.get(PlanificarOrdenLaborCasoUso)).toBeDefined();
        expect(moduleRef.get(ModificarOrdenLaborCasoUso)).toBeDefined();
        expect(moduleRef.get(CompletarOrdenLaborCasoUso)).toBeDefined();
        expect(moduleRef.get(CancelarOrdenLaborCasoUso)).toBeDefined();
        expect(moduleRef.get(ConsultarOrdenLaborCasoUso)).toBeDefined();
        expect(moduleRef.get(ListarOrdenesLaborCasoUso)).toBeDefined();

        expect(moduleRef.get(IniciarEjecucionLaborCasoUso)).toBeDefined();
        expect(moduleRef.get(RegistrarParticipacionLaborCasoUso)).toBeDefined();
        expect(moduleRef.get(DeclararConsumosYEvidenciasCasoUso)).toBeDefined();
        expect(moduleRef.get(CambiarEstadoOperativoEjecucionCasoUso)).toBeDefined();
        expect(moduleRef.get(ConsultarEjecucionLaborCasoUso)).toBeDefined();
        expect(moduleRef.get(ListarEjecucionesLaborCasoUso)).toBeDefined();
    });

    it('debe resolver todos los tokens de persistencia y adaptadores', () => {
        expect(moduleRef.get(TOKEN_TIPO_LABOR_REPOSITORIO)).toBeDefined();
        expect(moduleRef.get(TOKEN_ORDEN_LABOR_REPOSITORIO)).toBeDefined();
        expect(moduleRef.get(TOKEN_EJECUCION_LABOR_REPOSITORIO)).toBeDefined();
        expect(moduleRef.get(TOKEN_PROVEEDOR_UNIDADES)).toBeDefined();
        expect(moduleRef.get(TOKEN_PROVEEDOR_CAMPANIAS)).toBeDefined();
        expect(moduleRef.get(TOKEN_PROVEEDOR_TERRITORIO)).toBeDefined();
        expect(moduleRef.get(TOKEN_PROVEEDOR_PERSONAL)).toBeDefined();
        expect(moduleRef.get(TOKEN_PROVEEDOR_OBSERVACIONES)).toBeDefined();
    });
});
