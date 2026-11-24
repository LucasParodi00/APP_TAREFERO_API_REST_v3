import { randomUUID } from 'crypto';
import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { EstadoCampana, EstadoCicloProductivo, EstadoImplantacion, OrigenAlcanceCampana } from '../../dominio/enumeraciones';
import { ErrorCampanaInvalida, ErrorCampanaNoEncontrada } from '../../dominio/errores';
import { Campana, Implantacion } from '../../dominio/agregados';
import { CicloProductivo } from '../../dominio/entidades';
import { NombreCampana, PeriodoCampana, SuperficieHectareas, FechaImplantacion } from '../../dominio/objetos-valor';
import { RepositorioCampanas, RepositorioImplantaciones, RepositorioCiclosProductivos } from '../../dominio/repositorios';
import { ServicioLotesTerritorio } from '../../aplicacion/puertos/servicio-lotes-territorio.puerto';
import { PrepararCampanaCasoDeUso, PrepararCampanaComando } from '../../aplicacion/comandos/preparar-campana.caso-de-uso';
import { ActivarCampanaCasoDeUso, ActivarCampanaComando } from '../../aplicacion/comandos/activar-campana.caso-de-uso';
import {
    AmpliarAlcanceCampanaCasoDeUso,
    AmpliarAlcanceCampanaComando,
} from '../../aplicacion/comandos/ampliar-alcance-campana.caso-de-uso';
import { CerrarCampanaCasoDeUso, CerrarCampanaComando } from '../../aplicacion/comandos/cerrar-campana.caso-de-uso';
import { ReabrirCampanaCasoDeUso, ReabrirCampanaComando } from '../../aplicacion/comandos/reabrir-campana.caso-de-uso';

class RepositorioCampanasEnMemoria implements RepositorioCampanas {
    public campanas: Campana[] = [];

    async guardar(campana: Campana): Promise<void> {
        const index = this.campanas.findIndex((c) => c.id.valor === campana.id.valor);
        if (index >= 0) {
            this.campanas[index] = campana;
        } else {
            this.campanas.push(campana);
        }
    }

    async buscarPorId(id: IdentificadorUuid): Promise<Campana | null> {
        return this.campanas.find((c) => c.id.valor === id.valor) ?? null;
    }

    async buscarPorIdYEmpresa(id: IdentificadorUuid, empresaId: IdentificadorUuid): Promise<Campana | null> {
        return this.campanas.find((c) => c.id.valor === id.valor && c.empresaId.valor === empresaId.valor) ?? null;
    }

    async existeNombreEnEmpresa(
        nombreNormalizado: string,
        empresaId: IdentificadorUuid,
        excluirId?: IdentificadorUuid,
    ): Promise<boolean> {
        return this.campanas.some(
            (c) =>
                c.empresaId.valor === empresaId.valor &&
                c.nombre.valor.trim().toLowerCase() === nombreNormalizado.trim().toLowerCase() &&
                (!excluirId || c.id.valor !== excluirId.valor),
        );
    }
}

class RepositorioImplantacionesEnMemoria implements RepositorioImplantaciones {
    public implantaciones: Implantacion[] = [];

    async guardar(imp: Implantacion): Promise<void> {
        this.implantaciones.push(imp);
    }
    async buscarPorId(id: IdentificadorUuid): Promise<Implantacion | null> {
        return this.implantaciones.find((i) => i.id.valor === id.valor) ?? null;
    }
    async buscarPorIdYEmpresa(id: IdentificadorUuid, empresaId: IdentificadorUuid): Promise<Implantacion | null> {
        return this.implantaciones.find((i) => i.id.valor === id.valor && i.empresaId.valor === empresaId.valor) ?? null;
    }
    async listarActivasPorLote(): Promise<Implantacion[]> {
        return [];
    }
    async buscarActivaPorSector(): Promise<Implantacion | null> {
        return null;
    }
}

class RepositorioCiclosEnMemoria implements RepositorioCiclosProductivos {
    public ciclos: CicloProductivo[] = [];

