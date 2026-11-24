import { randomUUID } from 'crypto';
import { ErrorImplantacionNoEncontrada, ErrorCicloNoEncontrado } from '../../dominio/errores';
import {
    ConsultaImplantaciones,
    ConsultaCampanas,
    ConsultaCiclosProductivos,
    ImplantacionLectura,
    CampanaLectura,
    CicloProductivoLectura,
} from '../../aplicacion/puertos';
import { ConsultaCultivos } from '../../aplicacion/consultas/consulta-cultivos.puerto';
import { ConsultaEstadosFenologicos } from '../../aplicacion/consultas/consulta-estados-fenologicos.puerto';
import { ConsultaPerfiles } from '../../aplicacion/consultas/consulta-perfiles.puerto';
import { ResolverContextoProductivoCasoDeUso } from '../../aplicacion/consultas/resolver-contexto-productivo.caso-de-uso';

class ConsultaImplantacionesMock implements Partial<ConsultaImplantaciones> {
    public implantaciones: ImplantacionLectura[] = [];

    async obtenerPorId(id: string, empresaId: string): Promise<ImplantacionLectura | null> {
        return this.implantaciones.find((i) => i.id === id && i.empresaId === empresaId) ?? null;
    }
    async listar(filtros: { empresaId: string; loteId?: string; estado?: string }): Promise<ImplantacionLectura[]> {
        return this.implantaciones.filter(
            (i) =>
                i.empresaId === filtros.empresaId &&
                (!filtros.loteId || i.loteId === filtros.loteId) &&
                (!filtros.estado || i.estado === filtros.estado),
        );
    }
}

class ConsultaCampanasMock implements Partial<ConsultaCampanas> {
    public campanas: CampanaLectura[] = [];

    async obtenerPorId(id: string, empresaId: string): Promise<CampanaLectura | null> {
        return this.campanas.find((c) => c.id === id && c.empresaId === empresaId) ?? null;
    }
    async listar(): Promise<CampanaLectura[]> {
        return this.campanas;
    }
}

class ConsultaCiclosMock implements Partial<ConsultaCiclosProductivos> {
    public ciclos: CicloProductivoLectura[] = [];

    async obtenerPorId(id: string): Promise<CicloProductivoLectura | null> {
        return this.ciclos.find((c) => c.id === id) ?? null;
    }
    async obtenerCicloActivoDeImplantacion(implantacionId: string): Promise<CicloProductivoLectura | null> {
        return this.ciclos.find((c) => c.implantacionId === implantacionId && c.estado === 'ACTIVO') ?? null;
    }
}

class ConsultaCultivosMock implements Partial<ConsultaCultivos> {
    public cultivos: Map<string, { id: string; nombre: string }> = new Map();

    async consultarPorId(id: string): Promise<any> {
        const c = this.cultivos.get(id);
        if (!c) return null;
        return {
            id: c.id,
            nombre: c.nombre,
            codigo: 'COD',
            estado: 'ACTIVO',
            variedades: [],
        };
    }
}

class ConsultaEstadosFenologicosMock implements Partial<ConsultaEstadosFenologicos> {
    public estados: Array<{ id: string; codigo: string; nombre: string; orden: number; cultivoId: string }> = [];

    async listarPorCultivo(filtros: { cultivoId: string }): Promise<any[]> {
        return this.estados.filter((e) => e.cultivoId === filtros.cultivoId).sort((a, b) => a.orden - b.orden);
    }
}

class ConsultaPerfilesMock implements Partial<ConsultaPerfiles> {
    async listar(): Promise<any> {
        return { datos: [], total: 0 };
    }
}

