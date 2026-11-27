import { ContextoSolicitud, GeneradorIdentificadores, Reloj } from '../../../../comun/aplicacion';
import {
    CrearTipoObservacionCasoDeUso,
    ModificarTipoObservacionCasoDeUso,
    RegistrarObservacionCasoDeUso,
    AdjuntarEvidenciaCasoDeUso,
    CorregirObservacionCasoDeUso,
    ListarObservacionesCasoDeUso,
    ConsultarObservacionCasoDeUso,
} from '../../aplicacion';
import {
    TipoObservacion,
    Observacion,
    UrgenciaObservacion,
    EstadoObservacion,
    EstadoTipoObservacion,
    RepositorioTiposObservacion,
    RepositorioObservaciones,
    ErrorAccesoDenegado,
    ErrorUbicacionInconsistente,
    ErrorEvidenciaInvalida,
    ErrorCorreccionInvalida,
} from '../../dominio';
import {
    ConsultaObservacionesPuerto,
    ServicioTerritorioObservacionesPuerto,
    ServicioArchivosObservacionesPuerto,
    VerificadorEmpleadoObservadorPuerto,
    FiltroListarObservaciones,
    RespuestaPaginada,
} from '../../aplicacion/puertos';
import { ObservacionResumenLectura, ObservacionDetalleLectura } from '../../aplicacion/modelos-lectura';

class RepositorioTiposAceptacion implements RepositorioTiposObservacion {
    public tipos = new Map<string, TipoObservacion>();

    async guardar(tipo: TipoObservacion): Promise<void> {
        this.tipos.set(tipo.id, tipo);
    }

    async obtenerPorId(id: string, empresaId: string): Promise<TipoObservacion | null> {
        const t = this.tipos.get(id);
        if (t && t.empresaId === empresaId) {
            return t;
        }
        return null;
    }

    async buscarPorNombre(nombre: string, empresaId: string): Promise<TipoObservacion | null> {
        for (const t of this.tipos.values()) {
            if (t.empresaId === empresaId && t.nombre.toLowerCase() === nombre.trim().toLowerCase()) {
                return t;
            }
        }
        return null;
    }

    async listarPorEmpresa(empresaId: string, soloActivos = false): Promise<TipoObservacion[]> {
        const resultado: TipoObservacion[] = [];
        for (const t of this.tipos.values()) {
            if (t.empresaId === empresaId) {
                if (!soloActivos || t.estaActivo()) {
                    resultado.push(t);
                }
            }
        }
        return resultado;
    }
}

class RepositorioObservacionesAceptacion implements RepositorioObservaciones {
    public observaciones = new Map<string, Observacion>();

    async guardar(observacion: Observacion): Promise<void> {
        this.observaciones.set(observacion.id, observacion);
    }

    async obtenerPorId(id: string, empresaId: string): Promise<Observacion | null> {
        const o = this.observaciones.get(id);
        if (o && o.empresaId === empresaId) {
            return o;
        }
        return null;
    }
}

class ConsultaObservacionesAceptacion implements ConsultaObservacionesPuerto {
    constructor(
        private readonly repoObs: RepositorioObservacionesAceptacion,
        private readonly repoTipos: RepositorioTiposAceptacion,
    ) {}

