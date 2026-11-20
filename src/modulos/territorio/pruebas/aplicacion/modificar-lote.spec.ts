/* eslint-disable @typescript-eslint/unbound-method */
import { ModificarLoteCasoDeUso } from '../../aplicacion/comandos/modificar-lote.caso-de-uso';
import type { RepositorioLotes } from '../../dominio/repositorios/repositorio-lotes';
import type { Reloj, ContextoSolicitud } from '../../../../comun/aplicacion';
import { Lote } from '../../dominio/agregados/lote';
import { CodigoLote, NombreLote } from '../../dominio/objetos-valor';
import { TipoSuelo, SistemaRiegoPrincipal } from '../../dominio/enumeraciones';
import {
    ErrorAccesoDenegado,
    ErrorLoteNoEncontrado,
    ErrorVersionConflicto,
    ErrorNombreLoteInvalido,
    ErrorTipoSueloInvalido,
    ErrorSistemaRiegoInvalido,
} from '../../dominio/errores';

describe('T06 - ModificarLoteCasoDeUso (TER-UC-009)', () => {
    let casoDeUso: ModificarLoteCasoDeUso;
    let repoLotesMock: jest.Mocked<RepositorioLotes>;
    let relojMock: jest.Mocked<Reloj>;

    const ahora = new Date('2026-11-19T10:00:00Z');
    const contextoAdmin: ContextoSolicitud = {
        solicitudId: 'sol-001',
        actorId: 'usr-admin',
        empresaId: 'emp-001',
        roles: ['ADMINISTRADOR'],
        permisos: ['territorio:lotes:editar'],
    };

    const contextoCapataz: ContextoSolicitud = {
        solicitudId: 'sol-002',
        actorId: 'usr-capataz',
        empresaId: 'emp-001',
        roles: ['CAPATAZ'],
        permisos: ['territorio:lotes:leer'],
        alcance: { chacras: ['cha-001'] },
    };

    let loteExistente: Lote;

    beforeEach(() => {
        loteExistente = Lote.crear({
            id: 'lot-001',
            empresaId: 'emp-001',
            chacraId: 'cha-001',
            codigo: CodigoLote.crear('L-01'),
            nombre: NombreLote.crear('Nombre Viejo'),
            tipoSuelo: TipoSuelo.FRANCO,
            sistemaRiego: SistemaRiegoPrincipal.GOTEO,
            notas: 'Notas anteriores',
            creadoPor: 'usr-admin',
            creadoEn: ahora,
        });

        repoLotesMock = {
            guardar: jest.fn().mockResolvedValue(undefined),
            buscarPorId: jest.fn().mockImplementation((id: string, emp: string) => {
                if (id === 'lot-001' && emp === 'emp-001') return Promise.resolve(loteExistente);
                return Promise.resolve(null);
            }),
            existePorCodigoEnChacra: jest.fn().mockResolvedValue(false),
        };

        relojMock = {
            ahora: jest.fn().mockReturnValue(new Date('2026-11-19T11:00:00Z')),
        };

        casoDeUso = new ModificarLoteCasoDeUso(repoLotesMock, relojMock);
    });

    it('debe modificar datos descriptivos e incrementar la versión del lote', async () => {
        const resultado = await casoDeUso.ejecutar({
            contexto: contextoAdmin,
            loteId: 'lot-001',
            versionEsperada: 1,
            nombre: 'Nombre Modificado',
            tipoSuelo: 'ARCILLOSO',
            sistemaRiego: 'ASPERSION',
            notas: 'Nuevas notas actualizadas',
        });

        expect(resultado.id).toBe('lot-001');
        expect(resultado.nombre).toBe('Nombre Modificado');
        expect(resultado.tipoSuelo).toBe(TipoSuelo.ARCILLOSO);
        expect(resultado.sistemaRiego).toBe(SistemaRiegoPrincipal.ASPERSION);
        expect(resultado.notas).toBe('Nuevas notas actualizadas');
        expect(resultado.version).toBe(2);
        expect(repoLotesMock.guardar).toHaveBeenCalledTimes(1);
    });

    it('debe rechazar si el usuario no tiene permisos suficientes (ej. Capataz)', async () => {
        await expect(
            casoDeUso.ejecutar({
                contexto: contextoCapataz,
                loteId: 'lot-001',
                versionEsperada: 1,
                nombre: 'Intento Capataz',
            }),
        ).rejects.toThrow(ErrorAccesoDenegado);
    });

    it('debe rechazar si el Lote no existe en la empresa autorizada', async () => {
        await expect(
            casoDeUso.ejecutar({
                contexto: contextoAdmin,
                loteId: 'lot-inexistente',
                versionEsperada: 1,
                nombre: 'Nuevo Nombre',
            }),
        ).rejects.toThrow(ErrorLoteNoEncontrado);
    });

    it('debe rechazar con ErrorVersionConflicto si la versión esperada no coincide (If-Match)', async () => {
        await expect(
            casoDeUso.ejecutar({
                contexto: contextoAdmin,
                loteId: 'lot-001',
                versionEsperada: 99,
                nombre: 'Nombre Concurrente',
            }),
        ).rejects.toThrow(ErrorVersionConflicto);
    });

    it('debe rechazar nombre inválido (TER-BR-010)', async () => {
        await expect(
            casoDeUso.ejecutar({
                contexto: contextoAdmin,
                loteId: 'lot-001',
                versionEsperada: 1,
                nombre: '   ',
            }),
        ).rejects.toThrow(ErrorNombreLoteInvalido);
    });

    it('debe rechazar tipo de suelo inválido (TER-BR-020)', async () => {
        await expect(
            casoDeUso.ejecutar({
                contexto: contextoAdmin,
                loteId: 'lot-001',
                versionEsperada: 1,
                nombre: 'Nombre Válido',
                tipoSuelo: 'VOLCANICO',
            }),
        ).rejects.toThrow(ErrorTipoSueloInvalido);
    });

    it('debe rechazar sistema de riego inválido (TER-BR-021)', async () => {
        await expect(
            casoDeUso.ejecutar({
                contexto: contextoAdmin,
                loteId: 'lot-001',
                versionEsperada: 1,
                nombre: 'Nombre Válido',
                sistemaRiego: 'INUNDACION_ARTIFICIAL',
            }),
        ).rejects.toThrow(ErrorSistemaRiegoInvalido);
    });
});
