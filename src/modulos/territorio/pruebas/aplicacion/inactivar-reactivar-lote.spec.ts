/* eslint-disable @typescript-eslint/unbound-method */
import { InactivarLoteCasoDeUso } from '../../aplicacion/comandos/inactivar-lote.caso-de-uso';
import { ReactivarLoteCasoDeUso } from '../../aplicacion/comandos/reactivar-lote.caso-de-uso';
import type { RepositorioLotes } from '../../dominio/repositorios/repositorio-lotes';
import type { RepositorioChacras } from '../../dominio/repositorios/repositorio-chacras';
import type { ServicioEspacial } from '../../aplicacion/puertos/servicio-espacial.puerto';
import type {
    VerificadorProcesosCultivo,
    VerificadorProcesosLabores,
} from '../../aplicacion/puertos/verificador-procesos-lote.puerto';
import type { Reloj, ContextoSolicitud } from '../../../../comun/aplicacion';
import { Lote } from '../../dominio/agregados/lote';
import { Chacra } from '../../dominio/agregados/chacra';
import { VersionGeometrica } from '../../dominio/entidades/version-geometrica';
import {
    CodigoLote,
    NombreLote,
    NombreChacra,
    NombreCortoChacra,
    PoligonoGeoJson,
    SuperficieHectareas,
} from '../../dominio/objetos-valor';
import { EstadoLote } from '../../dominio/enumeraciones';
import {
    ErrorVersionConflicto,
    ErrorTransicionLoteInvalida,
    ErrorLoteConProcesosActivos,
    ErrorEstadoChacraLotesIncompatible,
    ErrorLotesSuperpuestos,
} from '../../dominio/errores';

