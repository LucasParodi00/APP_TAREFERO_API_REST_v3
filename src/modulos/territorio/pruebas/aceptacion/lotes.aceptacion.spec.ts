import type { ContextoSolicitud, GeneradorIdentificadores, Reloj } from '../../../../comun/aplicacion';
import {
    RegistrarLoteCasoDeUso,
    DelimitarLoteCasoDeUso,
    ModificarLoteCasoDeUso,
    InactivarLoteCasoDeUso,
    ReactivarLoteCasoDeUso,
} from '../../aplicacion/comandos';
import {
    ConsultarLoteCasoDeUso,
    ListarLotesCasoDeUso,
    ConsultarVersionesGeometricasCasoDeUso,
    type ConsultaLotes,
    type FiltrosListadoLotes,
} from '../../aplicacion/consultas';
import type { RepositorioLotes } from '../../dominio/repositorios/repositorio-lotes';
import type { RepositorioChacras } from '../../dominio/repositorios/repositorio-chacras';
import type { ServicioEspacial } from '../../aplicacion/puertos/servicio-espacial.puerto';
import type {
    VerificadorProcesosCultivo,
    VerificadorProcesosLabores,
} from '../../aplicacion/puertos/verificador-procesos-lote.puerto';
import { AdaptadorResolvedorLotePublico } from '../../infraestructura/adaptadores/adaptador-resolvedor-lote-publico';
import { Lote } from '../../dominio/agregados/lote';
import { Chacra } from '../../dominio/agregados/chacra';
import { CodigoLote, NombreLote, NombreChacra, NombreCortoChacra } from '../../dominio/objetos-valor';
import { EstadoLote, CondicionGeometricaLote, TipoSuelo, SistemaRiegoPrincipal } from '../../dominio/enumeraciones';
import {
    ErrorChacraLoteInvalida,
    ErrorEstadoChacraLotesIncompatible,
    ErrorCodigoLoteDuplicado,
    ErrorLoteFueraDeAlcance,
    ErrorLotesSuperpuestos,
    ErrorLoteConProcesosActivos,
} from '../../dominio/errores';
import type { LoteDetalleLectura, LoteResumenLectura, VersionGeometricaLectura } from '../../aplicacion/modelos-lectura';
import type { LotePublico } from '../../aplicacion/puertos/resolvedor-lote-publico.puerto';
import { CriteriosPaginacion, ResultadoPaginado } from '../../../../comun/aplicacion';

class RepositorioLotesEnMemoria implements RepositorioLotes {
    public lotes = new Map<string, Lote>();

    guardar(lote: Lote): Promise<void> {
        this.lotes.set(lote.id, lote);
        return Promise.resolve();
    }

    buscarPorId(id: string, empresaId: string): Promise<Lote | null> {
        const l = this.lotes.get(id);
        if (l && l.empresaId === empresaId) {
            return Promise.resolve(l);
        }
        return Promise.resolve(null);
    }

    existePorCodigoEnChacra(chacraId: string, codigoNormalizado: string, excluirLoteId?: string): Promise<boolean> {
        for (const l of this.lotes.values()) {
            if (l.chacraId === chacraId && l.codigo.claveNormalizada === codigoNormalizado && l.id !== excluirLoteId) {
                return Promise.resolve(true);
            }
        }
        return Promise.resolve(false);
    }
}

class ConsultaLotesEnMemoria implements ConsultaLotes {
    constructor(private readonly repo: RepositorioLotesEnMemoria) {}

    async obtenerPorId(id: string, empresaId: string): Promise<LoteDetalleLectura | null> {
        const l = await this.repo.buscarPorId(id, empresaId);
        if (!l) return null;

        let versionLectura: VersionGeometricaLectura | null = null;
        if (l.versionGeometricaVigente) {
            versionLectura = {
                id: l.versionGeometricaVigente.id,
                loteId: l.id,
                geometria: l.versionGeometricaVigente.geometria.valor,
                superficieHectareas: l.versionGeometricaVigente.superficieHectareas.valor,
                vigenteDesde: l.versionGeometricaVigente.vigenteDesde,
                vigenteHasta: l.versionGeometricaVigente.vigenteHasta,
                motivo: l.versionGeometricaVigente.motivo,
                creadoEn: l.versionGeometricaVigente.creadoEn,
                creadoPor: l.versionGeometricaVigente.creadoPor,
            };
        }

        return {
            id: l.id,
            empresaId: l.empresaId,
            chacraId: l.chacraId,
            codigo: l.codigo.valor,
            nombre: l.nombre.valor,
            estado: l.estado,
            condicionGeometrica: l.condicionGeometrica,
            superficieOficialHectareas: l.superficieOficialHectareas,
            tipoSuelo: l.tipoSuelo,
            sistemaRiego: l.sistemaRiego,
            notas: l.notas,
            version: l.version,
            versionGeometricaVigente: versionLectura,
            creadoEn: l.creadoEn,
            actualizadoEn: l.actualizadoEn,
            creadoPor: l.creadoPor,
            actualizadoPor: l.actualizadoPor,
        };
    }

