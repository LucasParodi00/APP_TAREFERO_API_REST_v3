import { randomUUID } from 'crypto';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import {
    PrepararCampanaCasoDeUso,
    ActivarCampanaCasoDeUso,
    AmpliarAlcanceCampanaCasoDeUso,
    CerrarCampanaCasoDeUso,
    ReabrirCampanaCasoDeUso,
    FinalizarCicloProductivoCasoDeUso,
} from '../../aplicacion/comandos';
import {
    ConsultarCampanaCasoDeUso,
    ConsultarCicloProductivoCasoDeUso,
    ResolverContextoProductivoCasoDeUso,
} from '../../aplicacion/consultas';
import { RepositorioCampanas, RepositorioCiclosProductivos, RepositorioImplantaciones } from '../../dominio/repositorios';
import {
    ConsultaCampanas,
    ConsultaCiclosProductivos,
    ConsultaImplantaciones,
    ServicioLotesTerritorio,
    InformacionLoteTerritorio,
    CampanaLectura,
    CicloProductivoLectura,
    ImplantacionLectura,
    FiltrosConsultaCampanas,
} from '../../aplicacion/puertos';
import { ConsultaCultivos } from '../../aplicacion/consultas/consulta-cultivos.puerto';
import { ConsultaEstadosFenologicos } from '../../aplicacion/consultas/consulta-estados-fenologicos.puerto';
import { Campana } from '../../dominio/agregados/campana';
import { CicloProductivo } from '../../dominio/entidades/ciclo-productivo';
import { Implantacion } from '../../dominio/agregados/implantacion';
import { SuperficieHectareas, FechaImplantacion } from '../../dominio/objetos-valor';
import { EstadoCampana, EstadoCicloProductivo, EstadoImplantacion, OrigenAlcanceCampana } from '../../dominio/enumeraciones';
import { ErrorAccesoDenegado, ErrorCampanaInvalida, ErrorCicloProductivoInvalido } from '../../dominio/errores';

class DobleRepositorioCampanas implements RepositorioCampanas {
    public campanas = new Map<string, Campana>();

    guardar(campana: Campana): Promise<void> {
        this.campanas.set(campana.id.valor, campana);
        return Promise.resolve();
    }

    buscarPorId(id: IdentificadorUuid): Promise<Campana | null> {
        return Promise.resolve(this.campanas.get(id.valor) ?? null);
    }

    buscarPorIdYEmpresa(id: IdentificadorUuid, empresaId: IdentificadorUuid): Promise<Campana | null> {
        const c = this.campanas.get(id.valor);
        return Promise.resolve(c && c.empresaId.valor === empresaId.valor ? c : null);
    }

    existeNombreEnEmpresa(nombreNormalizado: string, empresaId: IdentificadorUuid): Promise<boolean> {
        for (const c of this.campanas.values()) {
            if (c.empresaId.valor === empresaId.valor && c.nombre.normalizado === nombreNormalizado) {
                return Promise.resolve(true);
            }
        }
        return Promise.resolve(false);
    }
}

class DobleRepositorioCiclos implements RepositorioCiclosProductivos {
    public ciclos = new Map<string, CicloProductivo>();

    guardar(ciclo: CicloProductivo): Promise<void> {
        this.ciclos.set(ciclo.id.valor, ciclo);
        return Promise.resolve();
    }

    buscarPorId(id: IdentificadorUuid): Promise<CicloProductivo | null> {
        return Promise.resolve(this.ciclos.get(id.valor) ?? null);
    }

    buscarActivoPorImplantacion(implantacionId: IdentificadorUuid): Promise<CicloProductivo | null> {
        for (const c of this.ciclos.values()) {
            if (c.implantacionId.valor === implantacionId.valor && c.estado === EstadoCicloProductivo.ACTIVO) {
                return Promise.resolve(c);
            }
        }
        return Promise.resolve(null);
    }

