import { Test, TestingModule } from '@nestjs/testing';
import { Module, Global } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CosechasModule } from '../../cosechas.module';
import { HechosProductivosControlador } from '../../presentacion/controladores/hechos-productivos.controlador';
import {
    RegistrarHechoProductivoCasoUso,
    ConfirmarHechoProductivoCasoUso,
    CorregirHechoProductivoCasoUso,
    AnularHechoProductivoCasoUso,
    ConsultarHechosProductivosCasoUso,
    ProveerHechosConfirmadosLiquidacionServicio,
} from '../../aplicacion';
import {
    REPOSITORIO_HECHO_PRODUCTIVO,
    CONSULTA_HECHO_PRODUCTIVO,
    VALIDADOR_EMPLEADO_COSECHA,
    VALIDADOR_UNIDAD_CANONICA,
    PROVEEDOR_HECHOS_PRODUCTIVOS_PUBLICO,
} from '../../aplicacion/puertos';
import { UNIDAD_TRANSACCIONAL } from '../../../../comun/aplicacion';
import { RESOLVEDOR_EMPRESA_PUBLICO } from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import { VERIFICADOR_EMPLEADO_PUBLICO } from '../../../personal/aplicacion/puertos/verificador-empleado-publico.puerto';

describe('T09 - Composición e Integración: CosechasModule', () => {
    let moduleRef: TestingModule;

    beforeEach(async () => {
        const mockUnidadTransaccional = {
            ejecutarEnTransaccion: jest.fn().mockImplementation((operacion) => operacion()),
        };

        const mockDataSource = {
            getRepository: jest.fn().mockReturnValue({
                save: jest.fn(),
                findOne: jest.fn(),
                createQueryBuilder: jest.fn().mockReturnValue({
                    leftJoinAndSelect: jest.fn().mockReturnThis(),
                    innerJoinAndSelect: jest.fn().mockReturnThis(),
                    where: jest.fn().mockReturnThis(),
                    andWhere: jest.fn().mockReturnThis(),
                    orderBy: jest.fn().mockReturnThis(),
                    take: jest.fn().mockReturnThis(),
                    skip: jest.fn().mockReturnThis(),
                    getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
                    getMany: jest.fn().mockResolvedValue([]),
                    getOne: jest.fn().mockResolvedValue(null),
                }),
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

        const mockVerificadorEmpleado = {
            verificarEmpleadoActivo: jest.fn().mockResolvedValue(true),
            obtenerEmpleadoPublico: jest.fn().mockResolvedValue(null),
        };

        @Global()
        @Module({
            providers: [
                { provide: DataSource, useValue: mockDataSource },
                { provide: UNIDAD_TRANSACCIONAL, useValue: mockUnidadTransaccional },
                { provide: RESOLVEDOR_EMPRESA_PUBLICO, useValue: mockResolvedorEmpresa },
                { provide: VERIFICADOR_EMPLEADO_PUBLICO, useValue: mockVerificadorEmpleado },
            ],
            exports: [DataSource, UNIDAD_TRANSACCIONAL, RESOLVEDOR_EMPRESA_PUBLICO, VERIFICADOR_EMPLEADO_PUBLICO],
        })
        class TestGlobalModule {}

        moduleRef = await Test.createTestingModule({
            imports: [TestGlobalModule, CosechasModule],
        }).compile();
    });

    afterEach(async () => {
        if (moduleRef) {
            await moduleRef.close();
        }
    });

    it('debe resolver HechosProductivosControlador', () => {
        const controlador = moduleRef.get<HechosProductivosControlador>(HechosProductivosControlador);
        expect(controlador).toBeDefined();
    });

    it('debe resolver todos los casos de uso del módulo Cosechas', () => {
        expect(moduleRef.get(RegistrarHechoProductivoCasoUso)).toBeDefined();
        expect(moduleRef.get(ConfirmarHechoProductivoCasoUso)).toBeDefined();
        expect(moduleRef.get(CorregirHechoProductivoCasoUso)).toBeDefined();
        expect(moduleRef.get(AnularHechoProductivoCasoUso)).toBeDefined();
        expect(moduleRef.get(ConsultarHechosProductivosCasoUso)).toBeDefined();
        expect(moduleRef.get(ProveerHechosConfirmadosLiquidacionServicio)).toBeDefined();
    });

    it('debe resolver todos los tokens de persistencia, consulta y adaptadores', () => {
        expect(moduleRef.get(REPOSITORIO_HECHO_PRODUCTIVO)).toBeDefined();
        expect(moduleRef.get(CONSULTA_HECHO_PRODUCTIVO)).toBeDefined();
        expect(moduleRef.get(VALIDADOR_EMPLEADO_COSECHA)).toBeDefined();
        expect(moduleRef.get(VALIDADOR_UNIDAD_CANONICA)).toBeDefined();
        expect(moduleRef.get(PROVEEDOR_HECHOS_PRODUCTIVOS_PUBLICO)).toBeDefined();
    });
});