    async guardar(ciclo: CicloProductivo): Promise<void> {
        const index = this.ciclos.findIndex((c) => c.id.valor === ciclo.id.valor);
        if (index >= 0) {
            this.ciclos[index] = ciclo;
        } else {
            this.ciclos.push(ciclo);
        }
    }
    async buscarPorId(id: IdentificadorUuid): Promise<CicloProductivo | null> {
        return this.ciclos.find((c) => c.id.valor === id.valor) ?? null;
    }
    async buscarActivoPorImplantacion(implantacionId: IdentificadorUuid): Promise<CicloProductivo | null> {
        return (
            this.ciclos.find(
                (c) => c.implantacionId.valor === implantacionId.valor && c.estado === EstadoCicloProductivo.ACTIVO,
            ) ?? null
        );
    }
    async listarPorCampana(campanaId: IdentificadorUuid): Promise<CicloProductivo[]> {
        return this.ciclos.filter((c) => c.campanaId.valor === campanaId.valor);
    }
}

class ServicioLotesTerritorioEnMemoria implements ServicioLotesTerritorio {
    public lotes: Map<string, { id: string; empresaId: string; activo: boolean }> = new Map();

    async obtenerLote(loteId: string, empresaId: string) {
        const lote = this.lotes.get(loteId);
        if (!lote || lote.empresaId !== empresaId) return null;
        return {
            id: lote.id,
            empresaId: lote.empresaId,
            chacraId: randomUUID(),
            codigo: 'L-01',
            activo: lote.activo,
            superficieOficialHectareas: 10,
        };
    }
}

