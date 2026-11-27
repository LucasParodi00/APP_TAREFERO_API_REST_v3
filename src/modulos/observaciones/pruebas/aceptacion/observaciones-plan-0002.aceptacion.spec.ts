import { ContextoSolicitud, GeneradorIdentificadores, Reloj } from '../../../../comun/aplicacion';
import {
    IniciarHistorialFenologicoCasoDeUso,
    RegistrarTransicionFenologicaCasoDeUso,
    CorregirHistorialFenologicoCasoDeUso,
    ConsultarEvolucionFenologicaCasoDeUso,
    CrearProblemaSanitarioCasoDeUso,
    RegistrarDetalleSanitarioCasoDeUso,
    VincularSeguimientoSanitarioCasoDeUso,
    ListarSeguimientosSanitariosCasoDeUso,
    GenerarOrdenLaborDesdeObservacionCasoDeUso,
    ResolverObservacionCasoDeUso,
} from '../../aplicacion';
import {
    PeriodoFenologico,
    ProblemaSanitario,
    Observacion,
    EvaluacionFenologica,
    SeveridadSanitaria,
    NivelCertezaSanitaria,
    EvolucionSanitaria,
    EstadoObservacion,
    UrgenciaObservacion,
    RepositorioPeriodosFenologicos,
    RepositorioProblemasSanitarios,
    RepositorioObservaciones,
    ErrorPeriodoFenologicoSuperpuesto,
    ErrorTransicionFenologicaNoCronologica,
    ErrorCorreccionFenologicaInvalida,
    ErrorVersionConflicto,
    ErrorTransicionInvalida,
} from '../../dominio';
import {
    ProveedorContextoProductivoPuerto,
    ConsultaHistorialFenologicoPuerto,
    ConsultaProblemasSanitariosPuerto,
    ConsultaSeguimientosSanitariosPuerto,
    ConsultaObservacionesPuerto,
    ProveedorLaboresPuerto,
    ServicioArchivosObservacionesPuerto,
} from '../../aplicacion/puertos';
import {
    EvolucionFenologicaLectura,
    PeriodoFenologicoLectura,
    ProblemaSanitarioLectura,
    SeguimientoSanitarioLectura,
    ObservacionDetalleLectura,
} from '../../aplicacion/modelos-lectura';

// Mocks y Repositorios en memoria
class RepositorioPeriodosAceptacion implements RepositorioPeriodosFenologicos, ConsultaHistorialFenologicoPuerto {
    public periodos = new Map<string, PeriodoFenologico>();

    async guardar(periodo: PeriodoFenologico): Promise<void> {
        this.periodos.set(periodo.id, periodo);
    }

    async obtenerPorId(empresaId: string, id: string): Promise<PeriodoFenologico | null> {
        const p = this.periodos.get(id);
        if (p && p.empresaId === empresaId) {
            return p;
        }
        return null;
    }

    async buscarVigentePorImplantacion(empresaId: string, implantacionId: string): Promise<PeriodoFenologico | null> {
        for (const p of this.periodos.values()) {
            if (p.empresaId === empresaId && p.implantacionId === implantacionId && p.esVigente()) {
                return p;
            }
        }
        return null;
    }

    async listarPorImplantacion(empresaId: string, implantacionId: string): Promise<PeriodoFenologico[]> {
        const resultado: PeriodoFenologico[] = [];
        for (const p of this.periodos.values()) {
            if (p.empresaId === empresaId && p.implantacionId === implantacionId) {
                resultado.push(p);
            }
        }
        return resultado.sort((a, b) => new Date(a.fechaInicio).getTime() - new Date(b.fechaInicio).getTime());
    }

    async consultarEvolucion(empresaId: string, implantacionId: string): Promise<EvolucionFenologicaLectura> {
        const todos = await this.listarPorImplantacion(empresaId, implantacionId);
        const vigente = todos.find((p) => p.esVigente());
        const historicos = todos.filter((p) => !p.esVigente());

        return {
            implantacionId,
            periodoVigente: vigente ? this.mapear(vigente) : null,
            periodos: historicos.map((p) => this.mapear(p)),
        };
    }

