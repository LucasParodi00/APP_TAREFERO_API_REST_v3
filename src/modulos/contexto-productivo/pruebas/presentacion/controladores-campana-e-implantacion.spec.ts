import { Test, TestingModule } from '@nestjs/testing';
import {
    ControladorImplantaciones,
    ControladorCampanas,
    ControladorCiclosProductivos,
    ControladorContextoProductivo,
} from '../../presentacion/controladores';
import {
    RegistrarImplantacionCasoDeUso,
    FinalizarImplantacionCasoDeUso,
    PrepararCampanaCasoDeUso,
    ActivarCampanaCasoDeUso,
    AmpliarAlcanceCampanaCasoDeUso,
    CerrarCampanaCasoDeUso,
    ReabrirCampanaCasoDeUso,
    FinalizarCicloProductivoCasoDeUso,
} from '../../aplicacion/comandos';
import {
    ConsultarCampanaCasoDeUso,
    ListarCampanasCasoDeUso,
    ConsultarImplantacionCasoDeUso,
    ListarImplantacionesCasoDeUso,
    ConsultarCicloProductivoCasoDeUso,
    ResolverContextoProductivoCasoDeUso,
} from '../../aplicacion/consultas';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { EstadoImplantacion, EstadoCampana, EstadoCicloProductivo } from '../../dominio/enumeraciones';