    listarPorCampana(campanaId: IdentificadorUuid): Promise<CicloProductivo[]> {
        return Promise.resolve(Array.from(this.ciclos.values()).filter((c) => c.campanaId.valor === campanaId.valor));
    }
}

class DobleRepositorioImplantaciones implements RepositorioImplantaciones {
    public implantaciones = new Map<string, Implantacion>();

    guardar(implantacion: Implantacion): Promise<void> {
        this.implantaciones.set(implantacion.id.valor, implantacion);
        return Promise.resolve();
    }

    buscarPorId(id: IdentificadorUuid): Promise<Implantacion | null> {
        return Promise.resolve(this.implantaciones.get(id.valor) ?? null);
    }

    buscarPorIdYEmpresa(id: IdentificadorUuid, empresaId: IdentificadorUuid): Promise<Implantacion | null> {
        const imp = this.implantaciones.get(id.valor);
        return Promise.resolve(imp && imp.empresaId.valor === empresaId.valor ? imp : null);
    }

    listarActivasPorLote(loteId: IdentificadorUuid, empresaId: IdentificadorUuid): Promise<Implantacion[]> {
        return Promise.resolve(
            Array.from(this.implantaciones.values()).filter(
                (i) =>
                    i.loteId.valor === loteId.valor &&
                    i.empresaId.valor === empresaId.valor &&
                    i.estado === EstadoImplantacion.ACTIVA,
            ),
        );
    }

    buscarActivaPorSector(
        loteId: IdentificadorUuid,
        sectorNormalizado: string,
        empresaId: IdentificadorUuid,
    ): Promise<Implantacion | null> {
        for (const i of this.implantaciones.values()) {
            if (
                i.loteId.valor === loteId.valor &&
                i.empresaId.valor === empresaId.valor &&
                i.estado === EstadoImplantacion.ACTIVA &&
                i.sector?.normalizado === sectorNormalizado
            ) {
                return Promise.resolve(i);
            }
        }
        return Promise.resolve(null);
    }
}

class DobleConsultaCampanas implements ConsultaCampanas {
    constructor(private readonly repo: DobleRepositorioCampanas) {}

    obtenerPorId(id: string, empresaId: string): Promise<CampanaLectura | null> {
        const c = this.repo.campanas.get(id);
        if (!c || c.empresaId.valor !== empresaId) return Promise.resolve(null);
        return Promise.resolve({
            id: c.id.valor,
            empresaId: c.empresaId.valor,
            nombre: c.nombre.valor,
            fechaInicio: c.periodo.fechaInicio,
            fechaFinTentativa: c.periodo.fechaFinTentativa,
            fechaFinReal: c.periodo.fechaFinReal ?? null,
            estado: c.estado,
            version: c.version,
            alcances: c.alcances.map((a) => ({
                id: a.id.valor,
                campanaId: c.id.valor,
                loteId: a.loteId.valor,
                implantacionId: a.implantacionId?.valor ?? null,
                origen: a.origen,
                creadoEn: new Date(),
            })),
            creadoEn: new Date(),
            actualizadoEn: new Date(),
        });
    }

    listar(filtros: FiltrosConsultaCampanas): Promise<CampanaLectura[]> {
        return Promise.resolve(
            Array.from(this.repo.campanas.values())
                .filter((c) => {
                    if (c.empresaId.valor !== filtros.empresaId) return false;
                    if (filtros.estado && (c.estado as string) !== filtros.estado) return false;
                    return true;
                })
                .map((c) => ({
                    id: c.id.valor,
                    empresaId: c.empresaId.valor,
                    nombre: c.nombre.valor,
                    fechaInicio: c.periodo.fechaInicio,
                    fechaFinTentativa: c.periodo.fechaFinTentativa,
                    fechaFinReal: c.periodo.fechaFinReal ?? null,
                    estado: c.estado,
                    version: c.version,
                    alcances: c.alcances.map((a) => ({
                        id: a.id.valor,
                        campanaId: c.id.valor,
                        loteId: a.loteId.valor,
                        implantacionId: a.implantacionId?.valor ?? null,
                        origen: a.origen,
                        creadoEn: new Date(),
                    })),
                    creadoEn: new Date(),
                    actualizadoEn: new Date(),
                })),
        );
    }
}

