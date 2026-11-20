import { RegistrarObservacionCasoDeUso } from '../../aplicacion/comandos/registrar-observacion.caso-de-uso';
import { AdjuntarEvidenciaCasoDeUso } from '../../aplicacion/comandos/adjuntar-evidencia.caso-de-uso';
import { CorregirObservacionCasoDeUso } from '../../aplicacion/comandos/corregir-observacion.caso-de-uso';
import { AnularObservacionCasoDeUso } from '../../aplicacion/comandos/anular-observacion.caso-de-uso';
import {
    RepositorioObservaciones,
    RepositorioTiposObservacion,
    TipoObservacion,
    Observacion,
    UrgenciaObservacion,
    EstadoObservacion,
    ErrorAccesoDenegado,
    ErrorCatalogoInactivo,
    ErrorUbicacionInconsistente,
    ErrorEvidenciaInvalida,
    ErrorVersionConflicto,
} from '../../dominio';
import {
    ServicioTerritorioObservacionesPuerto,
    ServicioArchivosObservacionesPuerto,
    VerificadorEmpleadoObservadorPuerto,
} from '../../aplicacion/puertos';
import { ContextoSolicitud, GeneradorIdentificadores, Reloj } from '../../../../comun/aplicacion';

describe('Casos de Uso de Observaciones (OBS-UC-006, OBS-UC-008, OBS-UC-011)', () => {
    let repoObs: jest.Mocked<RepositorioObservaciones>;
    let repoTipos: jest.Mocked<RepositorioTiposObservacion>;
    let servicioTerritorio: jest.Mocked<ServicioTerritorioObservacionesPuerto>;
    let servicioArchivos: jest.Mocked<ServicioArchivosObservacionesPuerto>;
    let verificadorEmpleado: jest.Mocked<VerificadorEmpleadoObservadorPuerto>;
    let generadorId: jest.Mocked<GeneradorIdentificadores>;
    let reloj: jest.Mocked<Reloj>;

    const ahora = new Date('2026-11-20T10:00:00Z');
    const empresaId = '019349c8-0000-7000-8000-000000000001';
    const cuentaAdminId = '019349c8-0000-7000-8000-000000000010';
    const cuentaCapatazId = '019349c8-0000-7000-8000-000000000020';
    const tipoActivoId = '019349c8-0000-7000-8000-000000000101';
    const chacraId = '019349c8-0000-7000-8000-000000000201';
    const loteId = '019349c8-0000-7000-8000-000000000202';

    const contextoAdmin: ContextoSolicitud = {
        solicitudId: 'sol-1',
        actorId: cuentaAdminId,
        cuentaEmpresaId: cuentaAdminId,
        empresaId,
        roles: ['ADMINISTRADOR'],
        permisos: ['OBS-UC-001', 'OBS-UC-006', 'OBS-UC-008', 'OBS-UC-010', 'OBS-UC-011'],
    };

    const contextoCapataz: ContextoSolicitud = {
        solicitudId: 'sol-2',
        actorId: cuentaCapatazId,
        cuentaEmpresaId: cuentaCapatazId,
        empresaId,
        roles: ['CAPATAZ'],
        permisos: ['OBS-UC-006', 'OBS-UC-008', 'OBS-UC-010'],
    };

    beforeEach(() => {
        repoObs = {
            guardar: jest.fn().mockResolvedValue(undefined),
            obtenerPorId: jest.fn(),
        };

        repoTipos = {
            guardar: jest.fn().mockResolvedValue(undefined),
            obtenerPorId: jest.fn(),
            buscarPorNombre: jest.fn(),
            listarPorEmpresa: jest.fn(),
        };

        servicioTerritorio = {
            validarChacraPerteneceAEmpresa: jest.fn().mockResolvedValue(true),
            validarLotePerteneceAChacra: jest.fn().mockResolvedValue(true),
            validarLotePerteneceAEmpresa: jest.fn().mockResolvedValue(true),
        };

        servicioArchivos = {
            validarArchivoPerteneceAEmpresa: jest.fn().mockResolvedValue(true),
        };

        verificadorEmpleado = {
            verificarEmpleadoActivo: jest.fn().mockResolvedValue(true),
        };

        generadorId = {
            generar: jest.fn().mockReturnValue('019349c8-0000-7000-8000-000000000999'),
        };

        reloj = {
            ahora: jest.fn().mockReturnValue(ahora),
        };
    });

    describe('RegistrarObservacionCasoDeUso (OBS-UC-006)', () => {
        it('debe registrar observación exitosamente con Capataz autorizado', async () => {
            const tipo = TipoObservacion.crear({
                id: tipoActivoId,
                empresaId,
                nombre: 'Plaga',
            });
            repoTipos.obtenerPorId.mockResolvedValue(tipo);

            const casoDeUso = new RegistrarObservacionCasoDeUso(
                repoObs,
                repoTipos,
                servicioTerritorio,
                servicioArchivos,
                verificadorEmpleado,
                generadorId,
                reloj,
            );

            const resultado = await casoDeUso.ejecutar(
                {
                    tipoObservacionId: tipoActivoId,
                    nota: 'Se observa oruga en hojas tiernas',
                    urgencia: UrgenciaObservacion.MEDIA,
                    momentoObservado: ahora,
                    chacraId,
                    loteId,
                },
                contextoCapataz,
            );

            expect(resultado.id).toBe('019349c8-0000-7000-8000-000000000999');
            expect(resultado.estado).toBe(EstadoObservacion.REGISTRADA);
            expect(resultado.chacraId).toBe(chacraId);
            expect(resultado.loteId).toBe(loteId);
            expect(repoObs.guardar).toHaveBeenCalled();
        });

        it('debe rechazar registrar con tipo inactivo (OBS-BR-007)', async () => {
            const tipo = TipoObservacion.crear({
                id: tipoActivoId,
                empresaId,
                nombre: 'Plaga vieja',
            });
            tipo.inactivar();
            repoTipos.obtenerPorId.mockResolvedValue(tipo);

            const casoDeUso = new RegistrarObservacionCasoDeUso(
                repoObs,
                repoTipos,
                servicioTerritorio,
                servicioArchivos,
                verificadorEmpleado,
                generadorId,
                reloj,
            );

            await expect(
                casoDeUso.ejecutar(
                    {
                        tipoObservacionId: tipoActivoId,
                        nota: 'Falla',
                        urgencia: UrgenciaObservacion.BAJA,
                        momentoObservado: ahora,
                        ubicacionDescripcion: 'Lado sur',
                    },
                    contextoCapataz,
                ),
            ).rejects.toThrow(ErrorCatalogoInactivo);
        });

        it('debe rechazar si el lote no pertenece a la chacra (OBS-BR-009)', async () => {
            const tipo = TipoObservacion.crear({
                id: tipoActivoId,
                empresaId,
                nombre: 'Plaga',
            });
            repoTipos.obtenerPorId.mockResolvedValue(tipo);
            servicioTerritorio.validarLotePerteneceAChacra.mockResolvedValue(false);

            const casoDeUso = new RegistrarObservacionCasoDeUso(
                repoObs,
                repoTipos,
                servicioTerritorio,
                servicioArchivos,
                verificadorEmpleado,
                generadorId,
                reloj,
            );

            await expect(
                casoDeUso.ejecutar(
                    {
                        tipoObservacionId: tipoActivoId,
                        nota: 'Incompatible',
                        urgencia: UrgenciaObservacion.MEDIA,
                        momentoObservado: ahora,
                        chacraId,
                        loteId,
                    },
                    contextoCapataz,
                ),
            ).rejects.toThrow(ErrorUbicacionInconsistente);
        });
    });

    describe('AdjuntarEvidenciaCasoDeUso (OBS-UC-008)', () => {
        it('debe adjuntar evidencia a una observación existente', async () => {
            const obs = Observacion.registrar({
                id: '019349c8-0000-7000-8000-000000000300',
                empresaId,
                tipoObservacionId: tipoActivoId,
                nota: 'Observación base',
                urgencia: UrgenciaObservacion.MEDIA,
                observadoEn: ahora,
                registradoPorCuentaId: cuentaCapatazId,
                ubicacionDescripcion: 'Sector 3',
            });
            repoObs.obtenerPorId.mockResolvedValue(obs);

            const casoDeUso = new AdjuntarEvidenciaCasoDeUso(repoObs, servicioArchivos, generadorId, reloj);

            const res = await casoDeUso.ejecutar(
                {
                    observacionId: obs.id,
                    archivoId: '019349c8-0000-7000-8000-000000000401',
                    descripcion: 'Foto aérea',
                },
                contextoCapataz,
            );

            expect(res.archivoId).toBe('019349c8-0000-7000-8000-000000000401');
            expect(res.descripcion).toBe('Foto aérea');
            expect(obs.evidencias).toHaveLength(1);
            expect(repoObs.guardar).toHaveBeenCalledWith(obs);
        });

        it('debe rechazar archivo que no pertenece a la empresa (OBS-BR-013)', async () => {
            const obs = Observacion.registrar({
                id: '019349c8-0000-7000-8000-000000000300',
                empresaId,
                tipoObservacionId: tipoActivoId,
                nota: 'Observación base',
                urgencia: UrgenciaObservacion.MEDIA,
                observadoEn: ahora,
                registradoPorCuentaId: cuentaCapatazId,
                ubicacionDescripcion: 'Sector 3',
            });
            repoObs.obtenerPorId.mockResolvedValue(obs);
            servicioArchivos.validarArchivoPerteneceAEmpresa.mockResolvedValue(false);

            const casoDeUso = new AdjuntarEvidenciaCasoDeUso(repoObs, servicioArchivos, generadorId, reloj);

            await expect(
                casoDeUso.ejecutar(
                    {
                        observacionId: obs.id,
                        archivoId: '019349c8-0000-7000-8000-000000000402',
                    },
                    contextoCapataz,
                ),
            ).rejects.toThrow(ErrorEvidenciaInvalida);
        });
    });

    describe('CorregirObservacionCasoDeUso (OBS-UC-011)', () => {
        it('debe permitir corregir observación a Administrador con versión concurrente válida', async () => {
            const obs = Observacion.registrar({
                id: '019349c8-0000-7000-8000-000000000300',
                empresaId,
                tipoObservacionId: tipoActivoId,
                nota: 'Nota original',
                urgencia: UrgenciaObservacion.MEDIA,
                observadoEn: ahora,
                registradoPorCuentaId: cuentaAdminId,
                ubicacionDescripcion: 'Ubicación 1',
            });
            repoObs.obtenerPorId.mockResolvedValue(obs);

            const casoDeUso = new CorregirObservacionCasoDeUso(repoObs, servicioTerritorio, reloj);

            const res = await casoDeUso.ejecutar(
                {
                    id: obs.id,
                    motivo: 'Rectificación de nota y urgencia',
                    nota: 'Nota corregida',
                    urgencia: UrgenciaObservacion.ALTA,
                    ifMatchVersion: 1,
                },
                contextoAdmin,
            );

            expect(res.nota).toBe('Nota corregida');
            expect(res.urgencia).toBe(UrgenciaObservacion.ALTA);
            expect(res.version).toBe(2);
            expect(repoObs.guardar).toHaveBeenCalled();
        });

        it('debe rechazar corrección solicitada por Capataz sin permiso OBS-UC-011', async () => {
            const casoDeUso = new CorregirObservacionCasoDeUso(repoObs, servicioTerritorio, reloj);

            await expect(
                casoDeUso.ejecutar(
                    {
                        id: '019349c8-0000-7000-8000-000000000300',
                        motivo: 'Corrección no autorizada',
                        nota: 'Nueva nota',
                    },
                    contextoCapataz,
                ),
            ).rejects.toThrow(ErrorAccesoDenegado);
        });

        it('debe fallar si hay conflicto de concurrencia optimista (D-04)', async () => {
            const obs = Observacion.registrar({
                id: '019349c8-0000-7000-8000-000000000300',
                empresaId,
                tipoObservacionId: tipoActivoId,
                nota: 'Nota original',
                urgencia: UrgenciaObservacion.MEDIA,
                observadoEn: ahora,
                registradoPorCuentaId: cuentaAdminId,
                ubicacionDescripcion: 'Ubicación 1',
            });
            repoObs.obtenerPorId.mockResolvedValue(obs);

            const casoDeUso = new CorregirObservacionCasoDeUso(repoObs, servicioTerritorio, reloj);

            await expect(
                casoDeUso.ejecutar(
                    {
                        id: obs.id,
                        motivo: 'Corrección con versión vieja',
                        ifMatchVersion: 99,
                    },
                    contextoAdmin,
                ),
            ).rejects.toThrow(ErrorVersionConflicto);
        });
    });

    describe('AnularObservacionCasoDeUso (OBS-UC-011)', () => {
        it('debe anular la observación exigiendo motivo obligatorio', async () => {
            const obs = Observacion.registrar({
                id: '019349c8-0000-7000-8000-000000000300',
                empresaId,
                tipoObservacionId: tipoActivoId,
                nota: 'Nota original',
                urgencia: UrgenciaObservacion.MEDIA,
                observadoEn: ahora,
                registradoPorCuentaId: cuentaAdminId,
                ubicacionDescripcion: 'Ubicación 1',
            });
            repoObs.obtenerPorId.mockResolvedValue(obs);

            const casoDeUso = new AnularObservacionCasoDeUso(repoObs, reloj);

            const res = await casoDeUso.ejecutar(
                {
                    id: obs.id,
                    motivo: 'Observación duplicada por error operativo',
                    ifMatchVersion: 1,
                },
                contextoAdmin,
            );

            expect(res.estado).toBe(EstadoObservacion.ANULADA);
            expect(res.version).toBe(2);
            expect(repoObs.guardar).toHaveBeenCalled();
        });
    });
});