describe('Controladores de Implantaciones, Campañas, Ciclos y Contexto (T13)', () => {
    const contextoPrueba: ContextoSolicitud = {
        solicitudId: 'sol-001',
        actorId: 'usr-admin-1',
        empresaId: 'emp-100',
        roles: ['ADMINISTRADOR'],
        permisos: [
            'CUL-UC-003',
            'CUL-UC-004',
            'CUL-UC-005',
            'CUL-UC-006',
            'CUL-UC-007',
            'CUL-UC-008',
            'CUL-UC-009',
            'CUL-UC-010',
            'CUL-UC-011',
        ],
    };

    let ctrlImplantaciones: ControladorImplantaciones;
    let ctrlCampanas: ControladorCampanas;
    let ctrlCiclos: ControladorCiclosProductivos;
    let ctrlContexto: ControladorContextoProductivo;

    const mockRegistrarImplantacion = { ejecutar: jest.fn() };
    const mockFinalizarImplantacion = { ejecutar: jest.fn() };
    const mockConsultarImplantacion = { ejecutar: jest.fn() };
    const mockListarImplantaciones = { ejecutar: jest.fn() };

    const mockPrepararCampana = { ejecutar: jest.fn() };
    const mockActivarCampana = { ejecutar: jest.fn() };
    const mockAmpliarAlcanceCampana = { ejecutar: jest.fn() };
    const mockCerrarCampana = { ejecutar: jest.fn() };
    const mockReabrirCampana = { ejecutar: jest.fn() };
    const mockConsultarCampana = { ejecutar: jest.fn() };
    const mockListarCampanas = { ejecutar: jest.fn() };

    const mockConsultarCiclo = { ejecutar: jest.fn() };
    const mockFinalizarCiclo = { ejecutar: jest.fn() };

    const mockResolverContexto = { ejecutar: jest.fn() };

    beforeEach(async () => {
        jest.clearAllMocks();

        const modulo: TestingModule = await Test.createTestingModule({
            controllers: [
                ControladorImplantaciones,
                ControladorCampanas,
                ControladorCiclosProductivos,
                ControladorContextoProductivo,
            ],
            providers: [
                { provide: RegistrarImplantacionCasoDeUso, useValue: mockRegistrarImplantacion },
                { provide: FinalizarImplantacionCasoDeUso, useValue: mockFinalizarImplantacion },
                { provide: ConsultarImplantacionCasoDeUso, useValue: mockConsultarImplantacion },
                { provide: ListarImplantacionesCasoDeUso, useValue: mockListarImplantaciones },

                { provide: PrepararCampanaCasoDeUso, useValue: mockPrepararCampana },
                { provide: ActivarCampanaCasoDeUso, useValue: mockActivarCampana },
                { provide: AmpliarAlcanceCampanaCasoDeUso, useValue: mockAmpliarAlcanceCampana },
                { provide: CerrarCampanaCasoDeUso, useValue: mockCerrarCampana },
                { provide: ReabrirCampanaCasoDeUso, useValue: mockReabrirCampana },
                { provide: ConsultarCampanaCasoDeUso, useValue: mockConsultarCampana },
                { provide: ListarCampanasCasoDeUso, useValue: mockListarCampanas },

                { provide: ConsultarCicloProductivoCasoDeUso, useValue: mockConsultarCiclo },
                { provide: FinalizarCicloProductivoCasoDeUso, useValue: mockFinalizarCiclo },

                { provide: ResolverContextoProductivoCasoDeUso, useValue: mockResolverContexto },
            ],
        }).compile();

        ctrlImplantaciones = modulo.get<ControladorImplantaciones>(ControladorImplantaciones);
        ctrlCampanas = modulo.get<ControladorCampanas>(ControladorCampanas);
        ctrlCiclos = modulo.get<ControladorCiclosProductivos>(ControladorCiclosProductivos);
        ctrlContexto = modulo.get<ControladorContextoProductivo>(ControladorContextoProductivo);
    });

    describe('ControladorImplantaciones', () => {
        it('debe registrar una implantación delegando al caso de uso CUL-UC-003', async () => {
            const dto = {
                loteId: '0193297a-9099-703a-b333-8a3dcfdf2778',
                cultivoId: '0193297a-9099-703a-b333-8a3dcfdf2779',
                superficieHectareas: 10.5,
                fechaImplantacion: '2026-05-01',
            };
            const respuestaEsperada = { id: 'imp-1', estado: EstadoImplantacion.ACTIVA };
            mockRegistrarImplantacion.ejecutar.mockResolvedValue(respuestaEsperada);

            const resultado = await ctrlImplantaciones.registrarImplantacion(dto, contextoPrueba);

            expect(mockRegistrarImplantacion.ejecutar).toHaveBeenCalledWith({
                contexto: contextoPrueba,
                loteId: dto.loteId,
                cultivoId: dto.cultivoId,
                variedadId: undefined,
                superficieHectareas: dto.superficieHectareas,
                sector: undefined,
                fechaImplantacion: dto.fechaImplantacion,
            });
            expect(resultado).toBe(respuestaEsperada);
        });

        it('debe listar implantaciones delegando a CUL-UC-010', async () => {
            const query = { loteId: '0193297a-9099-703a-b333-8a3dcfdf2778', estado: EstadoImplantacion.ACTIVA };
            mockListarImplantaciones.ejecutar.mockResolvedValue({ datos: [], total: 0 });

            const resultado = await ctrlImplantaciones.listarImplantaciones(query, contextoPrueba);

            expect(mockListarImplantaciones.ejecutar).toHaveBeenCalledWith({
                contexto: contextoPrueba,
                filtros: query,
            });
            expect(resultado).toEqual({ datos: [], total: 0 });
        });

        it('debe consultar una implantación por id delegando a CUL-UC-010', async () => {
            mockConsultarImplantacion.ejecutar.mockResolvedValue({ id: 'imp-1' });

            const resultado = await ctrlImplantaciones.consultarImplantacion('imp-1', contextoPrueba);

            expect(mockConsultarImplantacion.ejecutar).toHaveBeenCalledWith({
                contexto: contextoPrueba,
                implantacionId: 'imp-1',
            });
            expect(resultado).toEqual({ id: 'imp-1' });
        });

        it('debe finalizar una implantación delegando a CUL-UC-004', async () => {
            const dto = { fechaFinalizacion: '2026-11-20', motivo: 'Cierre de ciclo biológico' };
            mockFinalizarImplantacion.ejecutar.mockResolvedValue({ id: 'imp-1', estado: EstadoImplantacion.FINALIZADA });

            const resultado = await ctrlImplantaciones.finalizarImplantacion('imp-1', dto, contextoPrueba);

            expect(mockFinalizarImplantacion.ejecutar).toHaveBeenCalledWith({
                contexto: contextoPrueba,
                implantacionId: 'imp-1',
                fechaFinalizacion: dto.fechaFinalizacion,
                motivo: dto.motivo,
            });
            expect(resultado.estado).toBe(EstadoImplantacion.FINALIZADA);
        });
    });

    describe('ControladorCampanas', () => {
        it('debe preparar una campaña delegando a CUL-UC-005', async () => {
            const dto = {
                nombre: 'Campaña 2026/2027',
                fechaInicio: '2026-06-01',
                fechaFinTentativa: '2027-05-31',
            };
            mockPrepararCampana.ejecutar.mockResolvedValue({ id: 'cam-1', estado: EstadoCampana.BORRADOR });

            const resultado = await ctrlCampanas.prepararCampana(dto, contextoPrueba);

            expect(mockPrepararCampana.ejecutar).toHaveBeenCalledWith({
                contexto: contextoPrueba,
                nombre: dto.nombre,
                fechaInicio: dto.fechaInicio,
                fechaFinTentativa: dto.fechaFinTentativa,
                alcances: undefined,
            });
            expect(resultado.estado).toBe(EstadoCampana.BORRADOR);
        });

        it('debe listar campañas delegando a CUL-UC-010', async () => {
            const query = { estado: EstadoCampana.ACTIVA };
            mockListarCampanas.ejecutar.mockResolvedValue({ datos: [], total: 0 });

            const resultado = await ctrlCampanas.listarCampanas(query, contextoPrueba);

            expect(mockListarCampanas.ejecutar).toHaveBeenCalledWith({
                contexto: contextoPrueba,
                filtros: query,
            });
            expect(resultado).toEqual({ datos: [], total: 0 });
        });

        it('debe consultar campaña por id delegando a CUL-UC-010', async () => {
            mockConsultarCampana.ejecutar.mockResolvedValue({ id: 'cam-1' });

            const resultado = await ctrlCampanas.consultarCampana('cam-1', contextoPrueba);

            expect(mockConsultarCampana.ejecutar).toHaveBeenCalledWith({
                contexto: contextoPrueba,
                campanaId: 'cam-1',
            });
            expect(resultado).toEqual({ id: 'cam-1' });
        });

        it('debe activar campaña delegando a CUL-UC-006', async () => {
            mockActivarCampana.ejecutar.mockResolvedValue({ id: 'cam-1', estado: EstadoCampana.ACTIVA });

            const resultado = await ctrlCampanas.activarCampana('cam-1', contextoPrueba);

            expect(mockActivarCampana.ejecutar).toHaveBeenCalledWith({
                contexto: contextoPrueba,
                campanaId: 'cam-1',
            });
            expect(resultado.estado).toBe(EstadoCampana.ACTIVA);
        });

        it('debe ampliar alcance delegando a CUL-UC-007', async () => {
            const dto = { loteId: 'lote-nuevo', implantacionId: 'imp-nueva', fechaAmpliacion: '2026-07-01' };
            mockAmpliarAlcanceCampana.ejecutar.mockResolvedValue({ id: 'cam-1' });

            const resultado = await ctrlCampanas.ampliarAlcance('cam-1', dto, contextoPrueba);

            expect(mockAmpliarAlcanceCampana.ejecutar).toHaveBeenCalledWith({
                contexto: contextoPrueba,
                campanaId: 'cam-1',
                loteId: dto.loteId,
                implantacionId: dto.implantacionId,
                fechaAmpliacion: dto.fechaAmpliacion,
            });
            expect(resultado).toEqual({ id: 'cam-1' });
        });

        it('debe cerrar campaña delegando a CUL-UC-009', async () => {
            const dto = { fechaCierre: '2027-06-01' };
            mockCerrarCampana.ejecutar.mockResolvedValue({ id: 'cam-1', estado: EstadoCampana.CERRADA });

            const resultado = await ctrlCampanas.cerrarCampana('cam-1', dto, contextoPrueba);

            expect(mockCerrarCampana.ejecutar).toHaveBeenCalledWith({
                contexto: contextoPrueba,
                campanaId: 'cam-1',
                fechaCierre: dto.fechaCierre,
            });
            expect(resultado.estado).toBe(EstadoCampana.CERRADA);
        });

        it('debe reabrir campaña delegando a CUL-UC-009', async () => {
            const dto = { motivo: 'Ajuste excepcional autorizado' };
            mockReabrirCampana.ejecutar.mockResolvedValue({ id: 'cam-1', estado: EstadoCampana.ACTIVA });

            const resultado = await ctrlCampanas.reabrirCampana('cam-1', dto, contextoPrueba);

            expect(mockReabrirCampana.ejecutar).toHaveBeenCalledWith({
                contexto: contextoPrueba,
                campanaId: 'cam-1',
                motivo: dto.motivo,
            });
            expect(resultado.estado).toBe(EstadoCampana.ACTIVA);
        });
    });

    describe('ControladorCiclosProductivos', () => {
        it('debe consultar ciclo productivo delegando a CUL-UC-010', async () => {
            mockConsultarCiclo.ejecutar.mockResolvedValue({ id: 'ciclo-1' });

            const resultado = await ctrlCiclos.consultarCicloProductivo('ciclo-1', contextoPrueba);

            expect(mockConsultarCiclo.ejecutar).toHaveBeenCalledWith({
                contexto: contextoPrueba,
                cicloId: 'ciclo-1',
            });
            expect(resultado).toEqual({ id: 'ciclo-1' });
        });

        it('debe finalizar ciclo productivo delegando a CUL-UC-008', async () => {
            const dto = { fechaFin: '2027-05-15', motivo: 'Cosecha completa' };
            mockFinalizarCiclo.ejecutar.mockResolvedValue({ id: 'ciclo-1', estado: EstadoCicloProductivo.FINALIZADO });

            const resultado = await ctrlCiclos.finalizarCicloProductivo('ciclo-1', dto, contextoPrueba);

            expect(mockFinalizarCiclo.ejecutar).toHaveBeenCalledWith({
                contexto: contextoPrueba,
                cicloId: 'ciclo-1',
                fechaFin: dto.fechaFin,
                motivo: dto.motivo,
            });
            expect(resultado.estado).toBe(EstadoCicloProductivo.FINALIZADO);
        });
    });

    describe('ControladorContextoProductivo', () => {
        it('debe resolver contexto delegando a CUL-UC-011', async () => {
            const dto = { loteId: 'lote-1', fecha: '2026-08-01' };
            mockResolverContexto.ejecutar.mockResolvedValue({ loteId: 'lote-1', campanaActivaId: 'cam-1' });

            const resultado = await ctrlContexto.resolverContexto(dto, contextoPrueba);

            expect(mockResolverContexto.ejecutar).toHaveBeenCalledWith({
                empresaId: contextoPrueba.empresaId,
                loteId: dto.loteId,
                implantacionId: undefined,
                cicloId: undefined,
                fecha: dto.fecha,
                destinoPerfil: undefined,
            });
            expect(resultado).toEqual({ loteId: 'lote-1', campanaActivaId: 'cam-1' });
        });
    });
});
