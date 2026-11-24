import { randomUUID } from 'crypto';
import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { EstadoCicloProductivo, EstadoCampana } from '../../dominio/enumeraciones';
import { ErrorCicloNoEncontrado, ErrorCicloProductivoInvalido } from '../../dominio/errores';
import { Campana } from '../../dominio/agregados';
import { CicloProductivo } from '../../dominio/entidades';
import { NombreCampana, PeriodoCampana } from '../../dominio/objetos-valor';
import { RepositorioCampanas, RepositorioCiclosProductivos } from '../../dominio/repositorios';
import {
    FinalizarCicloProductivoCasoDeUso,
    FinalizarCicloProductivoComando,
} from '../../aplicacion/comandos/finalizar-ciclo-productivo.caso-de-uso';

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
    async existeNombreEnEmpresa(): Promise<boolean> {
        return false;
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
    async buscarActivoPorImplantacion(): Promise<CicloProductivo | null> {
        return null;
    }
    async listarPorCampana(campanaId: IdentificadorUuid): Promise<CicloProductivo[]> {
        return this.ciclos.filter((c) => c.campanaId.valor === campanaId.valor);
    }
}

describe('T07 — FinalizarCicloProductivoCasoDeUso (CUL-UC-008, CUL-BR-019, CUL-BR-020)', () => {
    let casoDeUso: FinalizarCicloProductivoCasoDeUso;
    let repoCampanas: RepositorioCampanasEnMemoria;
    let repoCiclos: RepositorioCiclosEnMemoria;

    const empresaId = randomUUID();
    const contexto: ContextoSolicitud = {
        solicitudId: 'sol-ciclo',
        actorId: 'usr-01',
        empresaId,
        roles: ['ADMINISTRADOR'],
        permisos: ['CUL-UC-008'],
    };

    beforeEach(() => {
        repoCampanas = new RepositorioCampanasEnMemoria();
        repoCiclos = new RepositorioCiclosEnMemoria();
        casoDeUso = new FinalizarCicloProductivoCasoDeUso(repoCampanas, repoCiclos);
    });

    it('finaliza exitosamente un ciclo productivo activo de una campaña activa', async () => {
        const campana = Campana.crear({
            id: new IdentificadorUuid(randomUUID()),
            empresaId: new IdentificadorUuid(empresaId),
            nombre: NombreCampana.crear('Campaña 2026'),
            periodo: PeriodoCampana.crear('2026-01-01', '2026-12-31'),
        });
        campana.agregarAlcanceInicial({
            id: new IdentificadorUuid(randomUUID()),
            loteId: new IdentificadorUuid(randomUUID()),
            implantacionId: new IdentificadorUuid(randomUUID()),
        });
        campana.activar();
        repoCampanas.campanas.push(campana);

        const ciclo = campana.ciclos[0];
        repoCiclos.ciclos.push(ciclo);

        const comando: FinalizarCicloProductivoComando = {
            cicloId: ciclo.id.valor,
            fechaFin: '2026-08-15',
            motivo: 'Cosecha anticipada',
        };

        const resultado = await casoDeUso.ejecutar(comando, contexto);

        expect(resultado.id).toBe(ciclo.id.valor);
        expect(resultado.estado).toBe(EstadoCicloProductivo.FINALIZADO);
        expect(resultado.fechaFin).toBe('2026-08-15');
        expect(resultado.motivoFinalizacion).toBe('Cosecha anticipada');
        expect(repoCiclos.ciclos[0].estado).toBe(EstadoCicloProductivo.FINALIZADO);
    });

    it('falla con ErrorCicloNoEncontrado si el ciclo no existe', async () => {
        const comando: FinalizarCicloProductivoComando = {
            cicloId: randomUUID(),
            fechaFin: '2026-08-15',
        };

        await expect(casoDeUso.ejecutar(comando, contexto)).rejects.toThrow(ErrorCicloNoEncontrado);
    });

    it('falla si la campaña a la que pertenece el ciclo está cerrada (CUL-BR-020)', async () => {
        const campana = Campana.crear({
            id: new IdentificadorUuid(randomUUID()),
            empresaId: new IdentificadorUuid(empresaId),
            nombre: NombreCampana.crear('Campaña Cerrada'),
            periodo: PeriodoCampana.crear('2026-01-01', '2026-12-31'),
        });
        campana.agregarAlcanceInicial({
            id: new IdentificadorUuid(randomUUID()),
            loteId: new IdentificadorUuid(randomUUID()),
            implantacionId: new IdentificadorUuid(randomUUID()),
        });
        campana.activar();
        campana.cerrar({ fechaCierre: '2026-11-01' });
        repoCampanas.campanas.push(campana);

        const ciclo = campana.ciclos[0];
        repoCiclos.ciclos.push(ciclo);

        const comando: FinalizarCicloProductivoComando = {
            cicloId: ciclo.id.valor,
            fechaFin: '2026-10-01',
        };

        await expect(casoDeUso.ejecutar(comando, contexto)).rejects.toThrow(ErrorCicloProductivoInvalido);
    });
});
