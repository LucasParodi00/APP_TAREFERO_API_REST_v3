import { randomUUID } from 'crypto';
import { ContextoSolicitud, GeneradorIdentificadores } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { EstadoCultivo, EstadoHabilitacion, EstadoVariedad, EstadoImplantacion } from '../../dominio/enumeraciones';
import {
    ErrorCultivoNoHabilitado,
    ErrorVariedadNoHabilitada,
    ErrorSuperficieExcedida,
    ErrorSectorDuplicado,
    ErrorImplantacionInvalida,
} from '../../dominio/errores';
import {
    Cultivo,
    Variedad,
    HabilitacionCultivoEmpresa,
    HabilitacionVariedadEmpresa,
    Implantacion,
} from '../../dominio/agregados';
import {
    CodigoCultivo,
    NombreCultivo,
    CodigoVariedad,
    NombreVariedad,
    SuperficieHectareas,
    SectorLote,
    FechaImplantacion,
} from '../../dominio/objetos-valor';
import {
    RepositorioImplantaciones,
    RepositorioHabilitacionesCultivo,
    RepositorioHabilitacionesVariedad,
} from '../../dominio/repositorios';
import { ServicioLotesTerritorio } from '../../aplicacion/puertos/servicio-lotes-territorio.puerto';
import {
    RegistrarImplantacionCasoDeUso,
    RegistrarImplantacionComando,
} from '../../aplicacion/comandos/registrar-implantacion.caso-de-uso';

class RepositorioImplantacionesEnMemoria implements RepositorioImplantaciones {
    public implantaciones: Implantacion[] = [];

    async guardar(implantacion: Implantacion): Promise<void> {
        const index = this.implantaciones.findIndex((i) => i.id.valor === implantacion.id.valor);
        if (index >= 0) {
            this.implantaciones[index] = implantacion;
        } else {
            this.implantaciones.push(implantacion);
        }
    }

    async buscarPorId(id: IdentificadorUuid): Promise<Implantacion | null> {
        return this.implantaciones.find((i) => i.id.valor === id.valor) ?? null;
    }

    async buscarPorIdYEmpresa(id: IdentificadorUuid, empresaId: IdentificadorUuid): Promise<Implantacion | null> {
        return this.implantaciones.find((i) => i.id.valor === id.valor && i.empresaId.valor === empresaId.valor) ?? null;
    }

    async listarActivasPorLote(loteId: IdentificadorUuid, empresaId: IdentificadorUuid): Promise<Implantacion[]> {
        return this.implantaciones.filter(
            (i) =>
                i.loteId.valor === loteId.valor &&
                i.empresaId.valor === empresaId.valor &&
                i.estado === EstadoImplantacion.ACTIVA,
        );
    }

    async buscarActivaPorSector(
        loteId: IdentificadorUuid,
        sectorNormalizado: string,
        empresaId: IdentificadorUuid,
    ): Promise<Implantacion | null> {
        return (
            this.implantaciones.find(
                (i) =>
                    i.loteId.valor === loteId.valor &&
                    i.empresaId.valor === empresaId.valor &&
                    i.estado === EstadoImplantacion.ACTIVA &&
                    i.sector?.normalizado === sectorNormalizado,
            ) ?? null
        );
    }
}

class RepositorioHabilitacionesCultivoEnMemoria implements RepositorioHabilitacionesCultivo {
    public habilitaciones: HabilitacionCultivoEmpresa[] = [];

    async guardar(hab: HabilitacionCultivoEmpresa): Promise<void> {
        this.habilitaciones.push(hab);
    }
    async buscarPorId(): Promise<HabilitacionCultivoEmpresa | null> {
        return null;
    }
    async buscarPorCultivoYEmpresa(
        cultivoId: IdentificadorUuid,
        empresaId: IdentificadorUuid,
    ): Promise<HabilitacionCultivoEmpresa | null> {
        return (
            this.habilitaciones.find((h) => h.cultivoId.valor === cultivoId.valor && h.empresaId.valor === empresaId.valor) ??
            null
        );
    }
    async buscarPorEmpresa(): Promise<HabilitacionCultivoEmpresa[]> {
        return [];
    }
}

