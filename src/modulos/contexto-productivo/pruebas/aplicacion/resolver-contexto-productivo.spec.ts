import { randomUUID } from 'crypto';
import { ResultadoPaginado } from '../../../../comun/aplicacion';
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
import { ConsultaEstadosFenologicos, FiltrosConsultaEstadosFenologicos } from '../../aplicacion/consultas/consulta-estados-fenologicos.puerto';
import { ConsultaPerfiles } from '../../aplicacion/consultas/consulta-perfiles.puerto';
import { ResolverContextoProductivoCasoDeUso } from '../../aplicacion/consultas/resolver-contexto-productivo.caso-de-uso';
import type { CultivoDetalleLectura, EstadoFenologicoLectura, PerfilResumenLectura, PerfilDetalleLectura } from '../../aplicacion/modelos-lectura';

class ConsultaImplantacionesMock implements Partial<ConsultaImplantaciones> {
    public implantaciones: ImplantacionLectura[] = [];

    obtenerPorId(id: string, empresaId: string): Promise<ImplantacionLectura | null> {
        return Promise.resolve(this.implantaciones.find((i) => i.id === id && i.empresaId === empresaId) ?? null);
    }
    listar(filtros: { empresaId: string; loteId?: string; estado?: string }): Promise<ImplantacionLectura[]> {
        return Promise.resolve(
            this.implantaciones.filter(
                (i) =>
                    i.empresaId === filtros.empresaId &&
                    (!filtros.loteId || i.loteId === filtros.loteId) &&
                    (!filtros.estado || i.estado === filtros.estado),
            ),
        );
    }
}

class ConsultaCampanasMock implements ConsultaCampanas {
    public campanas: CampanaLectura[] = [];

    obtenerPorId(id: string, empresaId: string): Promise<CampanaLectura | null> {
        return Promise.resolve(this.campanas.find((c) => c.id === id && c.empresaId === empresaId) ?? null);
    }
    listar(): Promise<CampanaLectura[]> {
        return Promise.resolve(this.campanas);
    }
}

class ConsultaCiclosMock implements Partial<ConsultaCiclosProductivos> {
    public ciclos: CicloProductivoLectura[] = [];

    obtenerPorId(id: string): Promise<CicloProductivoLectura | null> {
        return Promise.resolve(this.ciclos.find((c) => c.id === id) ?? null);
    }
    obtenerCicloActivoDeImplantacion(implantacionId: string): Promise<CicloProductivoLectura | null> {
        return Promise.resolve(this.ciclos.find((c) => c.implantacionId === implantacionId && c.estado === 'ACTIVO') ?? null);
    }
}

class ConsultaCultivosMock implements Partial<ConsultaCultivos> {
    public cultivos: Map<string, { id: string; nombre: string }> = new Map();

    consultarPorId(id: string): Promise<CultivoDetalleLectura | null> {
        const c = this.cultivos.get(id);
        if (!c) return Promise.resolve(null);
        return Promise.resolve({
            id: c.id,
            nombre: c.nombre,
            codigo: 'COD',
            estado: 'ACTIVO',
            descripcion: null,
            variedades: [],
        } as CultivoDetalleLectura);
    }
}

class ConsultaEstadosFenologicosMock implements Partial<ConsultaEstadosFenologicos> {
    public estados: Array<{ id: string; codigo: string; nombre: string; orden: number; cultivoId: string }> = [];

    listarPorCultivo(filtros: FiltrosConsultaEstadosFenologicos): Promise<EstadoFenologicoLectura[]> {
        return Promise.resolve(
            this.estados
                .filter((e) => e.cultivoId === filtros.cultivoId)
                .sort((a, b) => a.orden - b.orden) as EstadoFenologicoLectura[],
        );
    }
}

class ConsultaPerfilesMock implements Partial<ConsultaPerfiles> {
    listar(): Promise<ResultadoPaginado<PerfilResumenLectura>> {
        return Promise.resolve(new ResultadoPaginado<PerfilResumenLectura>([], { total: 0, limite: 10, desplazamiento: 0 }));
    }
    consultarPorId(): Promise<PerfilDetalleLectura | null> {
        return Promise.resolve(null);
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
            consultaImplantaciones as unknown as ConsultaImplantaciones,
            consultaCampanas,
            consultaCiclos as unknown as ConsultaCiclosProductivos,
            consultaCultivos as unknown as ConsultaCultivos,
            consultaEstados as unknown as ConsultaEstadosFenologicos,
            consultaPerfiles as unknown as ConsultaPerfiles,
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

    it('resuelve campos de perfil con opciones cuando se especifica destinoPerfil', async () => {
        const perfilId = randomUUID();
        consultaPerfiles.listar = jest.fn().mockResolvedValue({
            datos: [{ id: perfilId }],
            total: 1,
        });
        consultaPerfiles.consultarPorId = jest.fn().mockResolvedValue({
            id: perfilId,
            versiones: [
                {
                    estado: 'PUBLICADA',
                    campos: [
                        {
                            codigo: 'TIPO_SUELO',
                            nombre: 'Tipo de Suelo',
                            tipo: 'SELECCION',
                            obligatorio: true,
                            destino: 'LABOR',
                            validaciones: { opciones: ['ARENOSO', 'ARCILLOSO'] },
                        },
                    ],
                },
            ],
        });

        const resultado = await casoDeUso.resolverContexto({
            empresaId,
            loteId,
            destinoPerfil: 'LABOR',
        });

        expect(resultado.camposPerfil).toHaveLength(1);
        expect(resultado.camposPerfil[0].codigo).toBe('TIPO_SUELO');
        expect(resultado.camposPerfil[0].opciones).toEqual(['ARENOSO', 'ARCILLOSO']);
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
