import { ListarObservacionesCasoDeUso } from '../../aplicacion/consultas/listar-observaciones.caso-de-uso';
import { ConsultarObservacionCasoDeUso } from '../../aplicacion/consultas/consultar-observacion.caso-de-uso';
import { ConsultaObservacionesPuerto, FiltroListarObservaciones } from '../../aplicacion/puertos';
import { ErrorAccesoDenegado, ErrorObservacionNoEncontrada } from '../../dominio';
import { ContextoSolicitud } from '../../../../comun/aplicacion';

describe('Consultas de Observaciones (OBS-UC-010)', () => {
    let consultaPuerto: jest.Mocked<ConsultaObservacionesPuerto>;

    const ahora = new Date('2026-11-20T10:00:00Z');
    const empresaId = '019349c8-0000-7000-8000-000000000001';
    const cuentaCapatazId = '019349c8-0000-7000-8000-000000000020';

    const contextoCapataz: ContextoSolicitud = {
        solicitudId: 'sol-1',
        actorId: cuentaCapatazId,
        cuentaEmpresaId: cuentaCapatazId,
        empresaId,
        roles: ['CAPATAZ'],
        permisos: ['OBS-UC-010'],
    };

    const contextoSinPermiso: ContextoSolicitud = {
        solicitudId: 'sol-2',
        actorId: '019349c8-0000-7000-8000-000000000030',
        cuentaEmpresaId: '019349c8-0000-7000-8000-000000000030',
        empresaId,
        roles: ['EMPLEADO'],
        permisos: [],
    };

    beforeEach(() => {
        consultaPuerto = {
            listar: jest.fn(),
            consultarPorId: jest.fn(),
        };
    });

    describe('ListarObservacionesCasoDeUso', () => {
        it('debe listar observaciones con filtros aplicados para la empresa', async () => {
            consultaPuerto.listar.mockResolvedValue({
                elementos: [
                    {
                        id: '019349c8-0000-7000-8000-000000000100',
                        empresaId,
                        tipoObservacionId: '019349c8-0000-7000-8000-000000000101',
                        tipoObservacionNombre: 'Plaga',
                        nota: 'Oruga en brotes',
                        urgencia: 'ALTA',
                        estado: 'REGISTRADA',
                        momentoObservado: ahora,
                        chacraId: '019349c8-0000-7000-8000-000000000201',
                        loteId: null,
                        implantacionId: null,
                        cantidadEvidencias: 1,
                        creadoEn: ahora,
                        version: 1,
                    },
                ],
                total: 1,
                limite: 10,
                desplazamiento: 0,
            });

            const casoDeUso = new ListarObservacionesCasoDeUso(consultaPuerto);
            const filtro: FiltroListarObservaciones = { urgencia: 'ALTA', limite: 10 };

            const res = await casoDeUso.ejecutar(filtro, contextoCapataz);

            expect(res.total).toBe(1);
            expect(res.elementos[0].urgencia).toBe('ALTA');
            expect(consultaPuerto.listar).toHaveBeenCalledWith(empresaId, filtro);
        });

        it('debe rechazar listado si el actor no tiene permiso OBS-UC-010', async () => {
            const casoDeUso = new ListarObservacionesCasoDeUso(consultaPuerto);

            await expect(casoDeUso.ejecutar({}, contextoSinPermiso)).rejects.toThrow(ErrorAccesoDenegado);
        });
    });

    describe('ConsultarObservacionCasoDeUso', () => {
        it('debe devolver el detalle completo de la observación', async () => {
            consultaPuerto.consultarPorId.mockResolvedValue({
                id: '019349c8-0000-7000-8000-000000000100',
                empresaId,
                tipoObservacionId: '019349c8-0000-7000-8000-000000000101',
                tipoObservacionNombre: 'Plaga',
                nota: 'Oruga en brotes',
                urgencia: 'ALTA',
                estado: 'REGISTRADA',
                momentoObservado: ahora,
                registradoPorCuentaId: cuentaCapatazId,
                empleadoObservadorId: null,
                chacraId: null,
                loteId: null,
                implantacionId: null,
                puntoGeografico: { latitud: -27.35, longitud: -55.85 },
                descripcionUbicacion: null,
                periodoFenologicoId: null,
                version: 1,
                creadoEn: ahora,
                actualizadoEn: ahora,
                evidencias: [],
                historialVersiones: [],
            });

            const casoDeUso = new ConsultarObservacionCasoDeUso(consultaPuerto);
            const res = await casoDeUso.ejecutar({ id: '019349c8-0000-7000-8000-000000000100' }, contextoCapataz);

            expect(res.id).toBe('019349c8-0000-7000-8000-000000000100');
            expect(res.puntoGeografico?.latitud).toBe(-27.35);
        });

        it('debe lanzar ErrorObservacionNoEncontrada si no existe', async () => {
            consultaPuerto.consultarPorId.mockResolvedValue(null);

            const casoDeUso = new ConsultarObservacionCasoDeUso(consultaPuerto);

            await expect(casoDeUso.ejecutar({ id: '019349c8-0000-7000-8000-000000000999' }, contextoCapataz)).rejects.toThrow(
                ErrorObservacionNoEncontrada,
            );
        });
    });
});