    async consultarPorId(empresaId: string, id: string): Promise<PeriodoFenologicoLectura | null> {
        const p = await this.obtenerPorId(empresaId, id);
        return p ? this.mapear(p) : null;
    }

    private mapear(p: PeriodoFenologico): PeriodoFenologicoLectura {
        return {
            id: p.id,
            implantacionId: p.implantacionId,
            estadoFenologicoId: p.estadoFenologicoId,
            fechaInicio: p.fechaInicio,
            fechaFin: p.fechaFin,
            nota: p.nota,
            evaluacion: p.evaluacion,
            esVigente: p.esVigente(),
            version: p.version,
            creadoEn: p.creadoEn,
        };
    }
}

class RepositorioProblemasAceptacion implements RepositorioProblemasSanitarios, ConsultaProblemasSanitariosPuerto {
    public problemas = new Map<string, ProblemaSanitario>();

    async guardar(p: ProblemaSanitario): Promise<void> {
        this.problemas.set(p.id, p);
    }

    async obtenerPorId(empresaId: string, id: string): Promise<ProblemaSanitario | null> {
        const p = this.problemas.get(id);
        if (p && p.empresaId === empresaId) {
            return p;
        }
        return null;
    }

    async buscarPorNombre(empresaId: string, nombre: string): Promise<ProblemaSanitario | null> {
        for (const p of this.problemas.values()) {
            if (p.empresaId === empresaId && p.nombre.toLowerCase() === nombre.trim().toLowerCase()) {
                return p;
            }
        }
        return null;
    }

    async listarPorEmpresa(empresaId: string): Promise<ProblemaSanitario[]> {
        const lista: ProblemaSanitario[] = [];
        for (const p of this.problemas.values()) {
            if (p.empresaId === empresaId) {
                lista.push(p);
            }
        }
        return lista;
    }

    async contarPorEmpresa(empresaId: string): Promise<number> {
        return (await this.listarPorEmpresa(empresaId)).length;
    }

    async listar(empresaId: string) {
        const lista = await this.listarPorEmpresa(empresaId);
        return {
            elementos: lista.map((p) => ({
                id: p.id,
                empresaId: p.empresaId,
                nombre: p.nombre,
                descripcion: p.descripcion,
                cultivoIds: [...p.cultivoIds],
                estado: p.esActivo() ? ('ACTIVO' as const) : ('INACTIVO' as const),
                creadoEn: p.creadoEn,
                actualizadoEn: p.actualizadoEn,
            })),
            total: lista.length,
            limite: 100,
            desplazamiento: 0,
        };
    }

    async consultarPorId(empresaId: string, id: string): Promise<ProblemaSanitarioLectura | null> {
        const p = await this.obtenerPorId(empresaId, id);
        if (!p) return null;
        return {
            id: p.id,
            empresaId: p.empresaId,
            nombre: p.nombre,
            descripcion: p.descripcion,
            cultivoIds: [...p.cultivoIds],
            estado: p.esActivo() ? 'ACTIVO' : 'INACTIVO',
            creadoEn: p.creadoEn,
            actualizadoEn: p.actualizadoEn,
        };
    }
}