class DobleConsultaCiclos implements ConsultaCiclosProductivos {
    constructor(private readonly repo: DobleRepositorioCiclos) {}

    obtenerPorId(id: string): Promise<CicloProductivoLectura | null> {
        const c = this.repo.ciclos.get(id);
        if (!c) return Promise.resolve(null);
        return Promise.resolve({
            id: c.id.valor,
            campanaId: c.campanaId.valor,
            implantacionId: c.implantacionId.valor,
            loteId: c.loteId.valor,
            fechaInicio: c.fechaInicio,
            fechaFin: c.fechaFin ?? null,
            motivoFinalizacion: c.motivoFinalizacion ?? null,
            estado: c.estado,
            creadoEn: new Date(),
            actualizadoEn: new Date(),
        });
    }

    listarPorCampana(campanaId: string): Promise<CicloProductivoLectura[]> {
        return Promise.resolve(
            Array.from(this.repo.ciclos.values())
                .filter((c) => c.campanaId.valor === campanaId)
                .map((c) => ({
                    id: c.id.valor,
                    campanaId: c.campanaId.valor,
                    implantacionId: c.implantacionId.valor,
                    loteId: c.loteId.valor,
                    fechaInicio: c.fechaInicio,
                    fechaFin: c.fechaFin ?? null,
                    motivoFinalizacion: c.motivoFinalizacion ?? null,
                    estado: c.estado,
                    creadoEn: new Date(),
                    actualizadoEn: new Date(),
                })),
        );
    }

    obtenerCicloActivoDeImplantacion(implantacionId: string): Promise<CicloProductivoLectura | null> {
        for (const c of this.repo.ciclos.values()) {
            if (c.implantacionId.valor === implantacionId && c.estado === EstadoCicloProductivo.ACTIVO) {
                return Promise.resolve({
                    id: c.id.valor,
                    campanaId: c.campanaId.valor,
                    implantacionId: c.implantacionId.valor,
                    loteId: c.loteId.valor,
                    fechaInicio: c.fechaInicio,
                    fechaFin: c.fechaFin ?? null,
                    motivoFinalizacion: c.motivoFinalizacion ?? null,
                    estado: c.estado,
                    creadoEn: new Date(),
                    actualizadoEn: new Date(),
                });
            }
        }
        return Promise.resolve(null);
    }
}

class DobleConsultaImplantaciones implements ConsultaImplantaciones {
    constructor(private readonly repo: DobleRepositorioImplantaciones) {}

    obtenerPorId(id: string, empresaId: string): Promise<ImplantacionLectura | null> {
        const imp = this.repo.implantaciones.get(id);
        if (!imp || imp.empresaId.valor !== empresaId) return Promise.resolve(null);
        return Promise.resolve({
            id: imp.id.valor,
            empresaId: imp.empresaId.valor,
            loteId: imp.loteId.valor,
            cultivoId: imp.cultivoId.valor,
            variedadId: imp.variedadId?.valor ?? null,
            superficieHectareas: imp.superficieHectareas.valor,
            sector: imp.sector?.valor ?? null,
            fechaImplantacion: imp.fechaImplantacion.valor,
            fechaFinalizacion: imp.fechaFinalizacion ?? null,
            motivoFinalizacion: imp.motivoFinalizacion ?? null,
            estado: imp.estado,
            version: imp.version,
            creadoEn: new Date(),
            actualizadoEn: new Date(),
        });
    }

    listar(): Promise<ImplantacionLectura[]> {
        return Promise.resolve([]);
    }