    async listar(empresaId: string, filtro: FiltroListarObservaciones): Promise<RespuestaPaginada<ObservacionResumenLectura>> {
        const todos: ObservacionResumenLectura[] = [];

        for (const obs of this.repoObs.observaciones.values()) {
            if (obs.empresaId !== empresaId) continue;
            if (filtro.urgencia && obs.urgencia !== filtro.urgencia) continue;
            if (filtro.estado && obs.estado !== filtro.estado) continue;
            if (filtro.tipoObservacionId && obs.tipoObservacionId !== filtro.tipoObservacionId) continue;
            if (filtro.chacraId && obs.chacraId !== filtro.chacraId) continue;
            if (filtro.loteId && obs.loteId !== filtro.loteId) continue;

            const tipo = this.repoTipos.tipos.get(obs.tipoObservacionId);

            todos.push({
                id: obs.id,
                empresaId: obs.empresaId,
                tipoObservacionId: obs.tipoObservacionId,
                tipoObservacionNombre: tipo?.nombre ?? '',
                nota: obs.nota,
                urgencia: obs.urgencia,
                estado: obs.estado,
                momentoObservado: obs.observadoEn,
                chacraId: obs.chacraId,
                loteId: obs.loteId,
                implantacionId: obs.implantacionId,
                cantidadEvidencias: obs.evidencias.length,
                creadoEn: obs.creadoEn,
                version: obs.version,
            });
        }

        return {
            elementos: todos,
            total: todos.length,
            limite: filtro.limite ?? 20,
            desplazamiento: filtro.desplazamiento ?? 0,
        };
    }

    async consultarPorId(empresaId: string, id: string): Promise<ObservacionDetalleLectura | null> {
        const obs = await this.repoObs.obtenerPorId(id, empresaId);
        if (!obs) return null;

        const tipo = this.repoTipos.tipos.get(obs.tipoObservacionId);

        return {
            id: obs.id,
            empresaId: obs.empresaId,
            tipoObservacionId: obs.tipoObservacionId,
            tipoObservacionNombre: tipo?.nombre ?? '',
            nota: obs.nota,
            urgencia: obs.urgencia,
            estado: obs.estado,
            momentoObservado: obs.observadoEn,
            registradoPorCuentaId: obs.registradoPorCuentaId,
            empleadoObservadorId: obs.observadoPorEmpleadoId,
            chacraId: obs.chacraId,
            loteId: obs.loteId,
            implantacionId: obs.implantacionId,
            puntoGeografico: obs.puntoGeografico
                ? { latitud: obs.puntoGeografico.latitud, longitud: obs.puntoGeografico.longitud }
                : null,
            descripcionUbicacion: obs.ubicacionDescripcion,
            periodoFenologicoId: obs.periodoFenologicoId,
            version: obs.version,
            creadoEn: obs.creadoEn,
            actualizadoEn: obs.actualizadoEn,
            evidencias: obs.evidencias.map((e) => ({
                id: e.id,
                empresaId: e.empresaId,
                observacionId: e.observacionId,
                archivoId: e.archivoId,
                descripcion: e.descripcion,
                vinculadoPorCuentaId: e.vinculadoPorCuentaId,
                vinculadoEn: e.vinculadoEn,
            })),
            historialVersiones: obs.historialVersiones.map((h) => ({
                versionAnterior: h.versionAnterior,
                motivoCambio: h.motivoCambio,
                modificadoPorCuentaId: h.modificadoPorCuentaId,
                modificadoEn: h.modificadoEn,
                snapshot: h.snapshot as unknown as Record<string, unknown>,
            })),
        };
    }
}

