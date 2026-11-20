/* eslint-disable @typescript-eslint/unbound-method */
import { DelimitarLoteCasoDeUso } from '../../aplicacion/comandos/delimitar-lote.caso-de-uso';
import type { RepositorioLotes } from '../../dominio/repositorios/repositorio-lotes';
import type { ServicioEspacial } from '../../aplicacion/puertos/servicio-espacial.puerto';
import type { GeneradorIdentificadores, Reloj, ContextoSolicitud } from '../../../../comun/aplicacion';
import { Lote } from '../../dominio/agregados/lote';
import { CodigoLote, NombreLote } from '../../dominio/objetos-valor';
import { CondicionGeometricaLote } from '../../dominio/enumeraciones';
import {
    ErrorAccesoDenegado,
    ErrorLoteNoEncontrado,
    ErrorLotesSuperpuestos,
    ErrorGeometriaLoteInvalida,
    ErrorVersionGeometricaInvalida,
} from '../../dominio/errores';

describe('T05 - DelimitarLoteCasoDeUso (TER-UC-010)', () => {
    let casoDeUso: DelimitarLoteCasoDeUso;
    let repoLotesMock: jest.Mocked<RepositorioLotes>;
    let servicioEspacialMock: jest.Mocked<ServicioEspacial>;
    let generadorIdMock: jest.Mocked<GeneradorIdentificadores>;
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

    const poligonoValido = {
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

    let loteExistente: Lote;

    beforeEach(() => {
        loteExistente = Lote.crear({
            id: 'lot-001',
            empresaId: 'emp-001',
            chacraId: 'cha-001',
            codigo: CodigoLote.crear('L-01'),
            nombre: NombreLote.crear('Lote Inicial'),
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

        servicioEspacialMock = {
            validarNoSuperposicionYCalcularSuperficie: jest.fn().mockResolvedValue({ superficieHectareas: 22.75 }),
        };

        let idCounter = 1;
        generadorIdMock = {
            generar: jest.fn().mockImplementation(() => `ver-gen-${idCounter++}`),
        };

        relojMock = {
            ahora: jest.fn().mockReturnValue(ahora),
        };

        casoDeUso = new DelimitarLoteCasoDeUso(repoLotesMock, servicioEspacialMock, generadorIdMock, relojMock);
    });

    it('debe delimitar un lote por primera vez con motivo y cálculo de superficie', async () => {
        const resultado = await casoDeUso.ejecutar({
            contexto: contextoAdmin,
            loteId: 'lot-001',
            delimitacion: poligonoValido,
            motivo: 'Primera delimitación con dron',
        });

        expect(resultado.loteId).toBe('lot-001');
        expect(resultado.superficieHectareas).toBe(22.75);
        expect(resultado.motivo).toBe('Primera delimitación con dron');
        expect(resultado.condicionGeometrica).toBe(CondicionGeometricaLote.DELIMITADO);
        expect(resultado.versionLote).toBe(2);
        expect(servicioEspacialMock.validarNoSuperposicionYCalcularSuperficie).toHaveBeenCalledWith(
            'emp-001',
            expect.any(Object),
            'lot-001',
        );
        expect(repoLotesMock.guardar).toHaveBeenCalledTimes(1);
    });

    it('debe rechazar la delimitación si el usuario no tiene permisos (ej. Capataz)', async () => {
        await expect(
            casoDeUso.ejecutar({
                contexto: contextoCapataz,
                loteId: 'lot-001',
                delimitacion: poligonoValido,
                motivo: 'Intento capataz',
            }),
        ).rejects.toThrow(ErrorAccesoDenegado);
    });

    it('debe rechazar si el Lote no existe en la empresa autorizada', async () => {
        await expect(
            casoDeUso.ejecutar({
                contexto: contextoAdmin,
                loteId: 'lot-inexistente',
                delimitacion: poligonoValido,
                motivo: 'Prueba inexistente',
            }),
        ).rejects.toThrow(ErrorLoteNoEncontrado);
    });

    it('debe rechazar si el motivo está vacío', async () => {
        await expect(
            casoDeUso.ejecutar({
                contexto: contextoAdmin,
                loteId: 'lot-001',
                delimitacion: poligonoValido,
                motivo: '   ',
            }),
        ).rejects.toThrow(ErrorVersionGeometricaInvalida);
    });

    it('debe rechazar si la geometría es inválida (TER-BR-013)', async () => {
        await expect(
            casoDeUso.ejecutar({
                contexto: contextoAdmin,
                loteId: 'lot-001',
                delimitacion: { type: 'LineString', coordinates: [] },
                motivo: 'Geometría corrupta',
            }),
        ).rejects.toThrow(ErrorGeometriaLoteInvalida);
    });

    it('debe rechazar si la geometría se superpone con otro lote activo (TER-BR-014)', async () => {
        servicioEspacialMock.validarNoSuperposicionYCalcularSuperficie.mockRejectedValueOnce(new ErrorLotesSuperpuestos());

        await expect(
            casoDeUso.ejecutar({
                contexto: contextoAdmin,
                loteId: 'lot-001',
                delimitacion: poligonoValido,
                motivo: 'Superpuesto con vecino',
            }),
        ).rejects.toThrow(ErrorLotesSuperpuestos);
    });
});
