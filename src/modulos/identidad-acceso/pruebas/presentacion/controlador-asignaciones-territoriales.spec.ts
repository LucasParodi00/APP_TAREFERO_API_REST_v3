import { Response } from 'express';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { ControladorAsignacionesTerritoriales } from '../../presentacion/controladores/controlador-asignaciones-territoriales';
import { CoordinadorEscriturasTerritoriales } from '../../aplicacion/servicios/coordinador-escrituras-territoriales';
import { ConsultarAsignacionTerritorial } from '../../aplicacion/consultas/consultar-asignacion-territorial.caso-de-uso';
import { ListarAsignacionesTerritoriales } from '../../aplicacion/consultas/listar-asignaciones-territoriales.caso-de-uso';
import { SolicitudAsignacionTerritorialDto } from '../../presentacion/dtos/solicitud-asignacion-territorial.dto';
import { FiltrosListadoAsignacionesTerritorialesDto } from '../../presentacion/dtos/filtros-listado-asignaciones-territoriales.dto';
import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { EstadoAsignacionTerritorial } from '../../dominio/asignaciones-territoriales/estado-asignacion-territorial.enum';
import { AsignacionTerritorialLectura } from '../../aplicacion/puertos/consulta-asignaciones-territoriales.puerto';

describe('T12 — Presentación: Controlador y DTOs de Asignaciones Territoriales (ACC-UC-013 a 016, D-04, D-10)', () => {
    let controlador: ControladorAsignacionesTerritoriales;
    let coordinadorMock: jest.Mocked<CoordinadorEscriturasTerritoriales>;
    let consultarMock: jest.Mocked<ConsultarAsignacionTerritorial>;
    let listarMock: jest.Mocked<ListarAsignacionesTerritoriales>;
    let mockResponse: jest.Mocked<Response>;

    const EMPRESA_ID = '01933b45-1234-7000-8000-000000000001';
    const ACTOR_ID = '01933b45-1234-7000-8000-000000000002';
    const CUENTA_ID = '01933b45-1234-7000-8000-000000000003';
    const CHACRA_ID = '01933b45-1234-7000-8000-000000000004';
    const ASIGNACION_ID = '01933b45-1234-7000-8000-000000000005';

    const contexto: ContextoSolicitud = {
        solicitudId: 'sol-123',
        actorId: ACTOR_ID,
        empresaId: EMPRESA_ID,
        roles: ['ADMINISTRADOR'],
        permisos: ['ACC-UC-013', 'ACC-UC-014', 'ACC-UC-015', 'ACC-UC-016'],
    };

    const lecturaBase: AsignacionTerritorialLectura = {
        id: ASIGNACION_ID,
        empresaId: EMPRESA_ID,
        cuentaEmpresaId: CUENTA_ID,
        chacraId: CHACRA_ID,
        estado: EstadoAsignacionTerritorial.ACTIVA,
        version: 1,
        creadoEn: new Date('2026-11-18T10:00:00.000Z'),
        actualizadoEn: new Date('2026-11-18T10:00:00.000Z'),
    };

    beforeEach(() => {
        coordinadorMock = {
            asignarCapatazAChacra: jest.fn(),
            inactivarAsignacionTerritorial: jest.fn(),
            reactivarAsignacionTerritorial: jest.fn(),
        } as unknown as jest.Mocked<CoordinadorEscriturasTerritoriales>;

        consultarMock = {
            ejecutar: jest.fn(),
        } as unknown as jest.Mocked<ConsultarAsignacionTerritorial>;

        listarMock = {
            ejecutar: jest.fn(),
        } as unknown as jest.Mocked<ListarAsignacionesTerritoriales>;

        mockResponse = {
            setHeader: jest.fn(),
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis(),
        } as unknown as jest.Mocked<Response>;

        controlador = new ControladorAsignacionesTerritoriales(
            coordinadorMock,
            consultarMock,
            listarMock,
        );
    });

    describe('asignarCapatazAChacra (ACC-UC-013, operationId: asignarCapatazAChacra)', () => {
        it('debe invocar al coordinador, fijar ETag con la versión y devolver la asignación creada', async () => {
            const dto: SolicitudAsignacionTerritorialDto = {
                cuentaEmpresaId: CUENTA_ID,
                chacraId: CHACRA_ID,
            };

            coordinadorMock.asignarCapatazAChacra.mockResolvedValueOnce({
                datos: lecturaBase,
                fueRepetido: false,
            });

            const resultado = await controlador.asignarCapatazAChacra(
                EMPRESA_ID,
                dto,
                'idem-key-1',
                contexto,
                mockResponse,
            );

            expect(resultado).toEqual(lecturaBase);
            expect(mockResponse.setHeader).toHaveBeenCalledWith('ETag', '"1"');
            expect(coordinadorMock.asignarCapatazAChacra).toHaveBeenCalledWith(
                expect.objectContaining({
                    comando: {
                        empresaId: EMPRESA_ID,
                        cuentaEmpresaId: CUENTA_ID,
                        chacraId: CHACRA_ID,
                    },
                    claveIdempotencia: 'idem-key-1',
                }),
            );
        });
    });

    describe('listarAsignacionesTerritoriales (ACC-UC-016, operationId: listarAsignacionesTerritoriales)', () => {
        it('debe delegar en ListarAsignacionesTerritoriales con filtros y paginación', async () => {
            const query: FiltrosListadoAsignacionesTerritorialesDto = {
                cuentaEmpresaId: CUENTA_ID,
                chacraId: undefined,
                estado: EstadoAsignacionTerritorial.ACTIVA,
                limite: 10,
                desplazamiento: 20,
                ordenarPor: 'creadoEn',
                direccion: 'asc',
            };

            const respuestaEsperada = {
                datos: [lecturaBase],
                paginacion: {
                    total: 1,
                    limite: 10,
                    desplazamiento: 20,
                },
            };

            listarMock.ejecutar.mockResolvedValueOnce(respuestaEsperada);

            const resultado = await controlador.listarAsignacionesTerritoriales(
                EMPRESA_ID,
                query,
                contexto,
            );

            expect(resultado).toEqual(respuestaEsperada);
            expect(listarMock.ejecutar).toHaveBeenCalledWith(
                {
                    empresaId: EMPRESA_ID,
                    filtros: {
                        cuentaEmpresaId: CUENTA_ID,
                        chacraId: undefined,
                        estado: EstadoAsignacionTerritorial.ACTIVA,
                        limite: 10,
                        desplazamiento: 20,
                        ordenarPor: 'creadoEn',
                        direccionOrden: 'ASC',
                    },
                },
                contexto,
            );
        });
    });

    describe('consultarAsignacionTerritorial (ACC-UC-016, operationId: consultarAsignacionTerritorial)', () => {
        it('debe devolver la asignación encontrada y fijar cabecera ETag', async () => {
            consultarMock.ejecutar.mockResolvedValueOnce(lecturaBase);

            const resultado = await controlador.consultarAsignacionTerritorial(
                EMPRESA_ID,
                ASIGNACION_ID,
                contexto,
                mockResponse,
            );

            expect(resultado).toEqual(lecturaBase);
            expect(mockResponse.setHeader).toHaveBeenCalledWith('ETag', '"1"');
            expect(consultarMock.ejecutar).toHaveBeenCalledWith(
                { asignacionId: ASIGNACION_ID, empresaId: EMPRESA_ID },
                contexto,
            );
        });
    });

    describe('inactivar y reactivar asignación (ACC-UC-014, ACC-UC-015)', () => {
        it('inactivar debe delegar en coordinador con If-Match y actualizar ETag', async () => {
            const inactivaLectura = {
                ...lecturaBase,
                estado: EstadoAsignacionTerritorial.INACTIVA,
                version: 2,
            };

            coordinadorMock.inactivarAsignacionTerritorial.mockResolvedValueOnce({
                datos: inactivaLectura,
                fueRepetido: false,
            });

            const resultado = await controlador.inactivarAsignacionTerritorial(
                EMPRESA_ID,
                ASIGNACION_ID,
                1,
                'idem-key-inact',
                contexto,
                mockResponse,
            );

            expect(resultado).toEqual(inactivaLectura);
            expect(mockResponse.setHeader).toHaveBeenCalledWith('ETag', '"2"');
            expect(coordinadorMock.inactivarAsignacionTerritorial).toHaveBeenCalledWith(
                expect.objectContaining({
                    comando: {
                        empresaId: EMPRESA_ID,
                        asignacionId: ASIGNACION_ID,
                        versionEsperada: 1,
                    },
                    claveIdempotencia: 'idem-key-inact',
                }),
            );
        });

        it('reactivar debe delegar en coordinador con If-Match y actualizar ETag', async () => {
            const reactivadaLectura = {
                ...lecturaBase,
                estado: EstadoAsignacionTerritorial.ACTIVA,
                version: 3,
            };

            coordinadorMock.reactivarAsignacionTerritorial.mockResolvedValueOnce({
                datos: reactivadaLectura,
                fueRepetido: false,
            });

            const resultado = await controlador.reactivarAsignacionTerritorial(
                EMPRESA_ID,
                ASIGNACION_ID,
                2,
                'idem-key-react',
                contexto,
                mockResponse,
            );

            expect(resultado).toEqual(reactivadaLectura);
            expect(mockResponse.setHeader).toHaveBeenCalledWith('ETag', '"3"');
            expect(coordinadorMock.reactivarAsignacionTerritorial).toHaveBeenCalledWith(
                expect.objectContaining({
                    comando: {
                        empresaId: EMPRESA_ID,
                        asignacionId: ASIGNACION_ID,
                        versionEsperada: 2,
                    },
                    claveIdempotencia: 'idem-key-react',
                }),
            );
        });
    });

    describe('Validaciones de DTOs', () => {
        it('SolicitudAsignacionTerritorialDto debe rechazar campos que no sean UUID', async () => {
            const dtoInvalido = plainToInstance(SolicitudAsignacionTerritorialDto, {
                cuentaEmpresaId: 'no-es-uuid',
                chacraId: '',
            });

            const errores = await validate(dtoInvalido);
            expect(errores.length).toBeGreaterThanOrEqual(2);
        });

        it('SolicitudAsignacionTerritorialDto debe aceptar UUIDs válidos', async () => {
            const dtoValido = plainToInstance(SolicitudAsignacionTerritorialDto, {
                cuentaEmpresaId: CUENTA_ID,
                chacraId: CHACRA_ID,
            });

            const errores = await validate(dtoValido);
            expect(errores.length).toBe(0);
        });

        it('FiltrosListadoAsignacionesTerritorialesDto valida límites, orden y dirección', async () => {
            const queryInvalida = plainToInstance(FiltrosListadoAsignacionesTerritorialesDto, {
                limite: 150,
                desplazamiento: -1,
                ordenarPor: 'campo_inexistente',
                direccion: 'lateral',
            });

            const errores = await validate(queryInvalida);
            expect(errores.length).toBe(4);
        });
    });
});