    listar(filtros: FiltrosListadoLotes, paginacion: CriteriosPaginacion): Promise<ResultadoPaginado<LoteResumenLectura>> {
        const filtrados: LoteResumenLectura[] = [];

        for (const l of this.repo.lotes.values()) {
            if (l.empresaId !== filtros.empresaId) continue;
            if (filtros.chacraId && l.chacraId !== filtros.chacraId) continue;
            if (filtros.chacraIdsPermitidas && !filtros.chacraIdsPermitidas.includes(l.chacraId)) continue;
            if (filtros.estado && l.estado !== filtros.estado) continue;
            if (filtros.condicionGeometrica && l.condicionGeometrica !== filtros.condicionGeometrica) continue;

            filtrados.push({
                id: l.id,
                empresaId: l.empresaId,
                chacraId: l.chacraId,
                codigo: l.codigo.valor,
                nombre: l.nombre.valor,
                estado: l.estado,
                condicionGeometrica: l.condicionGeometrica,
                superficieOficialHectareas: l.superficieOficialHectareas,
                version: l.version,
            });
        }

        const total = filtrados.length;
        const offset = paginacion.desplazamiento;
        const limit = paginacion.limite;
        const pagina = filtrados.slice(offset, offset + limit);

        return Promise.resolve(ResultadoPaginado.crear(pagina, total, paginacion));
    }

    async obtenerVersionesGeometricas(loteId: string, empresaId: string): Promise<VersionGeometricaLectura[]> {
        const l = await this.repo.buscarPorId(loteId, empresaId);
        if (!l) return [];

        return l.versionesGeometricas.map((v) => ({
            id: v.id,
            loteId: v.loteId,
            geometria: v.geometria.valor,
            superficieHectareas: v.superficieHectareas.valor,
            vigenteDesde: v.vigenteDesde,
            vigenteHasta: v.vigenteHasta,
            motivo: v.motivo,
            creadoEn: v.creadoEn,
            creadoPor: v.creadoPor,
        }));
    }

    contarLotesActivosPorChacra(chacraId: string, empresaId: string): Promise<number> {
        let cant = 0;
        for (const l of this.repo.lotes.values()) {
            if (l.chacraId === chacraId && l.empresaId === empresaId && l.estado === EstadoLote.ACTIVO) {
                cant++;
            }
        }
        return Promise.resolve(cant);
    }

    resolverPublicoPorId(loteId: string): Promise<LotePublico | null> {
        for (const l of this.repo.lotes.values()) {
            if (l.id === loteId) {
                return Promise.resolve({
                    id: l.id,
                    empresaId: l.empresaId,
                    chacraId: l.chacraId,
                    codigo: l.codigo.valor,
                    estado: l.estado,
                    superficieOficialHectareas: l.superficieOficialHectareas,
                });
            }
        }
        return Promise.resolve(null);
    }
}

