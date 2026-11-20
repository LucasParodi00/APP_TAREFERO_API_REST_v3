import { ConsultarLoteCasoDeUso } from '../../aplicacion/consultas/consultar-lote.caso-de-uso';
import { ConsultarVersionesGeometricasCasoDeUso } from '../../aplicacion/consultas/consultar-versiones-geometricas.caso-de-uso';
import type { ConsultaLotes } from '../../aplicacion/consultas/consulta-lotes.puerto';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { EstadoLote, CondicionGeometricaLote } from '../../dominio/enumeraciones';
import { ErrorLoteNoEncontrado, ErrorLoteFueraDeAlcance } from '../../dominio/errores';
import type { LoteDetalleLectura, VersionGeometricaLectura } from '../../aplicacion/modelos-lectura';

describe('T08 - Consultar Lote y Versiones Geométricas (TER-UC-007, TER-UC-013)', () => {
    let consultaLotesMock: jest.Mocked<ConsultaLotes>;
    let consultarLoteUC: ConsultarLoteCasoDeUso;
    let consultarVersionesUC: ConsultarVersionesGeometricasCasoDeUso;

    const contextoAdmin: ContextoSolicitud = {
        solicitudId: 'sol-001',
        actorId: 'usr-admin',
        empresaId: 'emp-001',
        roles: ['ADMINISTRADOR'],
        permisos: ['territorio:lotes:leer'],
    };

    const contextoCapatazAutorizado: ContextoSolicitud = {
        solicitudId: 'sol-002',
        actorId: 'usr-capataz',
        empresaId: 'emp-001',
        roles: ['CAPATAZ'],
        permisos: ['territorio:lotes:leer'],
        alcance: { chacras: ['cha-001'] },
    };

    const contextoCapatazNoAutorizado: ContextoSolicitud = {
        solicitudId: 'sol-003',
        actorId: 'usr-capataz-2',
        empresaId: 'emp-001',
        roles: ['CAPATAZ'],
        permisos: ['territorio:lotes:leer'],
        alcance: { chacras: ['cha-999'] },
    };

    const loteDetalle: LoteDetalleLectura = {
        id: 'lot-001',
        empresaId: 'emp-001',
        chacraId: 'cha-001',
        codigo: 'L-01',
        nombre: 'Lote Norte',
        estado: EstadoLote.ACTIVO,
        condicionGeometrica: CondicionGeometricaLote.DELIMITADO,
        superficieOficialHectareas: 15.5,
        tipoSuelo: null,
        sistemaRiego: null,
        notas: null,
        version: 1,
        versionGeometricaVigente: {
            id: 'ver-001',
            loteId: 'lot-001',
            geometria: {
                type: 'Polygon',
                coordinates: [
                    [
                        [-54.5, -26.5],
                        [-54.4, -26.5],
                        [-54.4, -26.4],
                        [-54.5, -26.4],
                        [-54.5, -26.5],
                    ],
                ],
            },
            superficieHectareas: 15.5,
            vigenteDesde: new Date(),
            vigenteHasta: null,
            motivo: 'Inicial',
            creadoEn: new Date(),
            creadoPor: 'usr-admin',
        },
        creadoEn: new Date(),
        actualizadoEn: new Date(),
        creadoPor: 'usr-admin',
        actualizadoPor: 'usr-admin',
    };

    const versiones: VersionGeometricaLectura[] = [
        {
            id: 'ver-001',
            loteId: 'lot-001',
            geometria: loteDetalle.versionGeometricaVigente!.geometria,
            superficieHectareas: 15.5,
            vigenteDesde: new Date(),
            vigenteHasta: null,
            motivo: 'Inicial',
            creadoEn: new Date(),
            creadoPor: 'usr-admin',
        },
    ];

    beforeEach(() => {
        consultaLotesMock = {
            obtenerPorId: jest.fn().mockImplementation((id: string, emp: string) => {
                if (id === 'lot-001' && emp === 'emp-001') return Promise.resolve(loteDetalle);
                return Promise.resolve(null);
            }),
            listar: jest.fn(),
            obtenerVersionesGeometricas: jest.fn().mockImplementation((loteId: string, emp: string) => {
                if (loteId === 'lot-001' && emp === 'emp-001') return Promise.resolve(versiones);
                return Promise.resolve([]);
            }),
            contarLotesActivosPorChacra: jest.fn().mockResolvedValue(0),
            resolverPublicoPorId: jest.fn().mockResolvedValue(null),
        };

        consultarLoteUC = new ConsultarLoteCasoDeUso(consultaLotesMock);
        consultarVersionesUC = new ConsultarVersionesGeometricasCasoDeUso(consultaLotesMock);
    });

    describe('ConsultarLoteCasoDeUso (TER-UC-007)', () => {
        it('debe permitir consultar a un Administrador', async () => {
            const resultado = await consultarLoteUC.ejecutar({
                contexto: contextoAdmin,
                loteId: 'lot-001',
            });
            expect(resultado.id).toBe('lot-001');
            expect(resultado.nombre).toBe('Lote Norte');
        });

        it('debe permitir consultar a un Capataz cuya Chacra asignada coincide (TER-BR-022)', async () => {
            const resultado = await consultarLoteUC.ejecutar({
                contexto: contextoCapatazAutorizado,
                loteId: 'lot-001',
            });
            expect(resultado.id).toBe('lot-001');
        });

        it('debe rechazar con ErrorLoteFueraDeAlcance si la Chacra no está en el alcance del Capataz (TER-BR-022)', async () => {
            await expect(
                consultarLoteUC.ejecutar({
                    contexto: contextoCapatazNoAutorizado,
                    loteId: 'lot-001',
                }),
            ).rejects.toThrow(ErrorLoteFueraDeAlcance);
        });

        it('debe rechazar si el Lote no existe', async () => {
            await expect(
                consultarLoteUC.ejecutar({
                    contexto: contextoAdmin,
                    loteId: 'lot-inexistente',
                }),
            ).rejects.toThrow(ErrorLoteNoEncontrado);
        });
    });

    describe('ConsultarVersionesGeometricasCasoDeUso (TER-UC-013)', () => {
        it('debe devolver el historial cronológico de versiones geométricas', async () => {
            const resultado = await consultarVersionesUC.ejecutar({
                contexto: contextoAdmin,
                loteId: 'lot-001',
            });
            expect(resultado).toHaveLength(1);
            expect(resultado[0].motivo).toBe('Inicial');
            expect(resultado[0].superficieHectareas).toBe(15.5);
        });

        it('debe rechazar si la Chacra del lote no está en el alcance del Capataz (TER-BR-022)', async () => {
            await expect(
                consultarVersionesUC.ejecutar({
                    contexto: contextoCapatazNoAutorizado,
                    loteId: 'lot-001',
                }),
            ).rejects.toThrow(ErrorLoteFueraDeAlcance);
        });

        it('debe rechazar si el lote no existe', async () => {
            await expect(
                consultarVersionesUC.ejecutar({
                    contexto: contextoAdmin,
                    loteId: 'lot-inexistente',
                }),
            ).rejects.toThrow(ErrorLoteNoEncontrado);
        });
    });
});
