import { randomUUID } from 'crypto';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { RegistrarImplantacionCasoDeUso, FinalizarImplantacionCasoDeUso } from '../../aplicacion/comandos';
import { ConsultarImplantacionCasoDeUso, ListarImplantacionesCasoDeUso } from '../../aplicacion/consultas';
import {
    RepositorioImplantaciones,
    RepositorioHabilitacionesCultivo,
    RepositorioHabilitacionesVariedad,
} from '../../dominio/repositorios';
import {
    ConsultaImplantaciones,
    ServicioLotesTerritorio,
    InformacionLoteTerritorio,
    ImplantacionLectura,
    FiltrosConsultaImplantaciones,
} from '../../aplicacion/puertos';
import { Implantacion } from '../../dominio/agregados/implantacion';
import { HabilitacionCultivoEmpresa } from '../../dominio/agregados/habilitacion-cultivo-empresa';
import { HabilitacionVariedadEmpresa } from '../../dominio/agregados/habilitacion-variedad-empresa';
import { EstadoImplantacion, EstadoHabilitacion } from '../../dominio/enumeraciones';
import {
    ErrorAccesoDenegado,
    ErrorCultivoNoHabilitado,
    ErrorVariedadNoHabilitada,
    ErrorSuperficieExcedida,
    ErrorSectorDuplicado,
    ErrorImplantacionInvalida,
} from '../../dominio/errores';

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

    listar(filtros: FiltrosConsultaImplantaciones): Promise<ImplantacionLectura[]> {
        return Promise.resolve(
            Array.from(this.repo.implantaciones.values())
                .filter((imp) => {
                    if (imp.empresaId.valor !== filtros.empresaId) return false;
                    if (filtros.loteId && imp.loteId.valor !== filtros.loteId) return false;
                    if (filtros.cultivoId && imp.cultivoId.valor !== filtros.cultivoId) return false;
                    if (filtros.estado && (imp.estado as string) !== filtros.estado) return false;
                    return true;
                })
                .map((imp) => ({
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
                })),
        );
    }

    obtenerSuperficieOcupadaEnLote(loteId: string, empresaId: string): Promise<number> {
        return Promise.resolve(
            Array.from(this.repo.implantaciones.values())
                .filter(
                    (i) => i.loteId.valor === loteId && i.empresaId.valor === empresaId && i.estado === EstadoImplantacion.ACTIVA,
                )
                .reduce((sum, i) => sum + i.superficieHectareas.valor, 0),
        );
    }
}

class DobleRepositorioHabilitacionesCultivo implements RepositorioHabilitacionesCultivo {
    public habilitaciones = new Map<string, HabilitacionCultivoEmpresa>();

    guardar(hab: HabilitacionCultivoEmpresa): Promise<void> {
        this.habilitaciones.set(`${hab.empresaId.valor}_${hab.cultivoId.valor}`, hab);
        return Promise.resolve();
    }

    buscarPorId(id: IdentificadorUuid): Promise<HabilitacionCultivoEmpresa | null> {
        return Promise.resolve(Array.from(this.habilitaciones.values()).find((h) => h.id.valor === id.valor) ?? null);
    }

    buscarPorEmpresaYCultivo(
        empresaId: IdentificadorUuid,
        cultivoId: IdentificadorUuid,
    ): Promise<HabilitacionCultivoEmpresa | null> {
        return Promise.resolve(this.habilitaciones.get(`${empresaId.valor}_${cultivoId.valor}`) ?? null);
    }

    buscarPorCultivoYEmpresa(
        cultivoId: IdentificadorUuid,
        empresaId: IdentificadorUuid,
    ): Promise<HabilitacionCultivoEmpresa | null> {
        return Promise.resolve(this.habilitaciones.get(`${empresaId.valor}_${cultivoId.valor}`) ?? null);
    }
}

class DobleRepositorioHabilitacionesVariedad implements RepositorioHabilitacionesVariedad {
    public habilitaciones = new Map<string, HabilitacionVariedadEmpresa>();

    guardar(hab: HabilitacionVariedadEmpresa): Promise<void> {
        this.habilitaciones.set(`${hab.empresaId.valor}_${hab.variedadId.valor}`, hab);
        return Promise.resolve();
    }

    buscarPorId(id: IdentificadorUuid): Promise<HabilitacionVariedadEmpresa | null> {
        return Promise.resolve(Array.from(this.habilitaciones.values()).find((h) => h.id.valor === id.valor) ?? null);
    }

    buscarPorEmpresaYVariedad(
        empresaId: IdentificadorUuid,
        variedadId: IdentificadorUuid,
    ): Promise<HabilitacionVariedadEmpresa | null> {
        return Promise.resolve(this.habilitaciones.get(`${empresaId.valor}_${variedadId.valor}`) ?? null);
    }