class RepositorioObservacionesAceptacion
    implements RepositorioObservaciones, ConsultaObservacionesPuerto, ConsultaSeguimientosSanitariosPuerto
{
    public observaciones = new Map<string, Observacion>();

    async guardar(obs: Observacion): Promise<void> {
        this.observaciones.set(obs.id, obs);
    }

    async obtenerPorId(id: string, empresaId: string): Promise<Observacion | null> {
        const obs = this.observaciones.get(id);
        if (obs && obs.empresaId === empresaId) {
            return obs;
        }
        return null;
    }

    async listar(empresaId: string) {
        return { elementos: [], total: 0, limite: 10, desplazamiento: 0 };
    }

    async consultarPorId(empresaId: string, id: string): Promise<ObservacionDetalleLectura | null> {
        const obs = await this.obtenerPorId(id, empresaId);
        if (!obs) return null;
        return {
            id: obs.id,
            empresaId: obs.empresaId,
            tipoObservacionId: obs.tipoObservacionId,
            tipoObservacionNombre: 'Tipo Observación',
            nota: obs.nota,
            urgencia: obs.urgencia,
            estado: obs.estado,
            momentoObservado: obs.observadoEn,
            registradoPorCuentaId: obs.registradoPorCuentaId,
            empleadoObservadorId: obs.observadoPorEmpleadoId,
            chacraId: obs.chacraId,
            loteId: obs.loteId,
            implantacionId: obs.implantacionId,
            puntoGeografico: obs.puntoGeografico,
            descripcionUbicacion: obs.ubicacionDescripcion,
            periodoFenologicoId: obs.periodoFenologicoId,
            historialVersiones: [],
            evidencias: obs.evidencias.map((e) => ({
                id: e.id,
                empresaId: e.empresaId,
                observacionId: e.observacionId,
                archivoId: e.archivoId,
                descripcion: e.descripcion,
                vinculadoPorCuentaId: e.vinculadoPorCuentaId,
                vinculadoEn: e.vinculadoEn,
            })),
            detalleSanitario: obs.detalleSanitario
                ? {
                      sintomas: obs.detalleSanitario.sintomas,
                      problemaSanitarioId: obs.detalleSanitario.problemaSanitarioId,
                      problemaSanitarioNombre: null,
                      severidad: obs.detalleSanitario.severidad,
                      nivelCerteza: obs.detalleSanitario.nivelCerteza,
                      cantidadPlantasAfectadas: obs.detalleSanitario.cantidadPlantasAfectadas,
                      porcentajeAfectado: obs.detalleSanitario.porcentajeAfectado,
                      superficieAfectadaHectareas: obs.detalleSanitario.superficieAfectadaHectareas,
                      confirmadoPorCuentaId: obs.detalleSanitario.confirmadoPorCuentaId,
                      confirmadoEn: obs.detalleSanitario.confirmadoEn,
                  }
                : null,
            motivoResolucion: obs.motivoResolucion,
            seguimientos: obs.seguimientos.map((s) => ({
                id: s.id,
                observacionId: s.observacionId,
                fechaHora: s.fechaHora,
                evaluacion: s.evaluacion,
                evolucion: s.evolucion,
                registradoPorCuentaId: s.registradoPorCuentaId,
                archivoIds: [...s.archivoIds],
                creadoEn: s.creadoEn,
            })),
            version: obs.version,
            creadoEn: obs.creadoEn,
            actualizadoEn: obs.actualizadoEn,
        };
    }

    async listarPorObservacion(empresaId: string, observacionId: string): Promise<SeguimientoSanitarioLectura[]> {
        const obs = await this.obtenerPorId(observacionId, empresaId);
        if (!obs) return [];
        return obs.seguimientos.map((s) => ({
            id: s.id,
            observacionId: s.observacionId,
            fechaHora: s.fechaHora,
            evaluacion: s.evaluacion,
            evolucion: s.evolucion,
            registradoPorCuentaId: s.registradoPorCuentaId,
            archivoIds: [...s.archivoIds],
            creadoEn: s.creadoEn,
        }));
    }
}