describe('T15 — Pruebas de aceptación integrales de Lotes (PLAN-TER-0002)', () => {
    let repoLotes: RepositorioLotesEnMemoria;
    let consultaLotes: ConsultaLotesEnMemoria;
    let repoChacrasMock: jest.Mocked<RepositorioChacras>;
    let servicioEspacialMock: jest.Mocked<ServicioEspacial>;
    let verificadorCultivoMock: jest.Mocked<VerificadorProcesosCultivo>;
    let verificadorLaboresMock: jest.Mocked<VerificadorProcesosLabores>;
    let generadorIdMock: GeneradorIdentificadores;
    let relojMock: Reloj;

    let registrarLoteUC: RegistrarLoteCasoDeUso;
    let delimitarLoteUC: DelimitarLoteCasoDeUso;
    let modificarLoteUC: ModificarLoteCasoDeUso;
    let inactivarLoteUC: InactivarLoteCasoDeUso;
    let reactivarLoteUC: ReactivarLoteCasoDeUso;
    let consultarLoteUC: ConsultarLoteCasoDeUso;
    let listarLotesUC: ListarLotesCasoDeUso;
    let consultarVersionesUC: ConsultarVersionesGeometricasCasoDeUso;
    let resolvedorLotePublico: AdaptadorResolvedorLotePublico;

    const ahora = new Date('2026-11-19T10:00:00Z');
    let idSeq = 1;

    const contextoAdmin: ContextoSolicitud = {
        solicitudId: 'sol-001',
        actorId: 'usr-admin',
        empresaId: 'emp-001',
        roles: ['ADMINISTRADOR'],
        permisos: ['territorio:lotes:crear', 'territorio:lotes:editar', 'territorio:lotes:leer'],
    };

    const contextoCapataz: ContextoSolicitud = {
        solicitudId: 'sol-002',
        actorId: 'usr-capataz',
        empresaId: 'emp-001',
        roles: ['CAPATAZ'],
        permisos: ['territorio:lotes:leer'],
        alcance: { chacras: ['cha-001'] },
    };

    const poligonoValido1 = {
        type: 'Polygon' as const,
        coordinates: [
            [
                [-54.5, -26.5],
                [-54.4, -26.5],
                [-54.4, -26.4],
                [-54.5, -26.4],
                [-54.5, -26.5],
            ],
        ],
    };

    let chacraActiva: Chacra;
    let chacraInactiva: Chacra;

    beforeEach(() => {
        idSeq = 1;
        repoLotes = new RepositorioLotesEnMemoria();
        consultaLotes = new ConsultaLotesEnMemoria(repoLotes);

        chacraActiva = Chacra.registrar({
            id: 'cha-001',
            empresaId: 'emp-001',
            nombre: NombreChacra.crear('Chacra Uno'),
            nombreCorto: NombreCortoChacra.crear('uno'),
            responsableNombre: null,
            direccion: null,
            puntoGeograficoReferencia: null,
            creadoPor: 'usr-admin',
            creadoEn: ahora,
        });

        chacraInactiva = Chacra.registrar({
            id: 'cha-inactiva',
            empresaId: 'emp-001',
            nombre: NombreChacra.crear('Chacra Inactiva'),
            nombreCorto: NombreCortoChacra.crear('inactiva'),
            responsableNombre: null,
            direccion: null,
            puntoGeograficoReferencia: null,
            creadoPor: 'usr-admin',
            creadoEn: ahora,
        });
        chacraInactiva.inactivar(ahora, 'usr-admin');

        repoChacrasMock = {
            guardar: jest.fn().mockResolvedValue(undefined),
            obtenerPorId: jest.fn().mockImplementation((id: string, emp: string) => {
                if (emp !== 'emp-001') return Promise.resolve(null);
                if (id === 'cha-001') return Promise.resolve(chacraActiva);
                if (id === 'cha-inactiva') return Promise.resolve(chacraInactiva);
                return Promise.resolve(null);
            }),
            existePorNombreCorto: jest.fn().mockResolvedValue(false),
        };

        servicioEspacialMock = {
            validarNoSuperposicionYCalcularSuperficie: jest.fn().mockResolvedValue({ superficieHectareas: 16.5 }),
        };

        verificadorCultivoMock = {
            tieneImplantacionesActivas: jest.fn().mockResolvedValue(false),
        };

        verificadorLaboresMock = {
            tieneOperacionesPendientes: jest.fn().mockResolvedValue(false),
        };

        generadorIdMock = {
            generar: jest.fn().mockImplementation(() => `id-${idSeq++}`),
        };

        relojMock = {
            ahora: jest.fn().mockReturnValue(ahora),
        };

        registrarLoteUC = new RegistrarLoteCasoDeUso(
            repoLotes,
            repoChacrasMock,
            servicioEspacialMock,
            generadorIdMock,
            relojMock,
        );

        delimitarLoteUC = new DelimitarLoteCasoDeUso(repoLotes, servicioEspacialMock, generadorIdMock, relojMock);

        modificarLoteUC = new ModificarLoteCasoDeUso(repoLotes, relojMock);

        inactivarLoteUC = new InactivarLoteCasoDeUso(repoLotes, verificadorCultivoMock, verificadorLaboresMock, relojMock);

        reactivarLoteUC = new ReactivarLoteCasoDeUso(repoLotes, repoChacrasMock, servicioEspacialMock, relojMock);

        consultarLoteUC = new ConsultarLoteCasoDeUso(consultaLotes);
        listarLotesUC = new ListarLotesCasoDeUso(consultaLotes);
        consultarVersionesUC = new ConsultarVersionesGeometricasCasoDeUso(consultaLotes);
        resolvedorLotePublico = new AdaptadorResolvedorLotePublico(consultaLotes);
    });

    describe('Flujo integral de ciclo de vida del Lote', () => {
        it('debe completar el ciclo de vida completo: registrar, consultar, delimitar, modificar, inactivar y reactivar', async () => {
            // 1. Registrar Lote sin delimitación (TER-UC-006, TER-BR-017)
            const reg1 = await registrarLoteUC.ejecutar({
                contexto: contextoAdmin,
                chacraId: 'cha-001',
                codigo: 'L-01',
                nombre: 'Lote Norte',
                tipoSuelo: 'FRANCO',
                sistemaRiego: 'GOTEO',
            });
            expect(reg1.id).toBeDefined();
            expect(reg1.estado).toBe(EstadoLote.ACTIVO);
            expect(reg1.condicionGeometrica).toBe(CondicionGeometricaLote.SIN_DELIMITAR);
            expect(reg1.version).toBe(1);

            // 2. Consultar Lote recién creado (TER-UC-007)
            const detalle1 = await consultarLoteUC.ejecutar({
                contexto: contextoCapataz,
                loteId: reg1.id,
            });
            expect(detalle1.codigo).toBe('L-01');
            expect(detalle1.tipoSuelo).toBe(TipoSuelo.FRANCO);
            expect(detalle1.sistemaRiego).toBe(SistemaRiegoPrincipal.GOTEO);

            // 2b. Listar Lotes de la Chacra (TER-UC-008)
            const listaLotes = await listarLotesUC.ejecutar({
                contexto: contextoCapataz,
                chacraId: 'cha-001',
            });
            expect(listaLotes.datos).toHaveLength(1);

            // 3. Delimitar el Lote con geometría GeoJSON (TER-UC-010, TER-BR-016)
            const delim = await delimitarLoteUC.ejecutar({
                contexto: contextoAdmin,
                loteId: reg1.id,
                delimitacion: poligonoValido1,
                motivo: 'Delimitación con GPS de precisión',
            });
            expect(delim.superficieHectareas).toBe(16.5);
            expect(delim.condicionGeometrica).toBe(CondicionGeometricaLote.DELIMITADO);
            expect(delim.versionLote).toBe(2);

            // 4. Modificar datos descriptivos con control optimista de versión (TER-UC-009, If-Match)
            const mod = await modificarLoteUC.ejecutar({
                contexto: contextoAdmin,
                loteId: reg1.id,
                versionEsperada: 2,
                nombre: 'Lote Norte Principal',
                tipoSuelo: 'ARCILLOSO',
                sistemaRiego: 'ASPERSION',
                notas: 'Actualización agronómica',
            });
            expect(mod.nombre).toBe('Lote Norte Principal');
            expect(mod.version).toBe(3);

            // 5. Consultar historial geométrico (TER-UC-013)
            const versiones = await consultarVersionesUC.ejecutar({
                contexto: contextoCapataz,
                loteId: reg1.id,
            });
            expect(versiones).toHaveLength(1);
            expect(versiones[0].motivo).toBe('Delimitación con GPS de precisión');

            // 6. Inactivar el Lote (TER-UC-011)
            const inact = await inactivarLoteUC.ejecutar({
                contexto: contextoAdmin,
                loteId: reg1.id,
                versionEsperada: 3,
            });
            expect(inact.estado).toBe(EstadoLote.INACTIVO);
            expect(inact.version).toBe(4);

            // 7. Reactivar el Lote dentro de Chacra activa (TER-UC-012)
            const react = await reactivarLoteUC.ejecutar({
                contexto: contextoAdmin,
                loteId: reg1.id,
                versionEsperada: 4,
            });
            expect(react.estado).toBe(EstadoLote.ACTIVO);
            expect(react.version).toBe(5);

            // 8. Resolver Lote público para módulo externo CUL / LAB (CUL-DEP-002, D-06)
            const pub = await resolvedorLotePublico.resolverPorId(reg1.id);
            expect(pub).toEqual({
                id: reg1.id,
                empresaId: 'emp-001',
                chacraId: 'cha-001',
                codigo: 'L-01',
                estado: 'ACTIVO',
                superficieOficialHectareas: 16.5,
            });
        });
    });

    describe('Reglas de negocio y aislamiento (BRs)', () => {
        it('TER-BR-009: debe rechazar registrar en Chacra de otra Empresa', async () => {
            await expect(
                registrarLoteUC.ejecutar({
                    contexto: contextoAdmin,
                    chacraId: 'cha-otra-empresa',
                    codigo: 'L-99',
                    nombre: 'Lote Invasor',
                }),
            ).rejects.toThrow(ErrorChacraLoteInvalida);
        });

        it('TER-BR-011: debe rechazar código duplicado ignorando mayúsculas y acentos en la misma Chacra', async () => {
            await registrarLoteUC.ejecutar({
                contexto: contextoAdmin,
                chacraId: 'cha-001',
                codigo: 'LÓTE-1',
                nombre: 'Lote 1',
            });

            await expect(
                registrarLoteUC.ejecutar({
                    contexto: contextoAdmin,
                    chacraId: 'cha-001',
                    codigo: 'lote-1',
                    nombre: 'Lote 1 duplicado',
                }),
            ).rejects.toThrow(ErrorCodigoLoteDuplicado);
        });

        it('TER-BR-014: debe rechazar delimitación que se superponga con otro lote activo', async () => {
            const lote = await registrarLoteUC.ejecutar({
                contexto: contextoAdmin,
                chacraId: 'cha-001',
                codigo: 'L-02',
                nombre: 'Lote 2',
            });

            servicioEspacialMock.validarNoSuperposicionYCalcularSuperficie.mockRejectedValueOnce(new ErrorLotesSuperpuestos());

            await expect(
                delimitarLoteUC.ejecutar({
                    contexto: contextoAdmin,
                    loteId: lote.id,
                    delimitacion: poligonoValido1,
                    motivo: 'Intento con solapamiento',
                }),
            ).rejects.toThrow(ErrorLotesSuperpuestos);
        });

        it('TER-BR-019: debe rechazar inactivar lote con procesos pendientes en CUL o LAB', async () => {
            const lote = await registrarLoteUC.ejecutar({
                contexto: contextoAdmin,
                chacraId: 'cha-001',
                codigo: 'L-03',
                nombre: 'Lote con procesos',
            });

            verificadorCultivoMock.tieneImplantacionesActivas.mockResolvedValueOnce(true);

            await expect(
                inactivarLoteUC.ejecutar({
                    contexto: contextoAdmin,
                    loteId: lote.id,
                    versionEsperada: 1,
                }),
            ).rejects.toThrow(ErrorLoteConProcesosActivos);
        });

        it('TER-BR-022: debe denegar acceso a Capataz si la Chacra del lote no está en su alcance', async () => {
            const lote = await registrarLoteUC.ejecutar({
                contexto: contextoAdmin,
                chacraId: 'cha-001',
                codigo: 'L-04',
                nombre: 'Lote Chacra 1',
            });

            const contextoCapatazSinAlcance: ContextoSolicitud = {
                solicitudId: 'sol-099',
                actorId: 'usr-capataz-ajeno',
                empresaId: 'emp-001',
                roles: ['CAPATAZ'],
                permisos: ['territorio:lotes:leer'],
                alcance: { chacras: ['cha-999'] },
            };

            await expect(
                consultarLoteUC.ejecutar({
                    contexto: contextoCapatazSinAlcance,
                    loteId: lote.id,
                }),
            ).rejects.toThrow(ErrorLoteFueraDeAlcance);
        });

        it('TER-BR-023: debe rechazar reactivar lote si la Chacra está INACTIVA', async () => {
            const lote = Lote.crear({
                id: 'lot-inactivo-cha-inactiva',
                empresaId: 'emp-001',
                chacraId: 'cha-inactiva',
                codigo: CodigoLote.crear('L-INACTIVO'),
                nombre: NombreLote.crear('Lote en Chacra Inactiva'),
                creadoPor: 'usr-admin',
                creadoEn: ahora,
            });
            lote.inactivar('usr-admin', ahora);
            await repoLotes.guardar(lote);

            await expect(
                reactivarLoteUC.ejecutar({
                    contexto: contextoAdmin,
                    loteId: lote.id,
                    versionEsperada: 2,
                }),
            ).rejects.toThrow(ErrorEstadoChacraLotesIncompatible);
        });
    });
});
