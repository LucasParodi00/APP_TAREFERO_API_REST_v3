/* eslint-disable @typescript-eslint/unbound-method */
import { RegistrarLoteCasoDeUso } from '../../aplicacion/comandos/registrar-lote.caso-de-uso';
import type { RepositorioLotes } from '../../dominio/repositorios/repositorio-lotes';
import type { RepositorioChacras } from '../../dominio/repositorios/repositorio-chacras';
import type { ServicioEspacial } from '../../aplicacion/puertos/servicio-espacial.puerto';
import type { GeneradorIdentificadores, Reloj, ContextoSolicitud } from '../../../../comun/aplicacion';
import { Chacra } from '../../dominio/agregados/chacra';
import { NombreChacra, NombreCortoChacra } from '../../dominio/objetos-valor';
import { EstadoLote, CondicionGeometricaLote } from '../../dominio/enumeraciones';
import {
    ErrorAccesoDenegado,
    ErrorChacraLoteInvalida,
    ErrorEstadoChacraLotesIncompatible,
    ErrorCodigoLoteDuplicado,
    ErrorLotesSuperpuestos,
} from '../../dominio/errores';

describe('T04 - RegistrarLoteCasoDeUso (TER-UC-006)', () => {
    let casoDeUso: RegistrarLoteCasoDeUso;
    let repoLotesMock: jest.Mocked<RepositorioLotes>;
    let repoChacrasMock: jest.Mocked<RepositorioChacras>;
    let servicioEspacialMock: jest.Mocked<ServicioEspacial>;
    let generadorIdMock: jest.Mocked<GeneradorIdentificadores>;
    let relojMock: jest.Mocked<Reloj>;

    const ahora = new Date('2026-11-19T10:00:00Z');
    const contextoAdmin: ContextoSolicitud = {
        solicitudId: 'sol-001',
        actorId: 'usr-admin',
        empresaId: 'emp-001',
        roles: ['ADMINISTRADOR'],
        permisos: ['territorio:lotes:crear'],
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

    beforeEach(() => {
        repoLotesMock = {
            guardar: jest.fn().mockResolvedValue(undefined),
            buscarPorId: jest.fn().mockResolvedValue(null),
            existePorCodigoEnChacra: jest.fn().mockResolvedValue(false),
        };

        const chacraActiva = Chacra.registrar({
            id: 'cha-001',
            empresaId: 'emp-001',
            nombre: NombreChacra.crear('Chacra Central'),
            nombreCorto: NombreCortoChacra.crear('central'),
            responsableNombre: null,
            direccion: null,
            puntoGeograficoReferencia: null,
            creadoPor: 'usr-admin',
            creadoEn: ahora,
        });

        repoChacrasMock = {
            guardar: jest.fn().mockResolvedValue(undefined),
            obtenerPorId: jest.fn().mockImplementation((id: string, emp: string) => {
                if (id === 'cha-001' && emp === 'emp-001') return Promise.resolve(chacraActiva);
                return Promise.resolve(null);
            }),
            existePorNombreCorto: jest.fn().mockResolvedValue(false),
        };

        servicioEspacialMock = {
            validarNoSuperposicionYCalcularSuperficie: jest.fn().mockResolvedValue({ superficieHectareas: 14.5 }),
        };

        let idCounter = 1;
        generadorIdMock = {
            generar: jest.fn().mockImplementation(() => `id-gen-${idCounter++}`),
        };

        relojMock = {
            ahora: jest.fn().mockReturnValue(ahora),
        };

        casoDeUso = new RegistrarLoteCasoDeUso(repoLotesMock, repoChacrasMock, servicioEspacialMock, generadorIdMock, relojMock);
    });

    it('debe registrar un lote sin delimitación inicial (SIN_DELIMITAR)', async () => {
        const resultado = await casoDeUso.ejecutar({
            contexto: contextoAdmin,
            chacraId: 'cha-001',
            codigo: 'L-01',
            nombre: 'Lote 1',
        });

        expect(resultado.id).toBe('id-gen-1');
        expect(resultado.codigo).toBe('L-01');
        expect(resultado.estado).toBe(EstadoLote.ACTIVO);
        expect(resultado.condicionGeometrica).toBe(CondicionGeometricaLote.SIN_DELIMITAR);
        expect(resultado.superficieOficialHectareas).toBeNull();
        expect(repoLotesMock.guardar).toHaveBeenCalledTimes(1);
    });

    it('debe registrar un lote con delimitación inicial válida (DELIMITADO)', async () => {
        const resultado = await casoDeUso.ejecutar({
            contexto: contextoAdmin,
            chacraId: 'cha-001',
            codigo: 'L-02',
            nombre: 'Lote 2',
            delimitacion: poligonoValido,
            motivoDelimitacion: 'Delimitación inicial agrimensura',
        });

        expect(resultado.id).toBe('id-gen-1');
        expect(resultado.condicionGeometrica).toBe(CondicionGeometricaLote.DELIMITADO);
        expect(resultado.superficieOficialHectareas).toBe(14.5);
        expect(servicioEspacialMock.validarNoSuperposicionYCalcularSuperficie).toHaveBeenCalledWith(
            'emp-001',
            expect.any(Object),
        );
        expect(repoLotesMock.guardar).toHaveBeenCalledTimes(1);
    });

    it('debe denegar el acceso a un usuario sin permisos suficientes (ej. Capataz)', async () => {
        await expect(
            casoDeUso.ejecutar({
                contexto: contextoCapataz,
                chacraId: 'cha-001',
                codigo: 'L-01',
                nombre: 'Lote 1',
            }),
        ).rejects.toThrow(ErrorAccesoDenegado);
    });

    it('debe rechazar si la Chacra no existe o pertenece a otra empresa (TER-BR-009)', async () => {
        await expect(
            casoDeUso.ejecutar({
                contexto: contextoAdmin,
                chacraId: 'cha-otra-empresa',
                codigo: 'L-01',
                nombre: 'Lote 1',
            }),
        ).rejects.toThrow(ErrorChacraLoteInvalida);
    });

    it('debe rechazar si la Chacra está INACTIVA (TER-BR-023)', async () => {
        const chacraInactiva = Chacra.registrar({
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

        repoChacrasMock.obtenerPorId.mockResolvedValueOnce(chacraInactiva);

        await expect(
            casoDeUso.ejecutar({
                contexto: contextoAdmin,
                chacraId: 'cha-inactiva',
                codigo: 'L-01',
                nombre: 'Lote 1',
            }),
        ).rejects.toThrow(ErrorEstadoChacraLotesIncompatible);
    });

    it('debe rechazar si el código ya existe en la misma Chacra (TER-BR-011)', async () => {
        repoLotesMock.existePorCodigoEnChacra.mockResolvedValueOnce(true);

        await expect(
            casoDeUso.ejecutar({
                contexto: contextoAdmin,
                chacraId: 'cha-001',
                codigo: 'L-01',
                nombre: 'Lote 1',
            }),
        ).rejects.toThrow(ErrorCodigoLoteDuplicado);
    });

    it('debe rechazar si la geometría se superpone con otro lote activo (TER-BR-014)', async () => {
        servicioEspacialMock.validarNoSuperposicionYCalcularSuperficie.mockRejectedValueOnce(new ErrorLotesSuperpuestos());

        await expect(
            casoDeUso.ejecutar({
                contexto: contextoAdmin,
                chacraId: 'cha-001',
                codigo: 'L-01',
                nombre: 'Lote 1',
                delimitacion: poligonoValido,
            }),
        ).rejects.toThrow(ErrorLotesSuperpuestos);
    });
});
