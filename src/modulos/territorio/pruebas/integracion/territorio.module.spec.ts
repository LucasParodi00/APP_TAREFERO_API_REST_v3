import { Test, TestingModule } from '@nestjs/testing';
import { Module, Global } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { TerritorioModule } from '../../territorio.module';
import { TOKEN_REPOSITORIO_CHACRAS, TOKEN_REPOSITORIO_LOTES } from '../../dominio/repositorios';
import { TOKEN_CONSULTA_CHACRAS, TOKEN_CONSULTA_LOTES } from '../../aplicacion/consultas';
import { GENERADOR_IDENTIFICADORES, RELOJ } from '../../../../comun/aplicacion';
import {
    TOKEN_RESOLVEDOR_CHACRA_PUBLICO,
    TOKEN_RESOLVEDOR_LOTE_PUBLICO,
    type ResolvedorChacraPublico,
    type ResolvedorLotePublico,
} from '../../aplicacion/puertos';
import {
    RegistrarChacraCasoDeUso,
    ModificarChacraCasoDeUso,
    InactivarChacraCasoDeUso,
    RegistrarLoteCasoDeUso,
    DelimitarLoteCasoDeUso,
    ModificarLoteCasoDeUso,
    InactivarLoteCasoDeUso,
    ReactivarLoteCasoDeUso,
} from '../../aplicacion/comandos';
import {
    ConsultarChacraCasoDeUso,
    ListarChacrasCasoDeUso,
    ConsultarLoteCasoDeUso,
    ListarLotesCasoDeUso,
    ConsultarVersionesGeometricasCasoDeUso,
} from '../../aplicacion/consultas';
import { ControladorChacras, ControladorLotes } from '../../presentacion/controladores';

describe('T14 — Composición: TerritorioModule', () => {
    let moduleRef: TestingModule;

    beforeEach(async () => {
        const mockRepositorioChacras = {
            guardar: jest.fn(),
            buscarPorId: jest.fn(),
            existePorNombreCorto: jest.fn(),
        };

        const mockConsultaChacras = {
            obtenerPorId: jest.fn(),
            listar: jest.fn(),
            resolverPublicoPorId: jest.fn(),
        };

        const mockRepositorioLotes = {
            guardar: jest.fn(),
            buscarPorId: jest.fn(),
            existePorCodigoEnChacra: jest.fn(),
        };

        const mockConsultaLotes = {
            obtenerPorId: jest.fn(),
            listar: jest.fn(),
            obtenerVersionesGeometricas: jest.fn(),
            contarLotesActivosPorChacra: jest.fn(),
            resolverPublicoPorId: jest.fn(),
        };

        const mockGenerador = {
            generar: jest.fn().mockReturnValue('018f6f5d-7a6b-7345-9123-chacra000001'),
        };

        const mockReloj = {
            ahora: jest.fn().mockReturnValue(new Date()),
        };

        const mockDataSource = {
            query: jest.fn(),
            createQueryRunner: jest.fn(),
            getRepository: jest.fn(),
        };

        @Global()
        @Module({
            providers: [
                { provide: DataSource, useValue: mockDataSource },
                { provide: TOKEN_REPOSITORIO_CHACRAS, useValue: mockRepositorioChacras },
                { provide: TOKEN_CONSULTA_CHACRAS, useValue: mockConsultaChacras },
                { provide: TOKEN_REPOSITORIO_LOTES, useValue: mockRepositorioLotes },
                { provide: TOKEN_CONSULTA_LOTES, useValue: mockConsultaLotes },
                { provide: GENERADOR_IDENTIFICADORES, useValue: mockGenerador },
                { provide: RELOJ, useValue: mockReloj },
            ],
            exports: [
                DataSource,
                TOKEN_REPOSITORIO_CHACRAS,
                TOKEN_CONSULTA_CHACRAS,
                TOKEN_REPOSITORIO_LOTES,
                TOKEN_CONSULTA_LOTES,
                GENERADOR_IDENTIFICADORES,
                RELOJ,
            ],
        })
        class DependenciasExternasMockModule {}

        moduleRef = await Test.createTestingModule({
            imports: [DependenciasExternasMockModule, TerritorioModule],
        }).compile();
    });

    it('debe instanciar los controladores y todos los casos de uso de Chacras y Lotes', () => {
        expect(moduleRef.get(ControladorChacras)).toBeDefined();
        expect(moduleRef.get(ControladorLotes)).toBeDefined();

        expect(moduleRef.get(RegistrarChacraCasoDeUso)).toBeInstanceOf(RegistrarChacraCasoDeUso);
        expect(moduleRef.get(ConsultarChacraCasoDeUso)).toBeInstanceOf(ConsultarChacraCasoDeUso);
        expect(moduleRef.get(ListarChacrasCasoDeUso)).toBeInstanceOf(ListarChacrasCasoDeUso);
        expect(moduleRef.get(ModificarChacraCasoDeUso)).toBeInstanceOf(ModificarChacraCasoDeUso);
        expect(moduleRef.get(InactivarChacraCasoDeUso)).toBeInstanceOf(InactivarChacraCasoDeUso);

        expect(moduleRef.get(RegistrarLoteCasoDeUso)).toBeInstanceOf(RegistrarLoteCasoDeUso);
        expect(moduleRef.get(DelimitarLoteCasoDeUso)).toBeInstanceOf(DelimitarLoteCasoDeUso);
        expect(moduleRef.get(ModificarLoteCasoDeUso)).toBeInstanceOf(ModificarLoteCasoDeUso);
        expect(moduleRef.get(InactivarLoteCasoDeUso)).toBeInstanceOf(InactivarLoteCasoDeUso);
        expect(moduleRef.get(ReactivarLoteCasoDeUso)).toBeInstanceOf(ReactivarLoteCasoDeUso);
        expect(moduleRef.get(ConsultarLoteCasoDeUso)).toBeInstanceOf(ConsultarLoteCasoDeUso);
        expect(moduleRef.get(ListarLotesCasoDeUso)).toBeInstanceOf(ListarLotesCasoDeUso);
        expect(moduleRef.get(ConsultarVersionesGeometricasCasoDeUso)).toBeInstanceOf(ConsultarVersionesGeometricasCasoDeUso);
    });

    it('debe exportar TOKEN_RESOLVEDOR_CHACRA_PUBLICO y TOKEN_RESOLVEDOR_LOTE_PUBLICO para módulos consumidores', () => {
        const resChacra = moduleRef.get<ResolvedorChacraPublico>(TOKEN_RESOLVEDOR_CHACRA_PUBLICO);
        expect(resChacra).toBeDefined();
        expect(typeof resChacra.resolverPorId).toBe('function');

        const resLote = moduleRef.get<ResolvedorLotePublico>(TOKEN_RESOLVEDOR_LOTE_PUBLICO);
        expect(resLote).toBeDefined();
        expect(typeof resLote.resolverPorId).toBe('function');
    });
});