describe('Pruebas de Aceptación: Observaciones (Gherkin Scenarios)', () => {
    let repoTipos: RepositorioTiposAceptacion;
    let repoObs: RepositorioObservacionesAceptacion;
    let consultaObs: ConsultaObservacionesAceptacion;
    let servicioTerritorio: jest.Mocked<ServicioTerritorioObservacionesPuerto>;
    let servicioArchivos: jest.Mocked<ServicioArchivosObservacionesPuerto>;
    let verificadorEmpleado: jest.Mocked<VerificadorEmpleadoObservadorPuerto>;
    let generadorId: GeneradorIdentificadores;
    let reloj: Reloj;

    let contadorId = 1;
    const ahora = new Date('2026-11-20T10:00:00Z');
    const empresaId = '019349c8-0000-7000-8000-000000000001';
    const empresaAjenaId = '019349c8-0000-7000-8000-999999999999';
    const cuentaAdminId = '019349c8-0000-7000-8000-000000000010';
    const cuentaCapatazId = '019349c8-0000-7000-8000-000000000020';

    const contextoAdmin: ContextoSolicitud = {
        solicitudId: 'sol-admin',
        actorId: cuentaAdminId,
        cuentaEmpresaId: cuentaAdminId,
        empresaId,
        roles: ['ADMINISTRADOR'],
        permisos: ['OBS-UC-001', 'OBS-UC-006', 'OBS-UC-008', 'OBS-UC-010', 'OBS-UC-011'],
    };

    const contextoCapataz: ContextoSolicitud = {
        solicitudId: 'sol-capataz',
        actorId: cuentaCapatazId,
        cuentaEmpresaId: cuentaCapatazId,
        empresaId,
        roles: ['CAPATAZ'],
        permisos: ['OBS-UC-006', 'OBS-UC-008', 'OBS-UC-010'],
    };

    beforeEach(() => {
        contadorId = 1;
        repoTipos = new RepositorioTiposAceptacion();
        repoObs = new RepositorioObservacionesAceptacion();
        consultaObs = new ConsultaObservacionesAceptacion(repoObs, repoTipos);

        servicioTerritorio = {
            validarChacraPerteneceAEmpresa: jest.fn().mockImplementation(async (emp, ch) => {
                return emp === empresaId && ch.startsWith('chacra-valida');
            }),
            validarLotePerteneceAChacra: jest.fn().mockImplementation(async (emp, ch, l) => {
                return emp === empresaId && ch === 'chacra-valida' && l === 'lote-valido';
            }),
            validarLotePerteneceAEmpresa: jest.fn().mockImplementation(async (emp, l) => {
                return emp === empresaId && l.startsWith('lote-');
            }),
        };

        servicioArchivos = {
            validarArchivoPerteneceAEmpresa: jest.fn().mockImplementation(async (emp, arc) => {
                return emp === empresaId && !arc.includes('ajeno');
            }),
        };

        verificadorEmpleado = {
            verificarEmpleadoActivo: jest.fn().mockResolvedValue(true),
        };

        generadorId = {
            generar: () => `019349c8-0000-7000-8000-${String(contadorId++).padStart(12, '0')}`,
        };

        reloj = {
            ahora: () => ahora,
        };
    });

    describe('@OBS-UC-001 — Administrar Tipos de Observación', () => {
        it('@AC-01 Escenario: Crear un Tipo de Observación', async () => {
            const casoDeUso = new CrearTipoObservacionCasoDeUso(repoTipos, generadorId, reloj);

            const tipo = await casoDeUso.ejecutar(
                {
                    nombre: 'Corte de alambrado',
                    descripcion: 'Rotura en alambrado perimetral',
                },
                contextoAdmin,
            );

            expect(tipo.id).toBeDefined();
            expect(tipo.nombre).toBe('Corte de alambrado');
            expect(tipo.estado).toBe(EstadoTipoObservacion.ACTIVO);

            const guardado = await repoTipos.obtenerPorId(tipo.id, empresaId);
            expect(guardado).toBeDefined();
            expect(guardado?.estaActivo()).toBe(true);
        });

        it('@AC-02 Escenario: Usar un catálogo de otra Empresa', async () => {
            const tipoAjeno = TipoObservacion.crear({
                id: '019349c8-0000-7000-8000-000000000888',
                empresaId: empresaAjenaId,
                nombre: 'Tipo de otra empresa',
            });
            await repoTipos.guardar(tipoAjeno);

            const casoDeUso = new ModificarTipoObservacionCasoDeUso(repoTipos, reloj);

            await expect(
                casoDeUso.ejecutar(
                    {
                        id: tipoAjeno.id,
                        nombre: 'Intento de modificar tipo ajeno',
                    },
                    contextoAdmin,
                ),
            ).rejects.toThrow();
        });

        it('@AC-03 Escenario: Capataz sin permiso de configuración', async () => {
            const casoDeUso = new CrearTipoObservacionCasoDeUso(repoTipos, generadorId, reloj);

            await expect(
                casoDeUso.ejecutar(
                    {
                        nombre: 'Nuevo tipo',
                    },
                    contextoCapataz,
                ),
            ).rejects.toThrow(ErrorAccesoDenegado);
        });
    });

    describe('@OBS-UC-006 — Registrar una Observación', () => {
        it('@AC-01 Escenario: Registrar un caño roto fuera de una Chacra', async () => {
            const tipo = TipoObservacion.crear({
                id: '019349c8-0000-7000-8000-000000000101',
                empresaId,
                nombre: 'Fuga de agua general',
            });
            await repoTipos.guardar(tipo);

            const casoDeUso = new RegistrarObservacionCasoDeUso(
                repoObs,
                repoTipos,
                servicioTerritorio,
                servicioArchivos,
                verificadorEmpleado,
                generadorId,
                reloj,
            );

            const res = await casoDeUso.ejecutar(
                {
                    tipoObservacionId: tipo.id,
                    nota: 'Caño roto en el camino vecinal frente a bomba 2',
                    urgencia: UrgenciaObservacion.ALTA,
                    momentoObservado: ahora,
                    puntoGeografico: { latitud: -27.35, longitud: -55.85 },
                },
                contextoCapataz,
            );

            expect(res.id).toBeDefined();
            expect(res.estado).toBe(EstadoObservacion.REGISTRADA);
            expect(res.chacraId).toBeNull();
            expect(res.loteId).toBeNull();
            expect(res.puntoGeografico?.latitud).toBe(-27.35);
        });

        it('@AC-02 Escenario: Informar Lote de otra Chacra', async () => {
            const tipo = TipoObservacion.crear({
                id: '019349c8-0000-7000-8000-000000000101',
                empresaId,
                nombre: 'General',
            });
            await repoTipos.guardar(tipo);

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
                        tipoObservacionId: tipo.id,
                        nota: 'Ubicación errónea',
                        urgencia: UrgenciaObservacion.MEDIA,
                        momentoObservado: ahora,
                        chacraId: 'chacra-valida',
                        loteId: 'lote-de-otra-chacra',
                    },
                    contextoCapataz,
                ),
            ).rejects.toThrow(ErrorUbicacionInconsistente);
        });

        it('@AC-03 Escenario: Actor sin permiso', async () => {
            const contextoSinPermiso: ContextoSolicitud = {
                solicitudId: 'sol-3',
                actorId: 'user-sin-permiso',
                empresaId,
                roles: ['INVITADO'],
                permisos: [],
            };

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
                        tipoObservacionId: 'tipo-1',
                        nota: 'Intento sin permiso',
                        urgencia: UrgenciaObservacion.BAJA,
                        momentoObservado: ahora,
                        ubicacionDescripcion: 'Lote 1',
                    },
                    contextoSinPermiso,
                ),
            ).rejects.toThrow(ErrorAccesoDenegado);
        });
    });

    describe('@OBS-UC-008 — Vincular evidencias', () => {
        let obsBase: Observacion;

        beforeEach(async () => {
            obsBase = Observacion.registrar({
                id: '019349c8-0000-7000-8000-000000000200',
                empresaId,
                tipoObservacionId: '019349c8-0000-7000-8000-000000000101',
                nota: 'Observación para evidencias',
                urgencia: UrgenciaObservacion.MEDIA,
                observadoEn: ahora,
                registradoPorCuentaId: cuentaCapatazId,
                ubicacionDescripcion: 'Sector 2',
            });
            await repoObs.guardar(obsBase);
        });

        it('@AC-01 Escenario: Vincular una imagen privada', async () => {
            const casoDeUso = new AdjuntarEvidenciaCasoDeUso(repoObs, servicioArchivos, generadorId, reloj);

            const ev = await casoDeUso.ejecutar(
                {
                    observacionId: obsBase.id,
                    archivoId: '019349c8-0000-7000-8000-000000000501',
                    descripcion: 'Foto del poste caído',
                },
                contextoCapataz,
            );

            expect(ev.archivoId).toBe('019349c8-0000-7000-8000-000000000501');
            expect(obsBase.evidencias).toHaveLength(1);
        });

        it('@AC-02 Escenario: Vincular un Archivo de otra Empresa', async () => {
            const casoDeUso = new AdjuntarEvidenciaCasoDeUso(repoObs, servicioArchivos, generadorId, reloj);

            await expect(
                casoDeUso.ejecutar(
                    {
                        observacionId: obsBase.id,
                        archivoId: 'archivo-ajeno-001',
                    },
                    contextoCapataz,
                ),
            ).rejects.toThrow(ErrorEvidenciaInvalida);
        });

        it('@AC-03 Escenario: Vincular varias evidencias sin descripción', async () => {
            const casoDeUso = new AdjuntarEvidenciaCasoDeUso(repoObs, servicioArchivos, generadorId, reloj);

            await casoDeUso.ejecutar(
                {
                    observacionId: obsBase.id,
                    archivoId: '019349c8-0000-7000-8000-000000000502',
                    descripcion: null,
                },
                contextoCapataz,
            );

            await casoDeUso.ejecutar(
                {
                    observacionId: obsBase.id,
                    archivoId: '019349c8-0000-7000-8000-000000000503',
                },
                contextoCapataz,
            );

            expect(obsBase.evidencias).toHaveLength(2);
            expect(obsBase.evidencias[0].descripcion).toBeNull();
            expect(obsBase.evidencias[1].descripcion).toBeNull();
        });

        it('@AC-04 Escenario: Conservar una Observación sin evidencias', async () => {
            expect(obsBase.evidencias).toHaveLength(0);
            expect(obsBase.estado).toBe(EstadoObservacion.REGISTRADA);
        });

        it('@AC-05 Escenario: Actor sin permiso', async () => {
            const contextoSinPermiso: ContextoSolicitud = {
                solicitudId: 'sol-4',
                actorId: 'actor-sin-permiso',
                empresaId,
                roles: ['INVITADO'],
                permisos: [],
            };

            const casoDeUso = new AdjuntarEvidenciaCasoDeUso(repoObs, servicioArchivos, generadorId, reloj);

            await expect(
                casoDeUso.ejecutar(
                    {
                        observacionId: obsBase.id,
                        archivoId: '019349c8-0000-7000-8000-000000000504',
                    },
                    contextoSinPermiso,
                ),
            ).rejects.toThrow(ErrorAccesoDenegado);
        });
    });

    describe('@OBS-UC-010 — Consultar Observaciones', () => {
        beforeEach(async () => {
            const obs1 = Observacion.registrar({
                id: '019349c8-0000-7000-8000-000000000211',
                empresaId,
                tipoObservacionId: 'tipo-1',
                nota: 'Urgencia ALTA',
                urgencia: UrgenciaObservacion.ALTA,
                observadoEn: ahora,
                registradoPorCuentaId: cuentaCapatazId,
                ubicacionDescripcion: 'Lote 1',
            });
            const obs2 = Observacion.registrar({
                id: '019349c8-0000-7000-8000-000000000212',
                empresaId,
                tipoObservacionId: 'tipo-1',
                nota: 'Urgencia BAJA',
                urgencia: UrgenciaObservacion.BAJA,
                observadoEn: ahora,
                registradoPorCuentaId: cuentaCapatazId,
                ubicacionDescripcion: 'Lote 2',
            });
            await repoObs.guardar(obs1);
            await repoObs.guardar(obs2);
        });

        it('@AC-01 Escenario: Consultar Observaciones por urgencia', async () => {
            const casoDeUso = new ListarObservacionesCasoDeUso(consultaObs);

            const res = await casoDeUso.ejecutar({ urgencia: 'ALTA' }, contextoCapataz);

            expect(res.total).toBe(1);
            expect(res.elementos[0].urgencia).toBe('ALTA');
            expect(res.elementos[0].nota).toBe('Urgencia ALTA');
        });

        it('@AC-02 Escenario: Consultar referencias de otra Empresa', async () => {
            const contextoAjeno: ContextoSolicitud = {
                solicitudId: 'sol-5',
                actorId: 'user-ajeno',
                empresaId: empresaAjenaId,
                roles: ['ADMINISTRADOR'],
                permisos: ['OBS-UC-010'],
            };

            const casoDeUso = new ConsultarObservacionCasoDeUso(consultaObs);

            await expect(casoDeUso.ejecutar({ id: '019349c8-0000-7000-8000-000000000211' }, contextoAjeno)).rejects.toThrow();
        });

        it('@AC-03 Escenario: Actor sin permiso', async () => {
            const contextoSinPermiso: ContextoSolicitud = {
                solicitudId: 'sol-6',
                actorId: 'user-sin-permiso',
                empresaId,
                roles: ['INVITADO'],
                permisos: [],
            };

            const casoDeUso = new ListarObservacionesCasoDeUso(consultaObs);

            await expect(casoDeUso.ejecutar({}, contextoSinPermiso)).rejects.toThrow(ErrorAccesoDenegado);
        });
    });

    describe('@OBS-UC-011 — Corregir o anular una Observación', () => {
        let obsRegistrada: Observacion;

        beforeEach(async () => {
            obsRegistrada = Observacion.registrar({
                id: '019349c8-0000-7000-8000-000000000220',
                empresaId,
                tipoObservacionId: 'tipo-1',
                nota: 'Nota inicial con error',
                urgencia: UrgenciaObservacion.MEDIA,
                observadoEn: ahora,
                registradoPorCuentaId: cuentaAdminId,
                ubicacionDescripcion: 'Lote erróneo',
            });
            await repoObs.guardar(obsRegistrada);
        });

        it('@AC-01 Escenario: Corregir una Observación registrada', async () => {
            const casoDeUso = new CorregirObservacionCasoDeUso(repoObs, servicioTerritorio, reloj);

            const corregida = await casoDeUso.ejecutar(
                {
                    id: obsRegistrada.id,
                    motivo: 'Aclaración de la ubicación correcta en Lote 3',
                    nota: 'Nota rectificada',
                    ubicacionDescripcion: 'Lote 3',
                },
                contextoAdmin,
            );

            expect(corregida.nota).toBe('Nota rectificada');
            expect(corregida.descripcionUbicacion).toBe('Lote 3');
            expect(corregida.version).toBe(2);
            expect(corregida.historialVersiones).toHaveLength(1);
            expect(corregida.historialVersiones[0].snapshot.nota).toBe('Nota inicial con error');
        });

        it('@AC-02 Escenario: Eliminar la versión anterior', async () => {
            const casoDeUso = new CorregirObservacionCasoDeUso(repoObs, servicioTerritorio, reloj);

            await expect(
                casoDeUso.ejecutar(
                    {
                        id: obsRegistrada.id,
                        motivo: '', // Motivo inválido
                        nota: 'Intento sin motivo',
                    },
                    contextoAdmin,
                ),
            ).rejects.toThrow(ErrorCorreccionInvalida);
        });

        it('@AC-03 Escenario: Capataz sin permiso de corrección', async () => {
            const casoDeUso = new CorregirObservacionCasoDeUso(repoObs, servicioTerritorio, reloj);

            await expect(
                casoDeUso.ejecutar(
                    {
                        id: obsRegistrada.id,
                        motivo: 'Corrección no autorizada por capataz',
                        nota: 'Nueva nota',
                    },
                    contextoCapataz,
                ),
            ).rejects.toThrow(ErrorAccesoDenegado);
        });
    });
});
