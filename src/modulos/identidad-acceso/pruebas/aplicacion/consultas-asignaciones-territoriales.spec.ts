import { ConsultarAsignacionTerritorial } from '../../aplicacion/consultas/consultar-asignacion-territorial.caso-de-uso';
import { ListarAsignacionesTerritoriales } from '../../aplicacion/consultas/listar-asignaciones-territoriales.caso-de-uso';
import {
    ConsultaAsignacionesTerritoriales,
    AsignacionTerritorialLectura,
    ResultadoListadoAsignacionesTerritoriales,
} from '../../aplicacion/puertos/consulta-asignaciones-territoriales.puerto';
import { ContextoSolicitud } from '../../aplicacion/puertos/contexto-solicitud';
import { EstadoAsignacionTerritorial } from '../../dominio/asignaciones-territoriales/estado-asignacion-territorial.enum';
import { AccesoDenegado } from '../../aplicacion/errores/errores-aplicacion';
import {
    EmpresaFueraDeAlcance,
    AsignacionTerritorialNoEncontrada,
    AsignacionTerritorialFueraDeAlcance,
} from '../../dominio/errores/errores-identidad-acceso';

describe('T05 — Consultar y Listar Asignaciones Territoriales (ACC-UC-016, ACC-BR-029)', () => {
    const EMPRESA_ID = '01933b45-1234-7000-8000-000000000001';
    const OTRA_EMPRESA_ID = '01933b45-1234-7000-8000-000000000099';
    const CUENTA_CAPATAZ_ID = '01933b45-1234-7000-8000-000000000002';
    const OTRA_CUENTA_ID = '01933b45-1234-7000-8000-000000000003';
    const ASIGNACION_ACTIVA_ID = '01933b45-1234-7000-8000-000000000010';
    const ASIGNACION_INACTIVA_ID = '01933b45-1234-7000-8000-000000000011';
    const ASIGNACION_AJENA_ID = '01933b45-1234-7000-8000-000000000012';

    let consultaMock: jest.Mocked<ConsultaAsignacionesTerritoriales>;
    let consultarCasoDeUso: ConsultarAsignacionTerritorial;
    let listarCasoDeUso: ListarAsignacionesTerritoriales;

    const asignacionActiva: AsignacionTerritorialLectura = {
        id: ASIGNACION_ACTIVA_ID,
        empresaId: EMPRESA_ID,
        cuentaEmpresaId: CUENTA_CAPATAZ_ID,
        chacraId: 'chacra-01',
        estado: EstadoAsignacionTerritorial.ACTIVA,
        version: 1,
        creadoEn: new Date(),
        actualizadoEn: new Date(),
    };

    const asignacionInactiva: AsignacionTerritorialLectura = {
        id: ASIGNACION_INACTIVA_ID,
        empresaId: EMPRESA_ID,
        cuentaEmpresaId: CUENTA_CAPATAZ_ID,
        chacraId: 'chacra-02',
        estado: EstadoAsignacionTerritorial.INACTIVA,
        version: 2,
        creadoEn: new Date(),
        actualizadoEn: new Date(),
    };

    const asignacionAjena: AsignacionTerritorialLectura = {
        id: ASIGNACION_AJENA_ID,
        empresaId: EMPRESA_ID,
        cuentaEmpresaId: OTRA_CUENTA_ID,
        chacraId: 'chacra-03',
        estado: EstadoAsignacionTerritorial.ACTIVA,
        version: 1,
        creadoEn: new Date(),
        actualizadoEn: new Date(),
    };

    const contextoAdmin: ContextoSolicitud = {
        solicitudId: 'sol-01',
        actorId: 'admin-01',
        empresaId: EMPRESA_ID,
        roles: ['ADMINISTRADOR'],
        permisos: ['ACC-UC-016'],
    };

    const contextoCapataz: ContextoSolicitud = {
        solicitudId: 'sol-02',
        actorId: CUENTA_CAPATAZ_ID,
        cuentaEmpresaId: CUENTA_CAPATAZ_ID,
        empresaId: EMPRESA_ID,
        roles: ['CAPATAZ'],
        permisos: ['ACC-UC-016'],
    };

    beforeEach(() => {
        consultaMock = {
            consultarPorId: jest.fn().mockImplementation(async (empresaId, asignacionId) => {
                if (empresaId !== EMPRESA_ID) return null;
                if (asignacionId === ASIGNACION_ACTIVA_ID) return asignacionActiva;
                if (asignacionId === ASIGNACION_INACTIVA_ID) return asignacionInactiva;
                if (asignacionId === ASIGNACION_AJENA_ID) return asignacionAjena;
                return null;
            }),
            listar: jest.fn().mockResolvedValue({
                datos: [asignacionActiva, asignacionInactiva],
                paginacion: { limite: 20, desplazamiento: 0, total: 2 },
            }),
            resolverChacrasActivas: jest.fn().mockResolvedValue(['chacra-01']),
        };
        consultarCasoDeUso = new ConsultarAsignacionTerritorial(consultaMock);
        listarCasoDeUso = new ListarAsignacionesTerritoriales(consultaMock);
    });

    describe('ConsultarAsignacionTerritorial', () => {
        it('debe permitir a un Administrador consultar cualquier asignación de su Empresa', async () => {
            const resultado = await consultarCasoDeUso.ejecutar(
                { empresaId: EMPRESA_ID, asignacionId: ASIGNACION_INACTIVA_ID },
                contextoAdmin,
            );
            expect(resultado.id).toBe(ASIGNACION_INACTIVA_ID);
            expect(resultado.estado).toBe(EstadoAsignacionTerritorial.INACTIVA);
        });

        it('@ACC-UC-016 @AC-02: debe permitir a un Capataz consultar su propia asignación ACTIVA', async () => {
            const resultado = await consultarCasoDeUso.ejecutar(
                { empresaId: EMPRESA_ID, asignacionId: ASIGNACION_ACTIVA_ID },
                contextoCapataz,
            );
            expect(resultado.id).toBe(ASIGNACION_ACTIVA_ID);
        });

        it('@ACC-UC-016 @AC-03: debe denegar a un actor sin permiso ACC-UC-016', async () => {
            const contextoSinPermiso: ContextoSolicitud = { ...contextoAdmin, permisos: [] };
            await expect(
                consultarCasoDeUso.ejecutar({ empresaId: EMPRESA_ID, asignacionId: ASIGNACION_ACTIVA_ID }, contextoSinPermiso),
            ).rejects.toThrow(AccesoDenegado);
        });

        it('@ACC-UC-016 @AC-04: debe impedir a un Capataz consultar una asignación ajena', async () => {
            await expect(
                consultarCasoDeUso.ejecutar({ empresaId: EMPRESA_ID, asignacionId: ASIGNACION_AJENA_ID }, contextoCapataz),
            ).rejects.toThrow(AsignacionTerritorialFueraDeAlcance);
        });

        it('debe impedir a un Capataz consultar su propia asignación si está INACTIVA (ACC-BR-029)', async () => {
            await expect(
                consultarCasoDeUso.ejecutar({ empresaId: EMPRESA_ID, asignacionId: ASIGNACION_INACTIVA_ID }, contextoCapataz),
            ).rejects.toThrow(AsignacionTerritorialFueraDeAlcance);
        });

        it('@ACC-UC-016 @AC-05: debe impedir una consulta de otra Empresa (ACC-BR-002)', async () => {
            await expect(
                consultarCasoDeUso.ejecutar({ empresaId: OTRA_EMPRESA_ID, asignacionId: ASIGNACION_ACTIVA_ID }, contextoAdmin),
            ).rejects.toThrow(EmpresaFueraDeAlcance);
        });

        it('debe informar AsignacionTerritorialNoEncontrada cuando la asignación no existe', async () => {
            await expect(
                consultarCasoDeUso.ejecutar({ empresaId: EMPRESA_ID, asignacionId: 'no-existe' }, contextoAdmin),
            ).rejects.toThrow(AsignacionTerritorialNoEncontrada);
        });
    });

    describe('ListarAsignacionesTerritoriales', () => {
        it('@ACC-UC-016 @AC-01: Administrador consulta todas las asignaciones de su Empresa', async () => {
            const respuesta = await listarCasoDeUso.ejecutar(
                {
                    empresaId: EMPRESA_ID,
                    filtros: { limite: 20, desplazamiento: 0 },
                },
                contextoAdmin,
            );

            expect(consultaMock.listar).toHaveBeenCalledWith(EMPRESA_ID, {
                limite: 20,
                desplazamiento: 0,
            });
            expect(respuesta.datos.length).toBe(2);
        });

        it('@ACC-UC-016 @AC-02: Capataz lista forzando su propia cuenta y estado=ACTIVA (D-07)', async () => {
            await listarCasoDeUso.ejecutar(
                {
                    empresaId: EMPRESA_ID,
                    // Intento del cliente de pedir INACTIVA y otra cuenta
                    filtros: {
                        limite: 10,
                        desplazamiento: 0,
                        cuentaEmpresaId: OTRA_CUENTA_ID,
                        estado: EstadoAsignacionTerritorial.INACTIVA,
                    },
                },
                contextoCapataz,
            );

            // Debe sobrescribir ignorando los intentos de ampliación
            expect(consultaMock.listar).toHaveBeenCalledWith(EMPRESA_ID, {
                limite: 10,
                desplazamiento: 0,
                cuentaEmpresaId: CUENTA_CAPATAZ_ID,
                estado: EstadoAsignacionTerritorial.ACTIVA,
            });
        });

        it('debe denegar listado a un actor sin permiso ACC-UC-016', async () => {
            const contextoSinPermiso: ContextoSolicitud = { ...contextoAdmin, permisos: [] };
            await expect(
                listarCasoDeUso.ejecutar(
                    {
                        empresaId: EMPRESA_ID,
                        filtros: { limite: 20, desplazamiento: 0 },
                    },
                    contextoSinPermiso,
                ),
            ).rejects.toThrow(AccesoDenegado);
        });

        it('debe denegar listado si la empresa no coincide con el contexto (ACC-BR-002)', async () => {
            await expect(
                listarCasoDeUso.ejecutar(
                    {
                        empresaId: OTRA_EMPRESA_ID,
                        filtros: { limite: 20, desplazamiento: 0 },
                    },
                    contextoAdmin,
                ),
            ).rejects.toThrow(EmpresaFueraDeAlcance);
        });
    });
});