class RepositorioHabilitacionesVariedadEnMemoria implements RepositorioHabilitacionesVariedad {
    public habilitaciones: HabilitacionVariedadEmpresa[] = [];

    async guardar(hab: HabilitacionVariedadEmpresa): Promise<void> {
        this.habilitaciones.push(hab);
    }
    async buscarPorId(): Promise<HabilitacionVariedadEmpresa | null> {
        return null;
    }
    async buscarPorVariedadYEmpresa(
        variedadId: IdentificadorUuid,
        empresaId: IdentificadorUuid,
    ): Promise<HabilitacionVariedadEmpresa | null> {
        return (
            this.habilitaciones.find((h) => h.variedadId.valor === variedadId.valor && h.empresaId.valor === empresaId.valor) ??
            null
        );
    }
    async buscarPorEmpresa(): Promise<HabilitacionVariedadEmpresa[]> {
        return [];
    }
}

class ServicioLotesTerritorioEnMemoria implements ServicioLotesTerritorio {
    public lotes: Map<string, { id: string; empresaId: string; activo: boolean; superficieOficialHectareas: number | null }> =
        new Map();

    async obtenerLote(loteId: string, empresaId: string) {
        const lote = this.lotes.get(loteId);
        if (!lote || lote.empresaId !== empresaId) return null;
        return {
            id: lote.id,
            empresaId: lote.empresaId,
            chacraId: randomUUID(),
            codigo: 'L-01',
            activo: lote.activo,
            superficieOficialHectareas: lote.superficieOficialHectareas,
        };
    }
}

