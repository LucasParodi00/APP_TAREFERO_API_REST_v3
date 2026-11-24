import { Test, TestingModule } from '@nestjs/testing';
import { Global, Module } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ContextoProductivoModule } from '../../contexto-productivo.module';
import {
    ControladorCultivos,
    ControladorVariedades,
    ControladorHabilitaciones,
    ControladorPerfiles,
    ControladorEstadosFenologicos,
    ControladorImplantaciones,
    ControladorCampanas,
    ControladorCiclosProductivos,
    ControladorContextoProductivo,
} from '../../presentacion/controladores';
import {
    TOKEN_REPOSITORIO_CULTIVOS,
    TOKEN_REPOSITORIO_VARIEDADES,
    TOKEN_REPOSITORIO_PERFILES_CULTIVO,
    TOKEN_REPOSITORIO_HABILITACIONES_CULTIVO,
    TOKEN_REPOSITORIO_HABILITACIONES_VARIEDAD,
    TOKEN_REPOSITORIO_ESTADOS_FENOLOGICOS,
    TOKEN_REPOSITORIO_IMPLANTACIONES,
    TOKEN_REPOSITORIO_CAMPANAS,
    TOKEN_REPOSITORIO_CICLOS_PRODUCTIVOS,
} from '../../dominio/repositorios';
import {
    TOKEN_CONSULTA_CULTIVOS,
    TOKEN_CONSULTA_VARIEDADES,
    TOKEN_CONSULTA_PERFILES,
    TOKEN_CONSULTA_HABILITACIONES,
    TOKEN_CONSULTA_ESTADOS_FENOLOGICOS,
    TOKEN_CONSULTA_IMPLANTACIONES,
    TOKEN_CONSULTA_CAMPANAS,
    TOKEN_CONSULTA_CICLOS_PRODUCTIVOS,
} from '../../aplicacion/consultas';
import {
    TOKEN_VERIFICADOR_EMPRESA,
    TOKEN_VERIFICADOR_LOTE,
    TOKEN_RESOLVEDOR_UNIDAD,
    TOKEN_SERVICIO_LOTES_TERRITORIO,
    TOKEN_RESOLVEDOR_CONTEXTO_PRODUCTIVO_PUBLICO,
} from '../../aplicacion/puertos';
import { RESOLVEDOR_EMPRESA_PUBLICO } from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import { TOKEN_RESOLVEDOR_LOTE_PUBLICO } from '../../../territorio/aplicacion/puertos';
import { UNIDAD_TRANSACCIONAL } from '../../../../comun/aplicacion/puertos/unidad-transaccional.puerto';
import { EJECUTOR_IDEMPOTENTE } from '../../../../comun/aplicacion/puertos/ejecutor-idempotente.puerto';