    obtenerSuperficieOcupadaEnLote(): Promise<number> {
        return Promise.resolve(0);
    }
}

class DobleServicioLotesTerritorio implements ServicioLotesTerritorio {
    public lotes = new Map<string, InformacionLoteTerritorio>();

    obtenerLote(loteId: string, empresaId: string): Promise<InformacionLoteTerritorio | null> {
        const lote = this.lotes.get(loteId);
        if (!lote || lote.empresaId !== empresaId) return Promise.resolve(null);
        return Promise.resolve(lote);
    }
}

describe('Aceptación — Campañas y Ciclos (@CUL-UC-005 a @CUL-UC-011)', () => {
    let repoCampanas: DobleRepositorioCampanas;
    let repoCiclos: DobleRepositorioCiclos;
    let repoImplantaciones: DobleRepositorioImplantaciones;
    let consultaCampanas: DobleConsultaCampanas;
    let consultaCiclos: DobleConsultaCiclos;
    let consultaImplantaciones: DobleConsultaImplantaciones;
    let servicioLotes: DobleServicioLotesTerritorio;

    let casoPreparar: PrepararCampanaCasoDeUso;
    let casoActivar: ActivarCampanaCasoDeUso;
    let casoAmpliar: AmpliarAlcanceCampanaCasoDeUso;
    let casoFinalizarCiclo: FinalizarCicloProductivoCasoDeUso;
    let casoCerrar: CerrarCampanaCasoDeUso;
    let casoReabrir: ReabrirCampanaCasoDeUso;
    let casoConsultarCampana: ConsultarCampanaCasoDeUso;
    let casoConsultarCiclo: ConsultarCicloProductivoCasoDeUso;
    let casoResolverContexto: ResolverContextoProductivoCasoDeUso;

    const empresaId = '0193297a-9099-703a-b333-8a3dcfdf3001';
    const lote1Id = '0193297a-9099-703a-b333-8a3dcfdf3002';
    const lote2Id = '0193297a-9099-703a-b333-8a3dcfdf3003';
    const cultivoId = '0193297a-9099-703a-b333-8a3dcfdf3004';

    let implantacion1: Implantacion;
    let implantacion2: Implantacion;

    const contextoAdmin: ContextoSolicitud = {
        solicitudId: 'sol-1',
        actorId: 'admin-1',
        empresaId,
        roles: ['ADMINISTRADOR'],
        permisos: ['CUL-UC-005', 'CUL-UC-006', 'CUL-UC-007', 'CUL-UC-008', 'CUL-UC-009', 'CUL-UC-010', 'CUL-UC-011'],
    };

    const contextoCapataz: ContextoSolicitud = {
        solicitudId: 'sol-2',
        actorId: 'capataz-1',
        empresaId,
        roles: ['CAPATAZ'],
        permisos: ['CUL-UC-010'],
    };

    beforeEach(async () => {
        repoCampanas = new DobleRepositorioCampanas();
        repoCiclos = new DobleRepositorioCiclos();
        repoImplantaciones = new DobleRepositorioImplantaciones();
        consultaCampanas = new DobleConsultaCampanas(repoCampanas);
        consultaCiclos = new DobleConsultaCiclos(repoCiclos);
        consultaImplantaciones = new DobleConsultaImplantaciones(repoImplantaciones);
        servicioLotes = new DobleServicioLotesTerritorio();

        // Registrar lotes territoriales
        servicioLotes.lotes.set(lote1Id, {
            id: lote1Id,
            empresaId,
            chacraId: 'chacra-1',
            codigo: 'LOTE-01',
            activo: true,
            superficieOficialHectareas: 50.0,
        });
        servicioLotes.lotes.set(lote2Id, {
            id: lote2Id,
            empresaId,
            chacraId: 'chacra-1',
            codigo: 'LOTE-02',
            activo: true,
            superficieOficialHectareas: 30.0,
        });

        // Registrar implantaciones activas
        implantacion1 = Implantacion.registrar({
            id: new IdentificadorUuid(randomUUID()),
            empresaId: new IdentificadorUuid(empresaId),
            loteId: new IdentificadorUuid(lote1Id),
            cultivoId: new IdentificadorUuid(cultivoId),
            superficieHectareas: SuperficieHectareas.crear(25.0),
            fechaImplantacion: FechaImplantacion.crear('2026-01-10'),
        });
        implantacion2 = Implantacion.registrar({
            id: new IdentificadorUuid(randomUUID()),
            empresaId: new IdentificadorUuid(empresaId),
            loteId: new IdentificadorUuid(lote2Id),
            cultivoId: new IdentificadorUuid(cultivoId),
            superficieHectareas: SuperficieHectareas.crear(15.0),
            fechaImplantacion: FechaImplantacion.crear('2026-01-15'),
        });
        await repoImplantaciones.guardar(implantacion1);
        await repoImplantaciones.guardar(implantacion2);

        // Instanciar casos de uso
        casoPreparar = new PrepararCampanaCasoDeUso(repoCampanas, repoImplantaciones, servicioLotes);
        casoActivar = new ActivarCampanaCasoDeUso(repoCampanas, repoCiclos);
        casoAmpliar = new AmpliarAlcanceCampanaCasoDeUso(repoCampanas, repoImplantaciones, repoCiclos, servicioLotes);
        casoFinalizarCiclo = new FinalizarCicloProductivoCasoDeUso(repoCampanas, repoCiclos);
        casoCerrar = new CerrarCampanaCasoDeUso(repoCampanas, repoCiclos);
        casoReabrir = new ReabrirCampanaCasoDeUso(repoCampanas);
        casoConsultarCampana = new ConsultarCampanaCasoDeUso(consultaCampanas, consultaCiclos);
        casoConsultarCiclo = new ConsultarCicloProductivoCasoDeUso(consultaCiclos, consultaCampanas);

        const mockConsultaCultivos = {
            consultarPorId: jest.fn().mockResolvedValue({ id: cultivoId, nombre: 'Soja' }),
        } as unknown as ConsultaCultivos;
        const mockConsultaEstados = {
            listarPorCultivo: jest.fn().mockResolvedValue([]),
        } as unknown as ConsultaEstadosFenologicos;

        casoResolverContexto = new ResolverContextoProductivoCasoDeUso(
            consultaImplantaciones,
            consultaCampanas,
            consultaCiclos,
            mockConsultaCultivos,
            mockConsultaEstados,
        );
    });

    it('@CUL-UC-005 @AC-01: Preparar una Campaña en BORRADOR multicultivo', async () => {
        const prep = await casoPreparar.ejecutar(
            {
                nombre: 'Campaña 2026/2027 Granos',
                fechaInicio: '2026-05-01',
                fechaFinTentativa: '2027-04-30',
                alcances: [{ loteId: lote1Id, implantacionId: implantacion1.id.valor }],
            },
            contextoAdmin,
        );

        expect(prep.id).toBeDefined();
        expect(prep.estado).toBe(EstadoCampana.BORRADOR);
        expect(prep.alcances).toHaveLength(1);
    });

    it('@CUL-UC-005 @AC-02: Rechazar alcance perteneciente a otra Empresa', async () => {
        const loteOtraEmpresaId = randomUUID();
        servicioLotes.lotes.set(loteOtraEmpresaId, {
            id: loteOtraEmpresaId,
            empresaId: randomUUID(),
            chacraId: 'chacra-x',
            codigo: 'LOTE-X',
            activo: true,
            superficieOficialHectareas: 10.0,
        });

        await expect(
            casoPreparar.ejecutar(
                {
                    nombre: 'Campaña Ajena',
                    fechaInicio: '2026-05-01',
                    fechaFinTentativa: '2027-04-30',
                    alcances: [{ loteId: loteOtraEmpresaId }],
                },
                contextoAdmin,
            ),
        ).rejects.toThrow(ErrorCampanaInvalida);
    });

    it('@CUL-UC-005 @AC-03: Rechazar a actor sin permiso para preparar', async () => {
        await expect(
            casoPreparar.ejecutar(
                {
                    nombre: 'Campaña No Autorizada',
                    fechaInicio: '2026-05-01',
                    fechaFinTentativa: '2027-04-30',
                },
                contextoCapataz,
            ),
        ).rejects.toThrow(ErrorAccesoDenegado);
    });

    it('@CUL-UC-006 @AC-01 & @AC-03: Activar la Campaña fijando ciclos y rechazar sin permiso', async () => {
        const prep = await casoPreparar.ejecutar(
            {
                nombre: 'Campaña Verano 2026',
                fechaInicio: '2026-06-01',
                fechaFinTentativa: '2027-05-31',
                alcances: [{ loteId: lote1Id, implantacionId: implantacion1.id.valor }],
            },
            contextoAdmin,
        );

        // Rechazar si no tiene permiso CUL-UC-006
        await expect(casoActivar.ejecutar({ campanaId: prep.id }, contextoCapataz)).rejects.toThrow(ErrorAccesoDenegado);

        // Activar exitosamente
        const activada = await casoActivar.ejecutar({ campanaId: prep.id }, contextoAdmin);
        expect(activada.estado).toBe(EstadoCampana.ACTIVA);
        expect(activada.ciclosMaterializados).toBe(1);

        const campanaConsultada = await casoConsultarCampana.ejecutar(prep.id, contextoAdmin);
        expect(campanaConsultada.ciclos).toHaveLength(1);
        expect(campanaConsultada.ciclos![0].estado).toBe(EstadoCicloProductivo.ACTIVO);
    });

    it('@CUL-UC-007 @AC-01: Ampliar alcance de Campaña ACTIVA con un nuevo Lote e Implantación', async () => {
        const prep = await casoPreparar.ejecutar(
            {
                nombre: 'Campaña Primavera 2026',
                fechaInicio: '2026-06-01',
                fechaFinTentativa: '2027-05-31',
                alcances: [{ loteId: lote1Id, implantacionId: implantacion1.id.valor }],
            },
            contextoAdmin,
        );
        await casoActivar.ejecutar({ campanaId: prep.id }, contextoAdmin);

        const ampliada = await casoAmpliar.ejecutar(
            {
                campanaId: prep.id,
                loteId: lote2Id,
                implantacionId: implantacion2.id.valor,
                fechaAmpliacion: '2026-07-01',
            },
            contextoAdmin,
        );

        expect(ampliada.campanaId).toBe(prep.id);
        expect(ampliada.alcancesTotales).toBe(2);

        const campanaConsultada = await casoConsultarCampana.ejecutar(prep.id, contextoAdmin);
        expect(campanaConsultada.alcances).toHaveLength(2);
        expect(
            campanaConsultada.alcances!.some(
                (a) => a.loteId === lote2Id && a.origen === (OrigenAlcanceCampana.AMPLIACION as string),
            ),
        ).toBe(true);
    });

    it('@CUL-UC-009 @AC-02: Rechazar cerrar Campaña si no se encuentra activa (por ej. en borrador)', async () => {
        const prep = await casoPreparar.ejecutar(
            {
                nombre: 'Campaña Cierre Prematuro',
                fechaInicio: '2026-06-01',
                fechaFinTentativa: '2027-05-31',
                alcances: [{ loteId: lote1Id, implantacionId: implantacion1.id.valor }],
            },
            contextoAdmin,
        );

        await expect(
            casoCerrar.ejecutar(
                {
                    campanaId: prep.id,
                    fechaCierre: '2027-06-01',
                },
                contextoAdmin,
            ),
        ).rejects.toThrow(ErrorCampanaInvalida);
    });

    it('@CUL-UC-008 @AC-01 & @AC-02: Finalizar Ciclo y rechazar finalizarlo dos veces', async () => {
        const prep = await casoPreparar.ejecutar(
            {
                nombre: 'Campaña Finalizar Ciclo',
                fechaInicio: '2026-06-01',
                fechaFinTentativa: '2027-05-31',
                alcances: [{ loteId: lote1Id, implantacionId: implantacion1.id.valor }],
            },
            contextoAdmin,
        );
        await casoActivar.ejecutar({ campanaId: prep.id }, contextoAdmin);

        const campanaConsultada = await casoConsultarCampana.ejecutar(prep.id, contextoAdmin);
        const cicloId = campanaConsultada.ciclos![0].id;

        const fin = await casoFinalizarCiclo.ejecutar(
            {
                cicloId,
                fechaFin: '2027-05-15',
                motivo: 'Cosecha completada',
            },
            contextoAdmin,
        );

        expect(fin.estado).toBe(EstadoCicloProductivo.FINALIZADO);

        const cicloConsultado = await casoConsultarCiclo.ejecutar(cicloId, contextoAdmin);
        expect(cicloConsultado.id).toBe(cicloId);
        expect(cicloConsultado.estado).toBe(EstadoCicloProductivo.FINALIZADO);

        // Intento 2: rechazar porque ya está finalizado
        await expect(
            casoFinalizarCiclo.ejecutar(
                {
                    cicloId,
                    fechaFin: '2027-05-16',
                },
                contextoAdmin,
            ),
        ).rejects.toThrow(ErrorCicloProductivoInvalido);
    });

    it('@CUL-UC-009 @AC-01 & @AC-03: Cerrar Campaña con todos los Ciclos finalizados y luego reabrirla', async () => {
        const prep = await casoPreparar.ejecutar(
            {
                nombre: 'Campaña Completa Cierre y Reapertura',
                fechaInicio: '2026-06-01',
                fechaFinTentativa: '2027-05-31',
                alcances: [{ loteId: lote1Id, implantacionId: implantacion1.id.valor }],
            },
            contextoAdmin,
        );
        await casoActivar.ejecutar({ campanaId: prep.id }, contextoAdmin);

        const campanaConsultada = await casoConsultarCampana.ejecutar(prep.id, contextoAdmin);
        const cicloId = campanaConsultada.ciclos![0].id;

        await casoFinalizarCiclo.ejecutar(
            {
                cicloId,
                fechaFin: '2027-05-15',
                motivo: 'Cosecha completada',
            },
            contextoAdmin,
        );

        // Cerrar campaña
        const cerrada = await casoCerrar.ejecutar(
            {
                campanaId: prep.id,
                fechaCierre: '2027-06-01',
            },
            contextoAdmin,
        );
        expect(cerrada.estado).toBe(EstadoCampana.CERRADA);
        expect(cerrada.fechaFinReal).toBe('2027-06-01');

        // Reabrir campaña
        const reabierta = await casoReabrir.ejecutar(
            {
                campanaId: prep.id,
                motivo: 'Ajuste auditado autorizado',
            },
            contextoAdmin,
        );
        expect(reabierta.estado).toBe(EstadoCampana.ACTIVA);
        expect(reabierta.fechaFinReal).toBeNull();
    });

    it('@CUL-UC-011 @AC-01: Resolver contexto productivo por lote e implantación', async () => {
        const contextoResuelto = await casoResolverContexto.resolverContexto({
            empresaId,
            loteId: lote1Id,
            implantacionId: implantacion1.id.valor,
        });

        expect(contextoResuelto.loteId).toBe(lote1Id);
        expect(contextoResuelto.implantacionId).toBe(implantacion1.id.valor);
        expect(contextoResuelto.cultivoNombre).toBe('Soja');
    });
});