describe('T06 — Comandos de Campaña (CUL-UC-005, CUL-UC-006, CUL-UC-007, CUL-UC-009)', () => {
    let repoCampanas: RepositorioCampanasEnMemoria;
    let repoImplantaciones: RepositorioImplantacionesEnMemoria;
    let repoCiclos: RepositorioCiclosEnMemoria;
    let servicioLotes: ServicioLotesTerritorioEnMemoria;

    const empresaId = randomUUID();
    const loteId = randomUUID();
    const contexto: ContextoSolicitud = {
        solicitudId: 'sol-campana',
        actorId: 'usr-admin',
        empresaId,
        roles: ['ADMINISTRADOR'],
        permisos: ['CUL-UC-005', 'CUL-UC-006', 'CUL-UC-007', 'CUL-UC-009'],
    };

    beforeEach(() => {
        repoCampanas = new RepositorioCampanasEnMemoria();
        repoImplantaciones = new RepositorioImplantacionesEnMemoria();
        repoCiclos = new RepositorioCiclosEnMemoria();
        servicioLotes = new ServicioLotesTerritorioEnMemoria();

        servicioLotes.lotes.set(loteId, {
            id: loteId,
            empresaId,
            activo: true,
        });
    });

    describe('PrepararCampanaCasoDeUso (CUL-UC-005)', () => {
        it('prepara exitosamente una campaña en estado BORRADOR con alcances iniciales', async () => {
            const impId = randomUUID();
            repoImplantaciones.implantaciones.push(
                Implantacion.registrar({
                    id: new IdentificadorUuid(impId),
                    empresaId: new IdentificadorUuid(empresaId),
                    loteId: new IdentificadorUuid(loteId),
                    cultivoId: new IdentificadorUuid(randomUUID()),
                    superficieHectareas: SuperficieHectareas.crear(10),
                    fechaImplantacion: FechaImplantacion.crear('2025-01-01'),
                }),
            );

            const casoDeUso = new PrepararCampanaCasoDeUso(repoCampanas, repoImplantaciones, servicioLotes);

            const comando: PrepararCampanaComando = {
                nombre: 'Campaña Yerba 2026/2027',
                fechaInicio: '2026-06-01',
                fechaFinTentativa: '2027-05-31',
                alcances: [
                    {
                        loteId,
                        implantacionId: impId,
                    },
                ],
            };

            const resultado = await casoDeUso.ejecutar(comando, contexto);

            expect(resultado.id).toBeDefined();
            expect(resultado.nombre).toBe('Campaña Yerba 2026/2027');
            expect(resultado.estado).toBe(EstadoCampana.BORRADOR);
            expect(resultado.alcances).toHaveLength(1);
            expect(repoCampanas.campanas).toHaveLength(1);
        });

        it('rechaza si ya existe una campaña con el mismo nombre en la empresa', async () => {
            repoCampanas.campanas.push(
                Campana.crear({
                    id: new IdentificadorUuid(randomUUID()),
                    empresaId: new IdentificadorUuid(empresaId),
                    nombre: NombreCampana.crear('Campaña Existente'),
                    periodo: PeriodoCampana.crear('2026-01-01', '2026-12-31'),
                }),
            );

            const casoDeUso = new PrepararCampanaCasoDeUso(repoCampanas, repoImplantaciones, servicioLotes);

            const comando: PrepararCampanaComando = {
                nombre: 'campaña existente',
                fechaInicio: '2026-01-01',
                fechaFinTentativa: '2026-12-31',
            };

            await expect(casoDeUso.ejecutar(comando, contexto)).rejects.toThrow(ErrorCampanaInvalida);
        });
    });

    describe('ActivarCampanaCasoDeUso (CUL-UC-006)', () => {
        it('activa la campaña y materializa los ciclos productivos en el repositorio', async () => {
            const impId = randomUUID();
            const campana = Campana.crear({
                id: new IdentificadorUuid(randomUUID()),
                empresaId: new IdentificadorUuid(empresaId),
                nombre: NombreCampana.crear('Campaña Para Activar'),
                periodo: PeriodoCampana.crear('2026-06-01', '2027-05-31'),
            });
            campana.agregarAlcanceInicial({
                id: new IdentificadorUuid(randomUUID()),
                loteId: new IdentificadorUuid(loteId),
                implantacionId: new IdentificadorUuid(impId),
            });
            repoCampanas.campanas.push(campana);

            const casoDeUso = new ActivarCampanaCasoDeUso(repoCampanas, repoCiclos);
            const resultado = await casoDeUso.ejecutar({ campanaId: campana.id.valor }, contexto);

            expect(resultado.estado).toBe(EstadoCampana.ACTIVA);
            expect(resultado.ciclosMaterializados).toBe(1);
            expect(repoCiclos.ciclos).toHaveLength(1);
            expect(repoCiclos.ciclos[0].estado).toBe(EstadoCicloProductivo.ACTIVO);
        });

        it('rechaza activar si alguna implantación ya tiene un ciclo activo (CUL-BR-016)', async () => {
            const impId = randomUUID();
            // Ciclo activo previo en repo
            repoCiclos.ciclos.push(
                CicloProductivo.crear({
                    id: new IdentificadorUuid(randomUUID()),
                    campanaId: new IdentificadorUuid(randomUUID()),
                    implantacionId: new IdentificadorUuid(impId),
                    loteId: new IdentificadorUuid(loteId),
                    fechaInicio: '2026-01-01',
                }),
            );

            const campana = Campana.crear({
                id: new IdentificadorUuid(randomUUID()),
                empresaId: new IdentificadorUuid(empresaId),
                nombre: NombreCampana.crear('Campaña Conflicto'),
                periodo: PeriodoCampana.crear('2026-06-01', '2027-05-31'),
            });
            campana.agregarAlcanceInicial({
                id: new IdentificadorUuid(randomUUID()),
                loteId: new IdentificadorUuid(loteId),
                implantacionId: new IdentificadorUuid(impId),
            });
            repoCampanas.campanas.push(campana);

            const casoDeUso = new ActivarCampanaCasoDeUso(repoCampanas, repoCiclos);

            await expect(casoDeUso.ejecutar({ campanaId: campana.id.valor }, contexto)).rejects.toThrow(ErrorCampanaInvalida);
        });
    });

    describe('AmpliarAlcanceCampanaCasoDeUso (CUL-UC-007)', () => {
        it('amplía alcance de campaña activa y materializa ciclo nuevo', async () => {
            const imp1 = randomUUID();
            const campana = Campana.crear({
                id: new IdentificadorUuid(randomUUID()),
                empresaId: new IdentificadorUuid(empresaId),
                nombre: NombreCampana.crear('Campaña En Curso'),
                periodo: PeriodoCampana.crear('2026-01-01', '2026-12-31'),
            });
            campana.agregarAlcanceInicial({
                id: new IdentificadorUuid(randomUUID()),
                loteId: new IdentificadorUuid(loteId),
                implantacionId: new IdentificadorUuid(imp1),
            });
            campana.activar();
            repoCampanas.campanas.push(campana);

            const lote2 = randomUUID();
            const imp2 = randomUUID();
            servicioLotes.lotes.set(lote2, { id: lote2, empresaId, activo: true });
            repoImplantaciones.implantaciones.push(
                Implantacion.registrar({
                    id: new IdentificadorUuid(imp2),
                    empresaId: new IdentificadorUuid(empresaId),
                    loteId: new IdentificadorUuid(lote2),
                    cultivoId: new IdentificadorUuid(randomUUID()),
                    superficieHectareas: SuperficieHectareas.crear(8),
                    fechaImplantacion: FechaImplantacion.crear('2025-01-01'),
                }),
            );

            const casoDeUso = new AmpliarAlcanceCampanaCasoDeUso(repoCampanas, repoImplantaciones, repoCiclos, servicioLotes);

            const resultado = await casoDeUso.ejecutar(
                {
                    campanaId: campana.id.valor,
                    loteId: lote2,
                    implantacionId: imp2,
                    fechaAmpliacion: '2026-04-01',
                },
                contexto,
            );

            expect(resultado.alcancesTotales).toBe(2);
            expect(resultado.nuevoCicloMaterializado).toBe(true);
            expect(repoCiclos.ciclos).toHaveLength(1);
        });
    });

    describe('CerrarCampanaCasoDeUso y ReabrirCampanaCasoDeUso (CUL-UC-009)', () => {
        it('cierra la campaña y finaliza los ciclos activos en el repositorio', async () => {
            const impId = randomUUID();
            const campana = Campana.crear({
                id: new IdentificadorUuid(randomUUID()),
                empresaId: new IdentificadorUuid(empresaId),
                nombre: NombreCampana.crear('Campaña A Cerrar'),
                periodo: PeriodoCampana.crear('2026-01-01', '2026-12-31'),
            });
            campana.agregarAlcanceInicial({
                id: new IdentificadorUuid(randomUUID()),
                loteId: new IdentificadorUuid(loteId),
                implantacionId: new IdentificadorUuid(impId),
            });
            campana.activar();
            repoCampanas.campanas.push(campana);
            for (const ciclo of campana.ciclos) {
                repoCiclos.ciclos.push(ciclo);
            }

            const casoCerrar = new CerrarCampanaCasoDeUso(repoCampanas, repoCiclos);
            const resCierre = await casoCerrar.ejecutar(
                {
                    campanaId: campana.id.valor,
                    fechaCierre: '2026-11-30',
                },
                contexto,
            );

            expect(resCierre.estado).toBe(EstadoCampana.CERRADA);
            expect(resCierre.fechaFinReal).toBe('2026-11-30');
            expect(repoCiclos.ciclos[0].estado).toBe(EstadoCicloProductivo.FINALIZADO);

            // Reapertura con motivo
            const casoReabrir = new ReabrirCampanaCasoDeUso(repoCampanas);
            const resReapertura = await casoReabrir.ejecutar(
                {
                    campanaId: campana.id.valor,
                    motivo: 'Ajuste de rendimientos pendientes',
                },
                contexto,
            );

            expect(resReapertura.estado).toBe(EstadoCampana.ACTIVA);
            expect(resReapertura.fechaFinReal).toBeNull();
        });
    });
});