describe('T17 — ContextoProductivoModule Composición', () => {
    let moduleRef: TestingModule;

    const mockDataSource = {
        getRepository: jest.fn().mockReturnValue({
            find: jest.fn(),
            findOne: jest.fn(),
            save: jest.fn(),
            createQueryBuilder: jest.fn().mockReturnValue({
                select: jest.fn().mockReturnThis(),
                where: jest.fn().mockReturnThis(),
                andWhere: jest.fn().mockReturnThis(),
                orderBy: jest.fn().mockReturnThis(),
                skip: jest.fn().mockReturnThis(),
                take: jest.fn().mockReturnThis(),
                getOne: jest.fn().mockResolvedValue(null),
                getMany: jest.fn().mockResolvedValue([]),
                getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
            }),
        }),
    };

    const mockResolvedorEmpresa = {
        empresaExiste: jest.fn().mockResolvedValue(true),
    };

    const mockResolvedorLote = {
        resolverLote: jest.fn().mockResolvedValue({
            id: '018f0a00-0000-7000-8000-000000000001',
            empresaId: '018f0a00-0000-7000-8000-000000000002',
            activo: true,
        }),
    };

    const mockUnidadTransaccional = {
        enTransaccion: jest.fn((fn: (u: unknown) => Promise<unknown>) => fn({})),
    };

    const mockEjecutorIdempotente = {
        ejecutar: jest.fn((_clave: unknown, operacion: () => Promise<unknown>) => operacion()),
    };

    @Global()
    @Module({
        providers: [
            { provide: DataSource, useValue: mockDataSource },
            { provide: RESOLVEDOR_EMPRESA_PUBLICO, useValue: mockResolvedorEmpresa },
            { provide: TOKEN_RESOLVEDOR_LOTE_PUBLICO, useValue: mockResolvedorLote },
            { provide: UNIDAD_TRANSACCIONAL, useValue: mockUnidadTransaccional },
            { provide: EJECUTOR_IDEMPOTENTE, useValue: mockEjecutorIdempotente },
        ],
        exports: [
            DataSource,
            RESOLVEDOR_EMPRESA_PUBLICO,
            TOKEN_RESOLVEDOR_LOTE_PUBLICO,
            UNIDAD_TRANSACCIONAL,
            EJECUTOR_IDEMPOTENTE,
        ],
    })
    class ModuloMockGlobal {}

    beforeAll(async () => {
        moduleRef = await Test.createTestingModule({
            imports: [ModuloMockGlobal, ContextoProductivoModule],
        }).compile();
    });

    it('debe instanciar los controladores correctamente', () => {
        expect(moduleRef.get(ControladorCultivos)).toBeDefined();
        expect(moduleRef.get(ControladorVariedades)).toBeDefined();
        expect(moduleRef.get(ControladorHabilitaciones)).toBeDefined();
        expect(moduleRef.get(ControladorPerfiles)).toBeDefined();
        expect(moduleRef.get(ControladorEstadosFenologicos)).toBeDefined();
        expect(moduleRef.get(ControladorImplantaciones)).toBeDefined();
        expect(moduleRef.get(ControladorCampanas)).toBeDefined();
        expect(moduleRef.get(ControladorCiclosProductivos)).toBeDefined();
        expect(moduleRef.get(ControladorContextoProductivo)).toBeDefined();
    });

    it('debe registrar todos los tokens de repositorios de dominio', () => {
        expect(moduleRef.get(TOKEN_REPOSITORIO_CULTIVOS)).toBeDefined();
        expect(moduleRef.get(TOKEN_REPOSITORIO_VARIEDADES)).toBeDefined();
        expect(moduleRef.get(TOKEN_REPOSITORIO_PERFILES_CULTIVO)).toBeDefined();
        expect(moduleRef.get(TOKEN_REPOSITORIO_HABILITACIONES_CULTIVO)).toBeDefined();
        expect(moduleRef.get(TOKEN_REPOSITORIO_HABILITACIONES_VARIEDAD)).toBeDefined();
        expect(moduleRef.get(TOKEN_REPOSITORIO_ESTADOS_FENOLOGICOS)).toBeDefined();
        expect(moduleRef.get(TOKEN_REPOSITORIO_IMPLANTACIONES)).toBeDefined();
        expect(moduleRef.get(TOKEN_REPOSITORIO_CAMPANAS)).toBeDefined();
        expect(moduleRef.get(TOKEN_REPOSITORIO_CICLOS_PRODUCTIVOS)).toBeDefined();
    });

    it('debe registrar todos los tokens de consulta', () => {
        expect(moduleRef.get(TOKEN_CONSULTA_CULTIVOS)).toBeDefined();
        expect(moduleRef.get(TOKEN_CONSULTA_VARIEDADES)).toBeDefined();
        expect(moduleRef.get(TOKEN_CONSULTA_PERFILES)).toBeDefined();
        expect(moduleRef.get(TOKEN_CONSULTA_HABILITACIONES)).toBeDefined();
        expect(moduleRef.get(TOKEN_CONSULTA_ESTADOS_FENOLOGICOS)).toBeDefined();
        expect(moduleRef.get(TOKEN_CONSULTA_IMPLANTACIONES)).toBeDefined();
        expect(moduleRef.get(TOKEN_CONSULTA_CAMPANAS)).toBeDefined();
        expect(moduleRef.get(TOKEN_CONSULTA_CICLOS_PRODUCTIVOS)).toBeDefined();
    });

    it('debe registrar los adaptadores hacia otros contextos y servicios públicos', () => {
        expect(moduleRef.get(TOKEN_VERIFICADOR_EMPRESA)).toBeDefined();
        expect(moduleRef.get(TOKEN_VERIFICADOR_LOTE)).toBeDefined();
        expect(moduleRef.get(TOKEN_RESOLVEDOR_UNIDAD)).toBeDefined();
        expect(moduleRef.get(TOKEN_SERVICIO_LOTES_TERRITORIO)).toBeDefined();
        expect(moduleRef.get(TOKEN_RESOLVEDOR_CONTEXTO_PRODUCTIVO_PUBLICO)).toBeDefined();
    });
});