describe('T09 — ResolverContextoProductivoCasoDeUso (CUL-UC-011, CUL-DEP-004 a CUL-DEP-007)', () => {
    let casoDeUso: ResolverContextoProductivoCasoDeUso;
    let consultaImplantaciones: ConsultaImplantacionesMock;
    let consultaCampanas: ConsultaCampanasMock;
    let consultaCiclos: ConsultaCiclosMock;
    let consultaCultivos: ConsultaCultivosMock;
    let consultaEstados: ConsultaEstadosFenologicosMock;
    let consultaPerfiles: ConsultaPerfilesMock;

    const empresaId = randomUUID();
    const loteId = randomUUID();
    const cultivoId = randomUUID();
    const impId = randomUUID();
    const campanaId = randomUUID();
    const cicloId = randomUUID();

    beforeEach(() => {
        consultaImplantaciones = new ConsultaImplantacionesMock();
        consultaCampanas = new ConsultaCampanasMock();
        consultaCiclos = new ConsultaCiclosMock();
        consultaCultivos = new ConsultaCultivosMock();
        consultaEstados = new ConsultaEstadosFenologicosMock();
        consultaPerfiles = new ConsultaPerfilesMock();

        consultaCultivos.cultivos.set(cultivoId, { id: cultivoId, nombre: 'Yerba Mate' });

        consultaEstados.estados.push(
            { id: randomUUID(), codigo: 'BROTACION', nombre: 'Brotación', orden: 1, cultivoId },
            { id: randomUUID(), codigo: 'DESARROLLO', nombre: 'Desarrollo Foliar', orden: 2, cultivoId },
        );

        consultaImplantaciones.implantaciones.push({
            id: impId,
            empresaId,
            loteId,
            cultivoId,
            variedadId: null,
            superficieHectareas: 10.0,
            sector: 'Sector 1',
            fechaImplantacion: '2025-01-01',
            estado: 'ACTIVA',
            fechaFinalizacion: null,
            motivoFinalizacion: null,
            version: 1,
            creadoEn: new Date(),
            actualizadoEn: new Date(),
        });

        consultaCampanas.campanas.push({
            id: campanaId,
            empresaId,
            nombre: 'Campaña 2026/2027',
            fechaInicio: '2026-06-01',
            fechaFinTentativa: '2027-05-31',
            fechaFinReal: null,
            estado: 'ACTIVA',
            version: 1,
            creadoEn: new Date(),
            actualizadoEn: new Date(),
        });

        consultaCiclos.ciclos.push({
            id: cicloId,
            campanaId,
            implantacionId: impId,
            loteId,
            estado: 'ACTIVO',
            fechaInicio: '2026-06-01',
            fechaFin: null,
            motivoFinalizacion: null,
            creadoEn: new Date(),
            actualizadoEn: new Date(),
        });

        casoDeUso = new ResolverContextoProductivoCasoDeUso(
            consultaImplantaciones as any,
            consultaCampanas as any,
            consultaCiclos as any,
            consultaCultivos as any,
            consultaEstados as any,
            consultaPerfiles as any,
        );
    });

    it('resuelve contexto completo por loteId exitosamente', async () => {
        const resultado = await casoDeUso.resolverContexto({
            empresaId,
            loteId,
            fecha: '2026-07-01',
        });

        expect(resultado.loteId).toBe(loteId);
        expect(resultado.implantacionId).toBe(impId);
        expect(resultado.cultivoId).toBe(cultivoId);
        expect(resultado.cultivoNombre).toBe('Yerba Mate');
        expect(resultado.campanaId).toBe(campanaId);
        expect(resultado.campanaNombre).toBe('Campaña 2026/2027');
        expect(resultado.cicloId).toBe(cicloId);
        expect(resultado.estadosFenologicos).toHaveLength(2);
        expect(resultado.estadosFenologicos[0].codigo).toBe('BROTACION');
    });

    it('resuelve contexto por cicloId directamente', async () => {
        const resultado = await casoDeUso.resolverContexto({
            empresaId,
            cicloId,
        });

        expect(resultado.cicloId).toBe(cicloId);
        expect(resultado.implantacionId).toBe(impId);
        expect(resultado.cultivoId).toBe(cultivoId);
        expect(resultado.campanaId).toBe(campanaId);
    });

    it('lanza ErrorImplantacionNoEncontrada si el lote no tiene implantaciones activas', async () => {
        const loteVacio = randomUUID();
        await expect(
            casoDeUso.resolverContexto({
                empresaId,
                loteId: loteVacio,
            }),
        ).rejects.toThrow(ErrorImplantacionNoEncontrada);
    });

    it('lanza ErrorCicloNoEncontrado si se busca un ciclo inexistente', async () => {
        await expect(
            casoDeUso.resolverContexto({
                empresaId,
                cicloId: randomUUID(),
            }),
        ).rejects.toThrow(ErrorCicloNoEncontrado);
    });
});
