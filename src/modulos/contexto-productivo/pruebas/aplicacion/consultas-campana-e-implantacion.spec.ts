import { randomUUID } from 'crypto';
import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { ErrorCampanaNoEncontrada, ErrorImplantacionNoEncontrada, ErrorCicloNoEncontrado } from '../../dominio/errores';
import {
    ConsultaImplantaciones,
    ConsultaCampanas,
    ConsultaCiclosProductivos,
    ImplantacionLectura,
    CampanaLectura,
    CicloProductivoLectura,
} from '../../aplicacion/puertos';
import {
    ConsultarCampanaCasoDeUso,
    ListarCampanasCasoDeUso,
    ConsultarImplantacionCasoDeUso,
    ListarImplantacionesCasoDeUso,
    ConsultarCicloProductivoCasoDeUso,
} from '../../aplicacion/consultas';

class ConsultaCampanasEnMemoria implements ConsultaCampanas {
    public campanas: CampanaLectura[] = [];

    async obtenerPorId(id: string, empresaId: string): Promise<CampanaLectura | null> {
        return this.campanas.find((c) => c.id === id && c.empresaId === empresaId) ?? null;
    }
    async listar(filtros: { empresaId: string; estado?: string; anio?: number }): Promise<CampanaLectura[]> {
        return this.campanas.filter((c) => {
            if (c.empresaId !== filtros.empresaId) return false;
            if (filtros.estado && c.estado !== filtros.estado) return false;
            if (filtros.anio && !c.fechaInicio.startsWith(`${filtros.anio}`)) return false;
            return true;
        });
    }
}

class ConsultaImplantacionesEnMemoria implements ConsultaImplantaciones {
    public implantaciones: ImplantacionLectura[] = [];

    async obtenerPorId(id: string, empresaId: string): Promise<ImplantacionLectura | null> {
        return this.implantaciones.find((i) => i.id === id && i.empresaId === empresaId) ?? null;
    }
    async listar(filtros: {
        empresaId: string;
        loteId?: string;
        cultivoId?: string;
        estado?: string;
    }): Promise<ImplantacionLectura[]> {
        return this.implantaciones.filter((i) => {
            if (i.empresaId !== filtros.empresaId) return false;
            if (filtros.loteId && i.loteId !== filtros.loteId) return false;
            if (filtros.cultivoId && i.cultivoId !== filtros.cultivoId) return false;
            if (filtros.estado && i.estado !== filtros.estado) return false;
            return true;
        });
    }
    async obtenerSuperficieOcupadaEnLote(loteId: string, empresaId: string): Promise<number> {
        return this.implantaciones
            .filter((i) => i.loteId === loteId && i.empresaId === empresaId && i.estado === 'ACTIVA')
            .reduce((total, i) => total + i.superficieHectareas, 0);
    }
}

class ConsultaCiclosEnMemoria implements ConsultaCiclosProductivos {
    public ciclos: CicloProductivoLectura[] = [];

    async obtenerPorId(id: string): Promise<CicloProductivoLectura | null> {
        return this.ciclos.find((c) => c.id === id) ?? null;
    }
    async listarPorCampana(campanaId: string): Promise<CicloProductivoLectura[]> {
        return this.ciclos.filter((c) => c.campanaId === campanaId);
    }
    async obtenerCicloActivoDeImplantacion(implantacionId: string): Promise<CicloProductivoLectura | null> {
        return this.ciclos.find((c) => c.implantacionId === implantacionId && c.estado === 'ACTIVO') ?? null;
    }
}

