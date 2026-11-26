import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { Dinero, IdentificadorUuid } from '../../../../comun/dominio';
import { ModalidadRemuneracion } from '../../dominio/enumeraciones';
import { ConfiguracionRemuneracion } from '../../dominio/agregados';
import { RepositorioEmpleados } from '../../dominio/repositorios/repositorio-empleados';
import { RepositorioRemuneraciones } from '../../dominio/repositorios/repositorio-remuneraciones';
import { ConsultaNovedades } from '../../aplicacion/puertos/consulta-novedades.puerto';
import { ResolverContextoPersonalCasoDeUso } from '../../aplicacion/consultas/resolver-contexto-personal.caso-de-uso';
import { ErrorEmpleadoNoEncontrado } from '../../dominio/errores';

describe('T12 — Aplicación: ResolverContextoPersonalCasoDeUso (PER-UC-012)', () => {
    const empresaId = '018f2d5c-9c76-7889-b88d-71b34fa36501';
    const empleadoId = '018f2d5c-9c76-7889-b88d-71b34fa36502';

    const contexto: ContextoSolicitud = {
        solicitudId: 'sol-1',
        actorId: 'usr-1',
        roles: ['CAPATAZ'],
        permisos: ['PER-UC-012'],
        empresaId,
    };

    let repoEmpleados: jest.Mocked<RepositorioEmpleados>;
    let repoRemuneraciones: jest.Mocked<RepositorioRemuneraciones>;
    let consultaNovedades: jest.Mocked<ConsultaNovedades>;
    let casoDeUso: ResolverContextoPersonalCasoDeUso;

    beforeEach(() => {
        repoEmpleados = {
            guardar: jest.fn().mockResolvedValue(undefined),
            buscarPorId: jest.fn().mockResolvedValue({
                id: new IdentificadorUuid(empleadoId),
                empresaId: new IdentificadorUuid(empresaId),
                nombre: { valor: 'Carlos' },
                apellido: { valor: 'Gomez' },
                documento: { numero: '30405060', tipo: 'DNI' },
                estado: 'ACTIVO',
            } as any),
            buscarPorDocumento: jest.fn().mockResolvedValue(null),
            contarActivos: jest.fn().mockResolvedValue(1),
        };

        repoRemuneraciones = {
            guardarConfiguracion: jest.fn().mockResolvedValue(undefined),
            buscarConfiguracionPorEmpleado: jest.fn().mockResolvedValue(
                ConfiguracionRemuneracion.crear({
                    id: new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa36510'),
                    empresaId: new IdentificadorUuid(empresaId),
                    empleadoId: new IdentificadorUuid(empleadoId),
                    modalidad: ModalidadRemuneracion.POR_HORA,
                    montoBase: new Dinero('3500.00', 'ARS'),
                }),
            ),
            guardarTarifa: jest.fn().mockResolvedValue(undefined),
            buscarTarifaPorId: jest.fn().mockResolvedValue(null),
            listarTarifasActivas: jest.fn().mockResolvedValue([]),
        };

        consultaNovedades = {
            listarRestriccionesPorEmpleado: jest.fn().mockResolvedValue([
                {
                    id: 'rest-1',
                    empresaId,
                    empleadoId,
                    tipo: 'MEDICA',
                    inicio: '2025-05-01',
                    mensajeOperativo: 'No levantar más de 20kg',
                    anulada: false,
                    version: 1,
                    creadoEn: '2025-05-01T00:00:00Z',
                    actualizadoEn: '2025-05-01T00:00:00Z',
                },
            ]),
            buscarRestriccionPorId: jest.fn().mockResolvedValue(null),
            listarIndisponibilidadesPorEmpleado: jest.fn().mockResolvedValue([]),
            buscarIndisponibilidadPorId: jest.fn().mockResolvedValue(null),
        };

        casoDeUso = new ResolverContextoPersonalCasoDeUso(repoEmpleados, repoRemuneraciones, consultaNovedades);
    });

    it('@PER-UC-012: debe resolver el contexto personal operativo con perfil, restricciones y modalidad', async () => {
        const res = await casoDeUso.ejecutar({ empleadoId }, contexto);

        expect(res.empleadoId).toBe(empleadoId);
        expect(res.nombreCompleto).toBe('Carlos Gomez');
        expect(res.documento).toBe('DNI 30405060');
        expect(res.estado).toBe('ACTIVO');
        expect(res.modalidadRemuneracion).toBe('POR_HORA');
        expect(res.restriccionesActivas).toHaveLength(1);
        expect(res.restriccionesActivas[0].mensaje).toBe('No levantar más de 20kg');
    });

    it('debe lanzar ErrorEmpleadoNoEncontrado si el empleado no existe', async () => {
        repoEmpleados.buscarPorId.mockResolvedValue(null);

        await expect(casoDeUso.ejecutar({ empleadoId }, contexto)).rejects.toThrow(ErrorEmpleadoNoEncontrado);
    });
});
