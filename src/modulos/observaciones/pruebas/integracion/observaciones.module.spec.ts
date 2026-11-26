import { Test, TestingModule } from '@nestjs/testing';
import { Module, Global } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ObservacionesModule } from '../../observaciones.module';
import { GENERADOR_IDENTIFICADORES, RELOJ } from '../../../../comun/aplicacion';
import {
    ControladorTiposObservacion,
    ControladorObservaciones,
    ControladorFenologico,
    ControladorProblemasSanitarios,
} from '../../presentacion/controladores';
import {
    CrearTipoObservacionCasoDeUso,
    RegistrarObservacionCasoDeUso,
    IniciarHistorialFenologicoCasoDeUso,
    RegistrarDetalleSanitarioCasoDeUso,
    GenerarOrdenLaborDesdeObservacionCasoDeUso,
    ResolverObservacionCasoDeUso,
} from '../../aplicacion';

describe('T11 — Composición e Integración: ObservacionesModule', () => {
    let moduleRef: TestingModule;

    beforeEach(async () => {
        const mockDataSource = {
            getRepository: jest.fn().mockReturnValue({
                save: jest.fn(),
                findOne: jest.fn(),
                find: jest.fn(),
                createQueryBuilder: jest.fn().mockReturnValue({
                    where: jest.fn().mockReturnThis(),
                    andWhere: jest.fn().mockReturnThis(),
                    orderBy: jest.fn().mockReturnThis(),
                    take: jest.fn().mockReturnThis(),
                    skip: jest.fn().mockReturnThis(),
                    getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
                    getOne: jest.fn().mockResolvedValue(null),
                }),
            }),
            createQueryRunner: jest.fn().mockReturnValue({
                connect: jest.fn().mockResolvedValue(undefined),
                startTransaction: jest.fn().mockResolvedValue(undefined),
                commitTransaction: jest.fn().mockResolvedValue(undefined),
                rollbackTransaction: jest.fn().mockResolvedValue(undefined),
                release: jest.fn().mockResolvedValue(undefined),
                manager: {
                    save: jest.fn().mockResolvedValue(undefined),
                },
            }),
        };

        const mockGeneradorId = {
            generar: jest.fn().mockReturnValue('019349c8-0000-7000-8000-000000000001'),
        };

        const mockReloj = {
            ahora: jest.fn().mockReturnValue(new Date('2026-11-20T10:00:00Z')),
        };

        @Global()
        @Module({
            providers: [
                { provide: DataSource, useValue: mockDataSource },
                { provide: GENERADOR_IDENTIFICADORES, useValue: mockGeneradorId },
                { provide: RELOJ, useValue: mockReloj },
            ],
            exports: [DataSource, GENERADOR_IDENTIFICADORES, RELOJ],
        })
        class TestGlobalModule {}

        moduleRef = await Test.createTestingModule({
            imports: [TestGlobalModule, ObservacionesModule],
        }).compile();
    });

    it('debe resolver ControladorTiposObservacion', () => {
        const controller = moduleRef.get<ControladorTiposObservacion>(ControladorTiposObservacion);
        expect(controller).toBeDefined();
    });

    it('debe resolver ControladorObservaciones', () => {
        const controller = moduleRef.get<ControladorObservaciones>(ControladorObservaciones);
        expect(controller).toBeDefined();
    });

    it('debe resolver CrearTipoObservacionCasoDeUso', () => {
        const useCase = moduleRef.get<CrearTipoObservacionCasoDeUso>(CrearTipoObservacionCasoDeUso);
        expect(useCase).toBeDefined();
    });

    it('debe resolver ControladorFenologico', () => {
        const controller = moduleRef.get<ControladorFenologico>(ControladorFenologico);
        expect(controller).toBeDefined();
    });

    it('debe resolver ControladorProblemasSanitarios', () => {
        const controller = moduleRef.get<ControladorProblemasSanitarios>(ControladorProblemasSanitarios);
        expect(controller).toBeDefined();
    });

    it('debe resolver IniciarHistorialFenologicoCasoDeUso', () => {
        const useCase = moduleRef.get<IniciarHistorialFenologicoCasoDeUso>(IniciarHistorialFenologicoCasoDeUso);
        expect(useCase).toBeDefined();
    });

    it('debe resolver RegistrarDetalleSanitarioCasoDeUso', () => {
        const useCase = moduleRef.get<RegistrarDetalleSanitarioCasoDeUso>(RegistrarDetalleSanitarioCasoDeUso);
        expect(useCase).toBeDefined();
    });

    it('debe resolver GenerarOrdenLaborDesdeObservacionCasoDeUso', () => {
        const useCase = moduleRef.get<GenerarOrdenLaborDesdeObservacionCasoDeUso>(GenerarOrdenLaborDesdeObservacionCasoDeUso);
        expect(useCase).toBeDefined();
    });

    it('debe resolver ResolverObservacionCasoDeUso', () => {
        const useCase = moduleRef.get<ResolverObservacionCasoDeUso>(ResolverObservacionCasoDeUso);
        expect(useCase).toBeDefined();
    });
});
