import { randomUUID } from 'crypto';
import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { EstadoImplantacion } from '../../dominio/enumeraciones';
import { ErrorImplantacionNoEncontrada, ErrorImplantacionInvalida } from '../../dominio/errores';
import { Implantacion } from '../../dominio/agregados';
import { SuperficieHectareas, FechaImplantacion } from '../../dominio/objetos-valor';
import { RepositorioImplantaciones } from '../../dominio/repositorios';
import {
    FinalizarImplantacionCasoDeUso,
    FinalizarImplantacionComando,
} from '../../aplicacion/comandos/finalizar-implantacion.caso-de-uso';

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

    async buscarActivaPorSector(): Promise<Implantacion | null> {
        return null;
    }
}

describe('T05 — FinalizarImplantacionCasoDeUso (CUL-UC-004, CUL-BR-010)', () => {
    let casoDeUso: FinalizarImplantacionCasoDeUso;
    let repoImplantaciones: RepositorioImplantacionesEnMemoria;

    const empresaId = randomUUID();
    const contexto: ContextoSolicitud = {
        solicitudId: 'sol-02',
        actorId: 'usr-01',
        empresaId,
        roles: ['ADMINISTRADOR'],
        permisos: ['CUL-UC-004'],
    };

    beforeEach(() => {
        repoImplantaciones = new RepositorioImplantacionesEnMemoria();
        casoDeUso = new FinalizarImplantacionCasoDeUso(repoImplantaciones);
    });

    it('finaliza exitosamente una implantación activa', async () => {
        const impId = randomUUID();
        const implantacion = Implantacion.registrar({
            id: new IdentificadorUuid(impId),
            empresaId: new IdentificadorUuid(empresaId),
            loteId: new IdentificadorUuid(randomUUID()),
            cultivoId: new IdentificadorUuid(randomUUID()),
            superficieHectareas: SuperficieHectareas.crear(10),
            fechaImplantacion: FechaImplantacion.crear('2025-06-01'),
        });
        repoImplantaciones.implantaciones.push(implantacion);

        const comando: FinalizarImplantacionComando = {
            id: impId,
            fechaFinalizacion: '2026-06-01',
            motivo: 'Renovación de plantas',
        };

        const resultado = await casoDeUso.ejecutar(comando, contexto);

        expect(resultado.id).toBe(impId);
        expect(resultado.estado).toBe(EstadoImplantacion.FINALIZADA);
        expect(resultado.fechaFinalizacion).toBe('2026-06-01');
        expect(resultado.motivoFinalizacion).toBe('Renovación de plantas');
        expect(repoImplantaciones.implantaciones[0].estado).toBe(EstadoImplantacion.FINALIZADA);
    });

    it('falla con ErrorImplantacionNoEncontrada si la implantación no existe o es de otra empresa', async () => {
        const comando: FinalizarImplantacionComando = {
            id: randomUUID(),
            fechaFinalizacion: '2026-06-01',
        };

        await expect(casoDeUso.ejecutar(comando, contexto)).rejects.toThrow(ErrorImplantacionNoEncontrada);
    });

    it('falla si la fecha de finalización es anterior a la fecha de implantación', async () => {
        const impId = randomUUID();
        const implantacion = Implantacion.registrar({
            id: new IdentificadorUuid(impId),
            empresaId: new IdentificadorUuid(empresaId),
            loteId: new IdentificadorUuid(randomUUID()),
            cultivoId: new IdentificadorUuid(randomUUID()),
            superficieHectareas: SuperficieHectareas.crear(10),
            fechaImplantacion: FechaImplantacion.crear('2025-06-01'),
        });
        repoImplantaciones.implantaciones.push(implantacion);

        const comando: FinalizarImplantacionComando = {
            id: impId,
            fechaFinalizacion: '2025-05-01',
        };

        await expect(casoDeUso.ejecutar(comando, contexto)).rejects.toThrow(ErrorImplantacionInvalida);
    });
});