describe('Pruebas de Aceptación BDD — PLAN-OBS-0002 (Fenología, Sanidad y Órdenes)', () => {
    const empresaId = '019349c8-0000-7000-8000-000000000001';
    const implantacionId = '019349c8-0000-7000-8000-000000000020';
    const estadoFenologicoSiembra = '019349c8-0000-7000-8000-000000000030';
    const estadoFenologicoBrotacion = '019349c8-0000-7000-8000-000000000031';
    const cultivoId = '019349c8-0000-7000-8000-000000000040';

    let repoPeriodos: RepositorioPeriodosAceptacion;
    let repoProblemas: RepositorioProblemasAceptacion;
    let repoObs: RepositorioObservacionesAceptacion;
    let proveedorContexto: ProveedorContextoProductivoPuerto;
    let proveedorLabores: ProveedorLaboresPuerto;
    let servicioArchivos: ServicioArchivosObservacionesPuerto;
    let generadorId: GeneradorIdentificadores;
    let reloj: Reloj;
    let contadorId = 1;

    const contextoUsuario: ContextoSolicitud = {
        solicitudId: 'sol-usr-1',
        empresaId,
        actorId: '019349c8-0000-7000-8000-000000000099',
        roles: ['ADMINISTRADOR'],
        permisos: [
            'OBS-UC-002',
            'OBS-UC-003',
            'OBS-UC-004',
            'OBS-UC-005',
            'OBS-UC-006',
            'OBS-UC-007',
            'OBS-UC-009',
            'OBS-UC-012',
            'OBS-UC-013',
        ],
    };

    beforeEach(() => {
        repoPeriodos = new RepositorioPeriodosAceptacion();
        repoProblemas = new RepositorioProblemasAceptacion();
        repoObs = new RepositorioObservacionesAceptacion();
        generadorId = {
            generar: () => `id-${contadorId++}`,
        };
        reloj = {
            ahora: () => new Date('2026-11-25T10:00:00Z'),
        };

        proveedorContexto = {
            validarEstadoFenologico: async (_emp, estadoId) => ({
                valido: [estadoFenologicoSiembra, estadoFenologicoBrotacion].includes(estadoId),
                cultivoId,
            }),
            obtenerCultivoDeImplantacion: async () => cultivoId,
            obtenerNombreEstadoFenologico: async () => 'Estado Valido',
            validarImplantacionPerteneceAEmpresa: async (_emp, impId) => impId === implantacionId,
        };

        proveedorLabores = {
            generarOrdenLabor: async (datos) => ({
                ordenId: 'ord-gen-100',
                numeroOrden: 'ORD-GEN-100',
                observacionId: datos.observacionId,
                prioridad: 'ALTA',
                campaniaId: 'camp-1',
                estado: 'PLANIFICADA',
            }),
        };

        servicioArchivos = {
            validarArchivoPerteneceAEmpresa: async () => true,
        };
    });

    describe('Característica: Historial Fenológico (OBS-UC-002, OBS-UC-003, OBS-UC-004, OBS-UC-005)', () => {
        let iniciarHistorialCasoUso: IniciarHistorialFenologicoCasoDeUso;
        let transicionCasoUso: RegistrarTransicionFenologicaCasoDeUso;
        let corregirHistorialCasoUso: CorregirHistorialFenologicoCasoDeUso;
        let consultarEvolucionCasoUso: ConsultarEvolucionFenologicaCasoDeUso;

        beforeEach(() => {
            iniciarHistorialCasoUso = new IniciarHistorialFenologicoCasoDeUso(
                repoPeriodos,
                proveedorContexto,
                generadorId,
                reloj,
            );
            transicionCasoUso = new RegistrarTransicionFenologicaCasoDeUso(repoPeriodos, proveedorContexto, generadorId, reloj);
            corregirHistorialCasoUso = new CorregirHistorialFenologicoCasoDeUso(repoPeriodos, proveedorContexto, reloj);
            consultarEvolucionCasoUso = new ConsultarEvolucionFenologicaCasoDeUso(repoPeriodos, proveedorContexto);
        });

        it('Escenario: Inicio de ciclo fenológico con período vigente único (OBS-UC-002, OBS-BR-001)', async () => {
            // Dado que la implantación no tiene período fenológico activo
            // Cuando el usuario inicia el historial fenológico en estado siembra
            const periodo = await iniciarHistorialCasoUso.ejecutar(
                {
                    implantacionId,
                    estadoFenologicoId: estadoFenologicoSiembra,
                    fechaInicio: '2026-11-01',
                    evaluacion: EvaluacionFenologica.ESPERADA,
                    nota: 'Siembra en condiciones óptimas',
                },
                contextoUsuario,
            );

            // Entonces se crea el período como vigente
            expect(periodo.esVigente).toBe(true);
            expect(periodo.fechaFin).toBeNull();
            expect(periodo.estadoFenologicoId).toBe(estadoFenologicoSiembra);

            // Y un nuevo intento de inicio rechaza por superposición de período vigente
            await expect(
                iniciarHistorialCasoUso.ejecutar(
                    {
                        implantacionId,
                        estadoFenologicoId: estadoFenologicoSiembra,
                        fechaInicio: '2026-11-05',
                    },
                    contextoUsuario,
                ),
            ).rejects.toThrow(ErrorPeriodoFenologicoSuperpuesto);
        });

        it('Escenario: Transición fenológica cronológica cerrando el período previo (OBS-UC-003, OBS-BR-002, OBS-BR-003)', async () => {
            // Dado un historial iniciado en fecha 2026-11-01
            await iniciarHistorialCasoUso.ejecutar(
                {
                    implantacionId,
                    estadoFenologicoId: estadoFenologicoSiembra,
                    fechaInicio: '2026-11-01',
                },
                contextoUsuario,
            );

            // Cuando se intenta registrar una transición con fecha anterior al inicio
            await expect(
                transicionCasoUso.ejecutar(
                    {
                        implantacionId,
                        nuevoEstadoFenologicoId: estadoFenologicoBrotacion,
                        fechaTransicion: '2026-10-30',
                    },
                    contextoUsuario,
                ),
            ).rejects.toThrow(ErrorTransicionFenologicaNoCronologica);

            // Cuando se registra una transición válida en fecha 2026-11-15
            const nuevoPeriodo = await transicionCasoUso.ejecutar(
                {
                    implantacionId,
                    nuevoEstadoFenologicoId: estadoFenologicoBrotacion,
                    fechaTransicion: '2026-11-15',
                    evaluacion: EvaluacionFenologica.BUENA,
                },
                contextoUsuario,
            );

            // Entonces el nuevo período queda como vigente
            expect(nuevoPeriodo.esVigente).toBe(true);
            expect(nuevoPeriodo.estadoFenologicoId).toBe(estadoFenologicoBrotacion);

            // Y el período anterior se cerró con fechaFin coincidente
            const evolucion = await consultarEvolucionCasoUso.ejecutar(implantacionId, contextoUsuario);
            expect(evolucion.periodoVigente?.id).toBe(nuevoPeriodo.id);
            expect(evolucion.periodos).toHaveLength(1);
            expect(evolucion.periodos[0].fechaFin).toBe('2026-11-15');
        });

        it('Escenario: Corrección de historial con motivo y control de concurrencia optimista (OBS-UC-004, OBS-BR-005)', async () => {
            // Dado un período fenológico existente con versión 1
            const inicial = await iniciarHistorialCasoUso.ejecutar(
                {
                    implantacionId,
                    estadoFenologicoId: estadoFenologicoSiembra,
                    fechaInicio: '2026-11-01',
                },
                contextoUsuario,
            );

            // Cuando se intenta corregir sin motivo explicativo
            await expect(
                corregirHistorialCasoUso.ejecutar(
                    {
                        periodoId: inicial.id,
                        motivo: '',
                        versionEsperada: 1,
                    },
                    contextoUsuario,
                ),
            ).rejects.toThrow(ErrorCorreccionFenologicaInvalida);

            // Cuando se intenta corregir con versión desactualizada
            await expect(
                corregirHistorialCasoUso.ejecutar(
                    {
                        periodoId: inicial.id,
                        motivo: 'Corrección con versión vieja',
                        versionEsperada: 99,
                    },
                    contextoUsuario,
                ),
            ).rejects.toThrow(ErrorVersionConflicto);

            // Cuando se corrige con motivo y versión válida
            const corregido = await corregirHistorialCasoUso.ejecutar(
                {
                    periodoId: inicial.id,
                    motivo: 'Ajuste de fecha de siembra por registro de remito',
                    fechaInicio: '2026-11-02',
                    versionEsperada: 1,
                },
                contextoUsuario,
            );

            // Entonces la versión se incrementa y se actualiza el dato
            expect(corregido.version).toBe(2);
            expect(corregido.fechaInicio).toBe('2026-11-02');
        });
    });

    describe('Característica: Sanidad, Seguimientos y Derivación a Labores (OBS-UC-007, OBS-UC-009, OBS-UC-012, OBS-UC-013)', () => {
        let crearProblemaCasoUso: CrearProblemaSanitarioCasoDeUso;
        let registrarDetalleSanitarioCasoUso: RegistrarDetalleSanitarioCasoDeUso;
        let vincularSeguimientoCasoUso: VincularSeguimientoSanitarioCasoDeUso;
        let listarSeguimientosCasoUso: ListarSeguimientosSanitariosCasoDeUso;
        let generarOrdenLaborCasoUso: GenerarOrdenLaborDesdeObservacionCasoDeUso;
        let resolverObservacionCasoUso: ResolverObservacionCasoDeUso;

        beforeEach(() => {
            crearProblemaCasoUso = new CrearProblemaSanitarioCasoDeUso(repoProblemas, generadorId, reloj);
            registrarDetalleSanitarioCasoUso = new RegistrarDetalleSanitarioCasoDeUso(
                repoObs,
                repoProblemas,
                proveedorContexto,
                repoObs,
                reloj,
            );
            vincularSeguimientoCasoUso = new VincularSeguimientoSanitarioCasoDeUso(repoObs, servicioArchivos, generadorId, reloj);
            listarSeguimientosCasoUso = new ListarSeguimientosSanitariosCasoDeUso(repoObs);
            generarOrdenLaborCasoUso = new GenerarOrdenLaborDesdeObservacionCasoDeUso(repoObs, proveedorLabores, reloj);
            resolverObservacionCasoUso = new ResolverObservacionCasoDeUso(repoObs, repoObs, reloj);
        });

        it('Escenario: Catálogo de problemas sanitarios sin duplicación por empresa (OBS-UC-007, OBS-BR-012)', async () => {
            // Cuando se crea un problema sanitario
            const problema = await crearProblemaCasoUso.ejecutar(
                {
                    nombre: 'Roya de la Yerba Mate',
                    descripcion: 'Puccinia psidii',
                    cultivoIds: [cultivoId],
                },
                contextoUsuario,
            );

            expect(problema.nombre).toBe('Roya de la Yerba Mate');

            // Entonces intentar crear otro con el mismo nombre en la empresa es rechazado
            await expect(
                crearProblemaCasoUso.ejecutar(
                    {
                        nombre: 'roya de la yerba mate',
                        cultivoIds: [cultivoId],
                    },
                    contextoUsuario,
                ),
            ).rejects.toThrow();
        });

        it('Escenario: Registro de detalle sanitario y vinculación de seguimientos evolutivos (OBS-UC-009, OBS-BR-016)', async () => {
            // Dado una observación registrada en una implantación
            const obs = Observacion.registrar({
                id: 'obs-sanitaria-1',
                empresaId,
                tipoObservacionId: 'tipo-sanidad',
                nota: 'Presencia de manchas foliares rojizas',
                urgencia: UrgenciaObservacion.ALTA,
                observadoEn: new Date('2026-11-20'),
                registradoPorCuentaId: contextoUsuario.actorId,
                implantacionId,
            });
            await repoObs.guardar(obs);

            // Cuando se incorpora el detalle sanitario
            const obsActualizada = await registrarDetalleSanitarioCasoUso.ejecutar(
                {
                    observacionId: obs.id,
                    sintomas: 'Clorosis y defoliación incipiente',
                    severidad: SeveridadSanitaria.MODERADA,
                    nivelCerteza: NivelCertezaSanitaria.CAUSA_SOSPECHADA,
                    porcentajeAfectado: 15,
                },
                contextoUsuario,
            );

            expect(obsActualizada.detalleSanitario?.sintomas).toBe('Clorosis y defoliación incipiente');
            expect(obsActualizada.detalleSanitario?.porcentajeAfectado).toBe(15);

            // Y cuando se agrega un seguimiento sanitario
            const seguimiento = await vincularSeguimientoCasoUso.ejecutar(
                {
                    observacionId: obs.id,
                    evaluacion: 'Mejoría notable tras poda sanitaria',
                    evolucion: EvolucionSanitaria.FAVORABLE,
                },
                contextoUsuario,
            );

            expect(seguimiento.evolucion).toBe(EvolucionSanitaria.FAVORABLE);

            // Entonces el listado de seguimientos contiene el registro
            const seguimientos = await listarSeguimientosCasoUso.ejecutar(obs.id, contextoUsuario);
            expect(seguimientos).toHaveLength(1);
            expect(seguimientos[0].evaluacion).toBe('Mejoría notable tras poda sanitaria');
        });

        it('Escenario: Derivación a labores idempotente y resolución auditada de la observación (OBS-UC-012, OBS-UC-013, OBS-BR-020, OBS-BR-022)', async () => {
            // Dado una observación en estado REGISTRADA
            const obs = Observacion.registrar({
                id: 'obs-para-labor-1',
                empresaId,
                tipoObservacionId: 'tipo-sanidad',
                nota: 'Ataque severo de plagas en lote norte',
                urgencia: UrgenciaObservacion.CRITICA,
                observadoEn: new Date('2026-11-24'),
                registradoPorCuentaId: contextoUsuario.actorId,
                implantacionId,
            });
            await repoObs.guardar(obs);

            // Cuando se genera la primera orden de labor
            const orden1 = await generarOrdenLaborCasoUso.ejecutar(
                {
                    observacionId: obs.id,
                    tipoLaborId: 'tipo-fumigacion',
                    descripcion: 'Aplicación urgente de fungicida',
                },
                contextoUsuario,
            );

            expect(orden1.ordenId).toBe('ord-gen-100');

            // Entonces la observación pasa a estado EN_ATENCION
            const obsEnAtencion = await repoObs.obtenerPorId(obs.id, empresaId);
            expect(obsEnAtencion?.estado).toBe(EstadoObservacion.EN_ATENCION);

            // Y si se genera una segunda orden de labor, no falla (idempotencia OBS-BR-020)
            const orden2 = await generarOrdenLaborCasoUso.ejecutar(
                {
                    observacionId: obs.id,
                    tipoLaborId: 'tipo-poda',
                    descripcion: 'Poda complementaria de ramas bajas',
                },
                contextoUsuario,
            );
            expect(orden2.ordenId).toBe('ord-gen-100');

            // Cuando se resuelve la observación con motivo de resolución
            const resuelta = await resolverObservacionCasoUso.ejecutar(
                {
                    observacionId: obs.id,
                    motivo: 'Labores ejecutadas con éxito y plaga controlada',
                    versionEsperada: obsEnAtencion?.version,
                },
                contextoUsuario,
            );

            // Entonces el estado es RESUELTA y el motivo queda auditado
            expect(resuelta.estado).toBe(EstadoObservacion.RESUELTA);
            expect(resuelta.motivoResolucion).toBe('Labores ejecutadas con éxito y plaga controlada');

            // Y no se puede volver a resolver una observación ya resuelta
            await expect(
                resolverObservacionCasoUso.ejecutar(
                    {
                        observacionId: obs.id,
                        motivo: 'Intento redundante',
                    },
                    contextoUsuario,
                ),
            ).rejects.toThrow(ErrorTransicionInvalida);
        });
    });
});