describe('T08 — Casos de uso de Consultas (CUL-UC-010)', () => {
    let consultaCampanas: ConsultaCampanasEnMemoria;
    let consultaImplantaciones: ConsultaImplantacionesEnMemoria;
    let consultaCiclos: ConsultaCiclosEnMemoria;

    const empresaId = randomUUID();
    const contexto: ContextoSolicitud = {
        solicitudId: 'sol-01',
        actorId: 'usr-01',
        empresaId,
        roles: ['ADMINISTRADOR'],
        permisos: ['CUL-UC-010'],
    };

    beforeEach(() => {
        consultaCampanas = new ConsultaCampanasEnMemoria();
        consultaImplantaciones = new ConsultaImplantacionesEnMemoria();
        consultaCiclos = new ConsultaCiclosEnMemoria();
    });

    describe('Consultas de Campaña', () => {
        it('debe consultar campaña por ID con sus ciclos asociados', async () => {
            const campanaId = randomUUID();
            consultaCampanas.campanas.push({
                id: campanaId,
                empresaId,
                nombre: 'Campaña 2026',
                fechaInicio: '2026-06-01',
                fechaFinTentativa: '2027-05-31',
                fechaFinReal: null,
                estado: 'ACTIVA',
                version: 1,
                alcances: [],
                creadoEn: new Date(),
                actualizadoEn: new Date(),
            });

            consultaCiclos.ciclos.push({
                id: randomUUID(),
                campanaId,
                implantacionId: randomUUID(),
                loteId: randomUUID(),
                estado: 'ACTIVO',
                fechaInicio: '2026-06-01',
                fechaFin: null,
                motivoFinalizacion: null,
                creadoEn: new Date(),
                actualizadoEn: new Date(),
            });

            const casoDeUso = new ConsultarCampanaCasoDeUso(consultaCampanas, consultaCiclos);
            const resultado = await casoDeUso.ejecutar(campanaId, contexto);

            expect(resultado.id).toBe(campanaId);
            expect(resultado.ciclos).toHaveLength(1);
        });

        it('debe rechazar con ErrorCampanaNoEncontrada si la campaña no existe', async () => {
            const casoDeUso = new ConsultarCampanaCasoDeUso(consultaCampanas, consultaCiclos);
            await expect(casoDeUso.ejecutar(randomUUID(), contexto)).rejects.toThrow(ErrorCampanaNoEncontrada);
        });

        it('debe listar campañas con filtros aplicados', async () => {
            consultaCampanas.campanas.push(
                {
                    id: randomUUID(),
                    empresaId,
                    nombre: 'Campaña 2026',
                    fechaInicio: '2026-01-01',
                    fechaFinTentativa: '2026-12-31',
                    fechaFinReal: null,
                    estado: 'ACTIVA',
                    version: 1,
                    creadoEn: new Date(),
                    actualizadoEn: new Date(),
                },
                {
                    id: randomUUID(),
                    empresaId,
                    nombre: 'Campaña 2025',
                    fechaInicio: '2025-01-01',
                    fechaFinTentativa: '2025-12-31',
                    fechaFinReal: '2025-12-31',
                    estado: 'CERRADA',
                    version: 1,
                    creadoEn: new Date(),
                    actualizadoEn: new Date(),
                },
            );

            const casoDeUso = new ListarCampanasCasoDeUso(consultaCampanas);
            const res = await casoDeUso.ejecutar({ estado: 'ACTIVA' }, contexto);
            expect(res).toHaveLength(1);
            expect(res[0].nombre).toBe('Campaña 2026');
        });
    });

    describe('Consultas de Implantación', () => {
        it('debe consultar implantación por ID', async () => {
            const impId = randomUUID();
            consultaImplantaciones.implantaciones.push({
                id: impId,
                empresaId,
                loteId: randomUUID(),
                cultivoId: randomUUID(),
                variedadId: null,
                superficieHectareas: 12.0,
                sector: 'Sector 1',
                fechaImplantacion: '2026-01-01',
                estado: 'ACTIVA',
                fechaFinalizacion: null,
                motivoFinalizacion: null,
                version: 1,
                creadoEn: new Date(),
                actualizadoEn: new Date(),
            });

            const casoDeUso = new ConsultarImplantacionCasoDeUso(consultaImplantaciones);
            const resultado = await casoDeUso.ejecutar(impId, contexto);

            expect(resultado.id).toBe(impId);
            expect(resultado.superficieHectareas).toBe(12.0);
        });

        it('debe listar implantaciones por lote', async () => {
            const loteA = randomUUID();
            const loteB = randomUUID();
            consultaImplantaciones.implantaciones.push(
                {
                    id: randomUUID(),
                    empresaId,
                    loteId: loteA,
                    cultivoId: randomUUID(),
                    variedadId: null,
                    superficieHectareas: 5.0,
                    sector: null,
                    fechaImplantacion: '2026-01-01',
                    estado: 'ACTIVA',
                    fechaFinalizacion: null,
                    motivoFinalizacion: null,
                    version: 1,
                    creadoEn: new Date(),
                    actualizadoEn: new Date(),
                },
                {
                    id: randomUUID(),
                    empresaId,
                    loteId: loteB,
                    cultivoId: randomUUID(),
                    variedadId: null,
                    superficieHectareas: 8.0,
                    sector: null,
                    fechaImplantacion: '2026-01-01',
                    estado: 'ACTIVA',
                    fechaFinalizacion: null,
                    motivoFinalizacion: null,
                    version: 1,
                    creadoEn: new Date(),
                    actualizadoEn: new Date(),
                },
            );

            const casoDeUso = new ListarImplantacionesCasoDeUso(consultaImplantaciones);
            const res = await casoDeUso.ejecutar({ loteId: loteA }, contexto);
            expect(res).toHaveLength(1);
            expect(res[0].loteId).toBe(loteA);
        });
    });

    describe('Consulta de Ciclo Productivo', () => {
        it('debe consultar ciclo productivo validando pertenencia a la empresa', async () => {
            const campanaId = randomUUID();
            const cicloId = randomUUID();

            consultaCampanas.campanas.push({
                id: campanaId,
                empresaId,
                nombre: 'Campaña Ciclo',
                fechaInicio: '2026-01-01',
                fechaFinTentativa: '2026-12-31',
                fechaFinReal: null,
                estado: 'ACTIVA',
                version: 1,
                creadoEn: new Date(),
                actualizadoEn: new Date(),
            });

            consultaCiclos.ciclos.push({
                id: cicloId,
                campanaId,
                implantacionId: randomUUID(),
                loteId: randomUUID(),
                estado: 'ACTIVO',
                fechaInicio: '2026-01-01',
                fechaFin: null,
                motivoFinalizacion: null,
                creadoEn: new Date(),
                actualizadoEn: new Date(),
            });

            const casoDeUso = new ConsultarCicloProductivoCasoDeUso(consultaCiclos, consultaCampanas);
            const resultado = await casoDeUso.ejecutar(cicloId, contexto);

            expect(resultado.id).toBe(cicloId);
            expect(resultado.campanaId).toBe(campanaId);
        });

        it('debe rechazar si el ciclo no existe', async () => {
            const casoDeUso = new ConsultarCicloProductivoCasoDeUso(consultaCiclos, consultaCampanas);
            await expect(casoDeUso.ejecutar(randomUUID(), contexto)).rejects.toThrow(ErrorCicloNoEncontrado);
        });
    });
});