describe('T07 - Inactivar y Reactivar Lote (TER-UC-011, TER-UC-012)', () => {
    let repoLotesMock: jest.Mocked<RepositorioLotes>;
    let repoChacrasMock: jest.Mocked<RepositorioChacras>;
    let servicioEspacialMock: jest.Mocked<ServicioEspacial>;
    let verificadorCultivoMock: jest.Mocked<VerificadorProcesosCultivo>;
    let verificadorLaboresMock: jest.Mocked<VerificadorProcesosLabores>;
    let relojMock: jest.Mocked<Reloj>;

    const ahora = new Date('2026-11-19T10:00:00Z');
    const contextoAdmin: ContextoSolicitud = {
        solicitudId: 'sol-001',
        actorId: 'usr-admin',
        empresaId: 'emp-001',
        roles: ['ADMINISTRADOR'],
        permisos: ['territorio:lotes:editar'],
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

    let chacraActiva: Chacra;
    let chacraInactiva: Chacra;
    let loteActivo: Lote;
    let loteInactivo: Lote;

    beforeEach(() => {
        chacraActiva = Chacra.registrar({
            id: 'cha-001',
            empresaId: 'emp-001',
            nombre: NombreChacra.crear('Chacra Activa'),
            nombreCorto: NombreCortoChacra.crear('activa'),
            responsableNombre: null,
            direccion: null,
            puntoGeograficoReferencia: null,
            creadoPor: 'usr-admin',
            creadoEn: ahora,
        });

        chacraInactiva = Chacra.registrar({
            id: 'cha-002',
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

        const versionVigente = VersionGeometrica.crear({
            id: 'ver-001',
            empresaId: 'emp-001',
            loteId: 'lot-001',
            geometria: PoligonoGeoJson.crear(poligonoValido),
            superficieHectareas: SuperficieHectareas.crear(10),
            vigenteDesde: ahora,
            motivo: 'Inicial',
            creadoEn: ahora,
            creadoPor: 'usr-admin',
        });

        loteActivo = Lote.crear({
            id: 'lot-001',
            empresaId: 'emp-001',
            chacraId: 'cha-001',
            codigo: CodigoLote.crear('L-01'),
            nombre: NombreLote.crear('Lote Activo'),
            delimitacionInicial: versionVigente,
            creadoPor: 'usr-admin',
            creadoEn: ahora,
        });

        loteInactivo = Lote.crear({
            id: 'lot-002',
            empresaId: 'emp-001',
            chacraId: 'cha-001',
            codigo: CodigoLote.crear('L-02'),
            nombre: NombreLote.crear('Lote Inactivo'),
            delimitacionInicial: versionVigente,
            creadoPor: 'usr-admin',
            creadoEn: ahora,
        });
        loteInactivo.inactivar('usr-admin', ahora);

        repoLotesMock = {
            guardar: jest.fn().mockResolvedValue(undefined),
            buscarPorId: jest.fn().mockImplementation((id: string, emp: string) => {
                if (emp !== 'emp-001') return Promise.resolve(null);
                if (id === 'lot-001') return Promise.resolve(loteActivo);
                if (id === 'lot-002') return Promise.resolve(loteInactivo);
                return Promise.resolve(null);
            }),
            existePorCodigoEnChacra: jest.fn().mockResolvedValue(false),
        };

        repoChacrasMock = {
            guardar: jest.fn().mockResolvedValue(undefined),
            obtenerPorId: jest.fn().mockImplementation((id: string, emp: string) => {
                if (emp !== 'emp-001') return Promise.resolve(null);
                if (id === 'cha-001') return Promise.resolve(chacraActiva);
                if (id === 'cha-002') return Promise.resolve(chacraInactiva);
                return Promise.resolve(null);
            }),
            existePorNombreCorto: jest.fn().mockResolvedValue(false),
        };

        servicioEspacialMock = {
            validarNoSuperposicionYCalcularSuperficie: jest.fn().mockResolvedValue({ superficieHectareas: 10 }),
        };

        verificadorCultivoMock = {
            tieneImplantacionesActivas: jest.fn().mockResolvedValue(false),
        };

        verificadorLaboresMock = {
            tieneOperacionesPendientes: jest.fn().mockResolvedValue(false),
        };

        relojMock = {
            ahora: jest.fn().mockReturnValue(new Date('2026-11-19T11:00:00Z')),
        };
    });

    describe('InactivarLoteCasoDeUso (TER-UC-011)', () => {
        let casoDeUso: InactivarLoteCasoDeUso;

        beforeEach(() => {
            casoDeUso = new InactivarLoteCasoDeUso(repoLotesMock, verificadorCultivoMock, verificadorLaboresMock, relojMock);
        });

        it('debe inactivar un lote activo sin procesos pendientes', async () => {
            const resultado = await casoDeUso.ejecutar({
                contexto: contextoAdmin,
                loteId: 'lot-001',
                versionEsperada: 1,
            });

            expect(resultado.id).toBe('lot-001');
            expect(resultado.estado).toBe(EstadoLote.INACTIVO);
            expect(resultado.version).toBe(2);
            expect(repoLotesMock.guardar).toHaveBeenCalledTimes(1);
        });

        it('debe rechazar si tiene implantaciones activas en CUL (TER-BR-019)', async () => {
            verificadorCultivoMock.tieneImplantacionesActivas.mockResolvedValueOnce(true);

            await expect(
                casoDeUso.ejecutar({
                    contexto: contextoAdmin,
                    loteId: 'lot-001',
                    versionEsperada: 1,
                }),
            ).rejects.toThrow(ErrorLoteConProcesosActivos);
        });

        it('debe rechazar si tiene labores u operaciones pendientes en LAB (TER-BR-019)', async () => {
            verificadorLaboresMock.tieneOperacionesPendientes.mockResolvedValueOnce(true);

            await expect(
                casoDeUso.ejecutar({
                    contexto: contextoAdmin,
                    loteId: 'lot-001',
                    versionEsperada: 1,
                }),
            ).rejects.toThrow(ErrorLoteConProcesosActivos);
        });

        it('debe fallar de forma cerrada si el verificador de procesos falla técnicamente', async () => {
            verificadorCultivoMock.tieneImplantacionesActivas.mockRejectedValueOnce(
                new Error('Error de conexión con servicio CUL'),
            );

            await expect(
                casoDeUso.ejecutar({
                    contexto: contextoAdmin,
                    loteId: 'lot-001',
                    versionEsperada: 1,
                }),
            ).rejects.toThrow('Error de conexión con servicio CUL');
            expect(repoLotesMock.guardar).not.toHaveBeenCalled();
        });

        it('debe rechazar si la versión no coincide (If-Match)', async () => {
            await expect(
                casoDeUso.ejecutar({
                    contexto: contextoAdmin,
                    loteId: 'lot-001',
                    versionEsperada: 99,
                }),
            ).rejects.toThrow(ErrorVersionConflicto);
        });

        it('debe rechazar si el lote ya está inactivo (TER-BR-017)', async () => {
            await expect(
                casoDeUso.ejecutar({
                    contexto: contextoAdmin,
                    loteId: 'lot-002',
                    versionEsperada: 2,
                }),
            ).rejects.toThrow(ErrorTransicionLoteInvalida);
        });
    });

    describe('ReactivarLoteCasoDeUso (TER-UC-012)', () => {
        let casoDeUso: ReactivarLoteCasoDeUso;

        beforeEach(() => {
            casoDeUso = new ReactivarLoteCasoDeUso(repoLotesMock, repoChacrasMock, servicioEspacialMock, relojMock);
        });

        it('debe reactivar un lote inactivo si la Chacra está activa y no hay superposición', async () => {
            const resultado = await casoDeUso.ejecutar({
                contexto: contextoAdmin,
                loteId: 'lot-002',
                versionEsperada: 2,
            });

            expect(resultado.id).toBe('lot-002');
            expect(resultado.estado).toBe(EstadoLote.ACTIVO);
            expect(resultado.version).toBe(3);
            expect(servicioEspacialMock.validarNoSuperposicionYCalcularSuperficie).toHaveBeenCalledWith(
                'emp-001',
                expect.any(Object),
                'lot-002',
            );
            expect(repoLotesMock.guardar).toHaveBeenCalledTimes(1);
        });

        it('debe rechazar si la Chacra está INACTIVA (TER-BR-023)', async () => {
            repoChacrasMock.obtenerPorId.mockResolvedValueOnce(chacraInactiva);

            await expect(
                casoDeUso.ejecutar({
                    contexto: contextoAdmin,
                    loteId: 'lot-002',
                    versionEsperada: 2,
                }),
            ).rejects.toThrow(ErrorEstadoChacraLotesIncompatible);
        });

        it('debe rechazar si al reactivar la geometría se superpone con otro lote activo (TER-BR-014)', async () => {
            servicioEspacialMock.validarNoSuperposicionYCalcularSuperficie.mockRejectedValueOnce(new ErrorLotesSuperpuestos());

            await expect(
                casoDeUso.ejecutar({
                    contexto: contextoAdmin,
                    loteId: 'lot-002',
                    versionEsperada: 2,
                }),
            ).rejects.toThrow(ErrorLotesSuperpuestos);
        });

        it('debe rechazar si el lote ya está ACTIVO (TER-BR-017)', async () => {
            await expect(
                casoDeUso.ejecutar({
                    contexto: contextoAdmin,
                    loteId: 'lot-001',
                    versionEsperada: 1,
                }),
            ).rejects.toThrow(ErrorTransicionLoteInvalida);
        });
    });
});