    buscarPorVariedadYEmpresa(
        variedadId: IdentificadorUuid,
        empresaId: IdentificadorUuid,
    ): Promise<HabilitacionVariedadEmpresa | null> {
        return Promise.resolve(this.habilitaciones.get(`${empresaId.valor}_${variedadId.valor}`) ?? null);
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

describe('Aceptación — Implantaciones (@CUL-UC-003, @CUL-UC-004)', () => {
    let repoImplantaciones: DobleRepositorioImplantaciones;
    let consultaImplantaciones: DobleConsultaImplantaciones;
    let repoHabCultivo: DobleRepositorioHabilitacionesCultivo;
    let repoHabVariedad: DobleRepositorioHabilitacionesVariedad;
    let servicioLotes: DobleServicioLotesTerritorio;

    let casoRegistrar: RegistrarImplantacionCasoDeUso;
    let casoFinalizar: FinalizarImplantacionCasoDeUso;
    let casoConsultar: ConsultarImplantacionCasoDeUso;
    let casoListar: ListarImplantacionesCasoDeUso;

    const empresaId = '0193297a-9099-703a-b333-8a3dcfdf2001';
    const loteId = '0193297a-9099-703a-b333-8a3dcfdf2002';
    const cultivoId = '0193297a-9099-703a-b333-8a3dcfdf2003';
    const variedadId = '0193297a-9099-703a-b333-8a3dcfdf2004';

    const contextoAdmin: ContextoSolicitud = {
        solicitudId: 'sol-1',
        actorId: 'admin-1',
        empresaId,
        roles: ['ADMINISTRADOR'],
        permisos: ['CUL-UC-003', 'CUL-UC-004', 'CUL-UC-010'],
    };

    const contextoCapataz: ContextoSolicitud = {
        solicitudId: 'sol-2',
        actorId: 'capataz-1',
        empresaId,
        roles: ['CAPATAZ'],
        permisos: ['CUL-UC-010'],
    };

    beforeEach(async () => {
        repoImplantaciones = new DobleRepositorioImplantaciones();
        consultaImplantaciones = new DobleConsultaImplantaciones(repoImplantaciones);
        repoHabCultivo = new DobleRepositorioHabilitacionesCultivo();
        repoHabVariedad = new DobleRepositorioHabilitacionesVariedad();
        servicioLotes = new DobleServicioLotesTerritorio();

        // Configuración inicial de lote en territorio
        servicioLotes.lotes.set(loteId, {
            id: loteId,
            empresaId,
            chacraId: 'chacra-1',
            codigo: 'LOTE-01',
            activo: true,
            superficieOficialHectareas: 25.0,
        });

        // Configuración inicial de habilitaciones de cultivo y variedad
        await repoHabCultivo.guardar(
            HabilitacionCultivoEmpresa.crear({
                id: new IdentificadorUuid(randomUUID()),
                empresaId: new IdentificadorUuid(empresaId),
                cultivoId: new IdentificadorUuid(cultivoId),
                estado: EstadoHabilitacion.HABILITADA,
            }),
        );

        await repoHabVariedad.guardar(
            HabilitacionVariedadEmpresa.crear({
                id: new IdentificadorUuid(randomUUID()),
                empresaId: new IdentificadorUuid(empresaId),
                variedadId: new IdentificadorUuid(variedadId),
                cultivoId: new IdentificadorUuid(cultivoId),
                estado: EstadoHabilitacion.HABILITADA,
                cultivoEstaHabilitado: true,
            }),
        );

        casoRegistrar = new RegistrarImplantacionCasoDeUso(repoImplantaciones, repoHabCultivo, repoHabVariedad, servicioLotes);
        casoFinalizar = new FinalizarImplantacionCasoDeUso(repoImplantaciones);
        casoConsultar = new ConsultarImplantacionCasoDeUso(consultaImplantaciones);
        casoListar = new ListarImplantacionesCasoDeUso(consultaImplantaciones);
    });

    describe('@CUL-UC-003 — Registrar una Implantación', () => {
        it('@AC-01: debe registrar una implantación válida sobre un Lote ACTIVO', async () => {
            const resultado = await casoRegistrar.ejecutar(
                {
                    loteId,
                    cultivoId,
                    variedadId,
                    superficieHectareas: 10.0,
                    sector: 'Sector Norte',
                    fechaImplantacion: '2026-04-01',
                },
                contextoAdmin,
            );

            expect(resultado.id).toBeDefined();
            expect(resultado.estado).toBe(EstadoImplantacion.ACTIVA);
            expect(resultado.superficieHectareas).toBe(10.0);

            const lectura = await casoConsultar.ejecutar(resultado.id, contextoAdmin);
            expect(lectura.id).toBe(resultado.id);
            expect(lectura.sector).toBe('Sector Norte');

            const listadas = await casoListar.ejecutar({ loteId }, contextoAdmin);
            expect(listadas).toHaveLength(1);
            expect(listadas[0].id).toBe(resultado.id);
        });

        it('@AC-02: debe rechazar cuando se supera la superficie disponible o se duplica sector', async () => {
            // Primer registro de 20 hectáreas en Sector A
            await casoRegistrar.ejecutar(
                {
                    loteId,
                    cultivoId,
                    superficieHectareas: 20.0,
                    sector: 'Sector A',
                    fechaImplantacion: '2026-04-01',
                },
                contextoAdmin,
            );

            // Intento 1: mismo sector duplicado
            await expect(
                casoRegistrar.ejecutar(
                    {
                        loteId,
                        cultivoId,
                        superficieHectareas: 2.0,
                        sector: 'sector a', // case insensitive
                        fechaImplantacion: '2026-04-02',
                    },
                    contextoAdmin,
                ),
            ).rejects.toThrow(ErrorSectorDuplicado);

            // Intento 2: superficie total supera 25.0 ha
            await expect(
                casoRegistrar.ejecutar(
                    {
                        loteId,
                        cultivoId,
                        superficieHectareas: 10.0, // 20 + 10 = 30 > 25
                        sector: 'Sector B',
                        fechaImplantacion: '2026-04-02',
                    },
                    contextoAdmin,
                ),
            ).rejects.toThrow(ErrorSuperficieExcedida);
        });

        it('@AC-03: debe rechazar a un actor sin permiso CUL-UC-003', async () => {
            await expect(
                casoRegistrar.ejecutar(
                    {
                        loteId,
                        cultivoId,
                        superficieHectareas: 5.0,
                        fechaImplantacion: '2026-04-01',
                    },
                    contextoCapataz,
                ),
            ).rejects.toThrow(ErrorAccesoDenegado);
        });

        it('@AC-04: debe rechazar cuando la Variedad no está habilitada', async () => {
            const variedadInexistente = randomUUID();
            await expect(
                casoRegistrar.ejecutar(
                    {
                        loteId,
                        cultivoId,
                        variedadId: variedadInexistente,
                        superficieHectareas: 5.0,
                        fechaImplantacion: '2026-04-01',
                    },
                    contextoAdmin,
                ),
            ).rejects.toThrow(ErrorVariedadNoHabilitada);
        });

        it('@AC-05: debe rechazar cuando el Cultivo no está habilitado', async () => {
            const cultivoInexistente = randomUUID();
            await expect(
                casoRegistrar.ejecutar(
                    {
                        loteId,
                        cultivoId: cultivoInexistente,
                        superficieHectareas: 5.0,
                        fechaImplantacion: '2026-04-01',
                    },
                    contextoAdmin,
                ),
            ).rejects.toThrow(ErrorCultivoNoHabilitado);
        });
    });

    describe('@CUL-UC-004 — Finalizar una Implantación', () => {
        let implantacionId: string;

        beforeEach(async () => {
            const reg = await casoRegistrar.ejecutar(
                {
                    loteId,
                    cultivoId,
                    superficieHectareas: 8.0,
                    sector: 'Sector C',
                    fechaImplantacion: '2026-03-01',
                },
                contextoAdmin,
            );
            implantacionId = reg.id;
        });

        it('@AC-01: debe finalizar una implantación activa preservando su historia', async () => {
            const fin = await casoFinalizar.ejecutar(
                {
                    id: implantacionId,
                    fechaFinalizacion: '2026-11-20',
                    motivo: 'Fin de vida útil',
                },
                contextoAdmin,
            );

            expect(fin.estado).toBe(EstadoImplantacion.FINALIZADA);
            expect(fin.fechaFinalizacion).toBe('2026-11-20');

            const consultada = await casoConsultar.ejecutar(implantacionId, contextoAdmin);
            expect(consultada.estado).toBe(EstadoImplantacion.FINALIZADA);
            expect(consultada.motivoFinalizacion).toBe('Fin de vida útil');
        });

        it('@AC-02: debe rechazar fecha de finalización anterior al inicio', async () => {
            await expect(
                casoFinalizar.ejecutar(
                    {
                        id: implantacionId,
                        fechaFinalizacion: '2026-01-01', // anterior a 2026-03-01
                    },
                    contextoAdmin,
                ),
            ).rejects.toThrow(ErrorImplantacionInvalida);
        });

        it('@AC-03: debe rechazar a un actor sin permiso CUL-UC-004', async () => {
            await expect(
                casoFinalizar.ejecutar(
                    {
                        id: implantacionId,
                        fechaFinalizacion: '2026-11-20',
                    },
                    contextoCapataz,
                ),
            ).rejects.toThrow(ErrorAccesoDenegado);
        });
    });
});