describe('T05 — RegistrarImplantacionCasoDeUso (CUL-UC-003, CUL-BR-008, CUL-BR-009, CUL-BR-024)', () => {
    let casoDeUso: RegistrarImplantacionCasoDeUso;
    let repoImplantaciones: RepositorioImplantacionesEnMemoria;
    let repoHabCultivos: RepositorioHabilitacionesCultivoEnMemoria;
    let repoHabVariedades: RepositorioHabilitacionesVariedadEnMemoria;
    let servicioLotes: ServicioLotesTerritorioEnMemoria;

    const empresaId = randomUUID();
    const loteId = randomUUID();
    const cultivoId = randomUUID();
    const variedadId = randomUUID();
    const contexto: ContextoSolicitud = {
        solicitudId: 'sol-01',
        actorId: 'usr-01',
        empresaId,
        roles: ['ADMINISTRADOR'],
        permisos: ['CUL-UC-003'],
    };

    beforeEach(() => {
        repoImplantaciones = new RepositorioImplantacionesEnMemoria();
        repoHabCultivos = new RepositorioHabilitacionesCultivoEnMemoria();
        repoHabVariedades = new RepositorioHabilitacionesVariedadEnMemoria();
        servicioLotes = new ServicioLotesTerritorioEnMemoria();

        servicioLotes.lotes.set(loteId, {
            id: loteId,
            empresaId,
            activo: true,
            superficieOficialHectareas: 20.0,
        });

        repoHabCultivos.guardar(
            HabilitacionCultivoEmpresa.crear({
                id: new IdentificadorUuid(randomUUID()),
                empresaId: new IdentificadorUuid(empresaId),
                cultivoId: new IdentificadorUuid(cultivoId),
                estado: EstadoHabilitacion.HABILITADA,
            }),
        );

        repoHabVariedades.guardar(
            HabilitacionVariedadEmpresa.crear({
                id: new IdentificadorUuid(randomUUID()),
                empresaId: new IdentificadorUuid(empresaId),
                variedadId: new IdentificadorUuid(variedadId),
                cultivoId: new IdentificadorUuid(cultivoId),
                estado: EstadoHabilitacion.HABILITADA,
                cultivoEstaHabilitado: true,
            }),
        );

        casoDeUso = new RegistrarImplantacionCasoDeUso(repoImplantaciones, repoHabCultivos, repoHabVariedades, servicioLotes);
    });

    it('registra exitosamente una implantación con cultivo y variedad habilitados', async () => {
        const comando: RegistrarImplantacionComando = {
            loteId,
            cultivoId,
            variedadId,
            superficieHectareas: 10.5,
            sector: 'Sector A',
            fechaImplantacion: '2026-03-01',
        };

        const resultado = await casoDeUso.ejecutar(comando, contexto);

        expect(resultado.id).toBeDefined();
        expect(resultado.superficieHectareas).toBe(10.5);
        expect(resultado.estado).toBe(EstadoImplantacion.ACTIVA);
        expect(repoImplantaciones.implantaciones).toHaveLength(1);
    });

    it('rechaza si el lote no existe o no está activo', async () => {
        const loteInactivo = randomUUID();
        servicioLotes.lotes.set(loteInactivo, {
            id: loteInactivo,
            empresaId,
            activo: false,
            superficieOficialHectareas: 10,
        });

        const comando: RegistrarImplantacionComando = {
            loteId: loteInactivo,
            cultivoId,
            superficieHectareas: 5,
            fechaImplantacion: '2026-03-01',
        };

        await expect(casoDeUso.ejecutar(comando, contexto)).rejects.toThrow(ErrorImplantacionInvalida);
    });

    it('rechaza si el cultivo no está habilitado para la empresa (CUL-BR-003, CUL-BR-024)', async () => {
        const cultivoNoHab = randomUUID();
        const comando: RegistrarImplantacionComando = {
            loteId,
            cultivoId: cultivoNoHab,
            superficieHectareas: 5,
            fechaImplantacion: '2026-03-01',
        };

        await expect(casoDeUso.ejecutar(comando, contexto)).rejects.toThrow(ErrorCultivoNoHabilitado);
    });

    it('rechaza si la variedad no está habilitada para la empresa (CUL-BR-024)', async () => {
        const variedadNoHab = randomUUID();
        const comando: RegistrarImplantacionComando = {
            loteId,
            cultivoId,
            variedadId: variedadNoHab,
            superficieHectareas: 5,
            fechaImplantacion: '2026-03-01',
        };

        await expect(casoDeUso.ejecutar(comando, contexto)).rejects.toThrow(ErrorVariedadNoHabilitada);
    });

    it('rechaza si la superficie solicitada supera la disponible del lote (CUL-BR-008)', async () => {
        // Lote tiene 20 hectáreas. Ponemos una existente de 15.
        repoImplantaciones.implantaciones.push(
            Implantacion.registrar({
                id: new IdentificadorUuid(randomUUID()),
                empresaId: new IdentificadorUuid(empresaId),
                loteId: new IdentificadorUuid(loteId),
                cultivoId: new IdentificadorUuid(cultivoId),
                superficieHectareas: SuperficieHectareas.crear(15.0),
                fechaImplantacion: FechaImplantacion.crear('2025-01-01'),
            }),
        );

        // Pedimos 6 hectáreas más (15 + 6 = 21 > 20)
        const comando: RegistrarImplantacionComando = {
            loteId,
            cultivoId,
            superficieHectareas: 6.0,
            fechaImplantacion: '2026-03-01',
        };

        await expect(casoDeUso.ejecutar(comando, contexto)).rejects.toThrow(ErrorSuperficieExcedida);
    });

    it('rechaza si el sector especificado ya está ocupado por una implantación activa (CUL-BR-009)', async () => {
        repoImplantaciones.implantaciones.push(
            Implantacion.registrar({
                id: new IdentificadorUuid(randomUUID()),
                empresaId: new IdentificadorUuid(empresaId),
                loteId: new IdentificadorUuid(loteId),
                cultivoId: new IdentificadorUuid(cultivoId),
                superficieHectareas: SuperficieHectareas.crear(5.0),
                sector: SectorLote.crear('Sector Este'),
                fechaImplantacion: FechaImplantacion.crear('2025-01-01'),
            }),
        );

        const comando: RegistrarImplantacionComando = {
            loteId,
            cultivoId,
            superficieHectareas: 5.0,
            sector: ' sector  este ',
            fechaImplantacion: '2026-03-01',
        };

        await expect(casoDeUso.ejecutar(comando, contexto)).rejects.toThrow(ErrorSectorDuplicado);
    });
});
