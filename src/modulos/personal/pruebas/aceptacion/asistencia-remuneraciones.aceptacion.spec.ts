import { randomUUID } from 'crypto';
import { FechaCivil, IdentificadorUuid } from '../../../../comun/dominio';
import { ContextoSolicitud, GeneradorIdentificadores, Reloj } from '../../../../comun/aplicacion';
import {
    EstadoEmpleado,
    ModalidadRemuneracion,
    ResultadoAsistencia,
    TipoComponenteDevengo,
    TipoDocumento,
} from '../../dominio/enumeraciones';
import { DocumentoIdentidad, NombrePersona, ApellidoPersona, TelefonoContacto } from '../../dominio/objetos-valor';
import { Asistencia, ConfiguracionRemuneracion, TarifaRemuneracion, DevengoBruto, Empleado } from '../../dominio/agregados';
import { RepositorioAsistencias } from '../../dominio/repositorios/repositorio-asistencias';
import { RepositorioRemuneraciones } from '../../dominio/repositorios/repositorio-remuneraciones';
import { RepositorioDevengos } from '../../dominio/repositorios/repositorio-devengos';
import { RepositorioEmpleados } from '../../dominio/repositorios/repositorio-empleados';
import { ConsultaAsistenciasPuerto, FiltrosConsultaAsistencias } from '../../aplicacion/puertos/consulta-asistencias.puerto';
import { ConsultaNovedades } from '../../aplicacion/puertos/consulta-novedades.puerto';
import { HechoLaborDto, ServicioHechosLaboresPuerto } from '../../aplicacion/puertos/servicio-hechos-labores.puerto';
import { HechoCosechaDto, ServicioHechosCosechasPuerto } from '../../aplicacion/puertos/servicio-hechos-cosechas.puerto';
import { AsistenciaLectura, VersionAsistenciaLectura } from '../../aplicacion/modelos-lectura';
import { AsistenciaMapeador } from '../../aplicacion/mapeadores/asistencia.mapeador';
import {
    RegistrarAsistenciaCasoDeUso,
    ConfirmarAsistenciaCasoDeUso,
    CorregirAsistenciaCasoDeUso,
    ConfigurarModalidadBaseCasoDeUso,
    ConfigurarTarifaVariableCasoDeUso,
    CalcularDevengoBrutoCasoDeUso,
    RecalcularDevengoBrutoCasoDeUso,
} from '../../aplicacion/comandos';
import { ConsultarInformacionPropiaCasoDeUso, ResolverContextoPersonalCasoDeUso } from '../../aplicacion/consultas';
import { ErrorAsistenciaDuplicada, ErrorFechaAsistenciaFutura, ErrorMotivoCorreccionRequerido } from '../../dominio/errores';

class RepositorioAsistenciasEnMemoria implements RepositorioAsistencias {
    public asistencias = new Map<string, Asistencia>();

    guardar(asistencia: Asistencia): Promise<void> {
        this.asistencias.set(`${asistencia.empresaId.valor}:${asistencia.id.valor}`, asistencia);
        return Promise.resolve();
    }

    buscarPorId(empresaId: IdentificadorUuid, id: IdentificadorUuid): Promise<Asistencia | null> {
        return Promise.resolve(this.asistencias.get(`${empresaId.valor}:${id.valor}`) ?? null);
    }

    buscarPorEmpleadoYFecha(
        empresaId: IdentificadorUuid,
        empleadoId: IdentificadorUuid,
        fecha: FechaCivil,
    ): Promise<Asistencia | null> {
        for (const a of this.asistencias.values()) {
            if (a.empresaId.equals(empresaId) && a.empleadoId.equals(empleadoId) && a.fecha.equals(fecha)) {
                return Promise.resolve(a);
            }
        }
        return Promise.resolve(null);
    }
}

class ConsultaAsistenciasEnMemoria implements ConsultaAsistenciasPuerto {
    constructor(private readonly repo: RepositorioAsistenciasEnMemoria) {}

    listar(filtros: FiltrosConsultaAsistencias): Promise<AsistenciaLectura[]> {
        const resultado: AsistenciaLectura[] = [];
        for (const a of this.repo.asistencias.values()) {
            if (a.empresaId.valor === filtros.empresaId) {
                if (filtros.empleadoId && a.empleadoId.valor !== filtros.empleadoId) continue;
                resultado.push(AsistenciaMapeador.aLectura(a));
            }
        }
        return Promise.resolve(resultado);
    }

    obtenerPorId(empresaId: string, id: string): Promise<AsistenciaLectura | null> {
        const a = this.repo.asistencias.get(`${empresaId}:${id}`);
        return Promise.resolve(a ? AsistenciaMapeador.aLectura(a) : null);
    }

    obtenerPorEmpleadoYFecha(empresaId: string, empleadoId: string, fecha: string): Promise<AsistenciaLectura | null> {
        for (const a of this.repo.asistencias.values()) {
            if (a.empresaId.valor === empresaId && a.empleadoId.valor === empleadoId && a.fecha.valor === fecha) {
                return Promise.resolve(AsistenciaMapeador.aLectura(a));
            }
        }
        return Promise.resolve(null);
    }

    obtenerHistorial(empresaId: string, id: string): Promise<VersionAsistenciaLectura[]> {
        const a = this.repo.asistencias.get(`${empresaId}:${id}`);
        return Promise.resolve(a ? AsistenciaMapeador.aLectura(a).versiones : []);
    }
}

class RepositorioRemuneracionesEnMemoria implements RepositorioRemuneraciones {
    public configs = new Map<string, ConfiguracionRemuneracion>();
    public tarifas = new Map<string, TarifaRemuneracion>();

    guardarConfiguracion(configuracion: ConfiguracionRemuneracion): Promise<void> {
        this.configs.set(`${configuracion.empresaId.valor}:${configuracion.empleadoId.valor}`, configuracion);
        return Promise.resolve();
    }

    buscarConfiguracionPorEmpleado(
        empresaId: IdentificadorUuid,
        empleadoId: IdentificadorUuid,
    ): Promise<ConfiguracionRemuneracion | null> {
        return Promise.resolve(this.configs.get(`${empresaId.valor}:${empleadoId.valor}`) ?? null);
    }

    guardarTarifa(tarifa: TarifaRemuneracion): Promise<void> {
        this.tarifas.set(`${tarifa.empresaId.valor}:${tarifa.id.valor}`, tarifa);
        return Promise.resolve();
    }

    buscarTarifaPorId(empresaId: IdentificadorUuid, id: IdentificadorUuid): Promise<TarifaRemuneracion | null> {
        return Promise.resolve(this.tarifas.get(`${empresaId.valor}:${id.valor}`) ?? null);
    }

    listarTarifasActivas(empresaId: IdentificadorUuid): Promise<TarifaRemuneracion[]> {
        const activas: TarifaRemuneracion[] = [];
        for (const t of this.tarifas.values()) {
            if (t.empresaId.equals(empresaId) && t.activo) {
                activas.push(t);
            }
        }
        return Promise.resolve(activas);
    }
}

class RepositorioDevengosEnMemoria implements RepositorioDevengos {
    public devengos = new Map<string, DevengoBruto>();

    guardar(devengo: DevengoBruto): Promise<void> {
        this.devengos.set(`${devengo.empresaId.valor}:${devengo.id.valor}`, devengo);
        return Promise.resolve();
    }

    buscarPorId(empresaId: IdentificadorUuid, id: IdentificadorUuid): Promise<DevengoBruto | null> {
        return Promise.resolve(this.devengos.get(`${empresaId.valor}:${id.valor}`) ?? null);
    }

    buscarPorEmpleadoYPeriodo(
        empresaId: IdentificadorUuid,
        empleadoId: IdentificadorUuid,
        periodo: string,
    ): Promise<DevengoBruto | null> {
        for (const d of this.devengos.values()) {
            if (d.empresaId.equals(empresaId) && d.empleadoId.equals(empleadoId) && d.periodo === periodo) {
                return Promise.resolve(d);
            }
        }
        return Promise.resolve(null);
    }

    listarPorEmpleado(empresaId: IdentificadorUuid, empleadoId: IdentificadorUuid): Promise<DevengoBruto[]> {
        const list: DevengoBruto[] = [];
        for (const d of this.devengos.values()) {
            if (d.empresaId.equals(empresaId) && d.empleadoId.equals(empleadoId)) {
                list.push(d);
            }
        }
        return Promise.resolve(list);
    }
}

class RepositorioEmpleadosEnMemoria implements RepositorioEmpleados {
    public empleados = new Map<string, Empleado>();

    guardar(empleado: Empleado): Promise<void> {
        this.empleados.set(`${empleado.empresaId.valor}:${empleado.id.valor}`, empleado);
        return Promise.resolve();
    }

    buscarPorId(empresaId: IdentificadorUuid, id: IdentificadorUuid): Promise<Empleado | null> {
        return Promise.resolve(this.empleados.get(`${empresaId.valor}:${id.valor}`) ?? null);
    }

    buscarPorDocumento(empresaId: IdentificadorUuid, tipo: TipoDocumento, numero: string): Promise<Empleado | null> {
        for (const e of this.empleados.values()) {
            if (e.empresaId.equals(empresaId) && e.documento.tipo === tipo && e.documento.numero === numero) {
                return Promise.resolve(e);
            }
        }
        return Promise.resolve(null);
    }

    contarActivos(empresaId: IdentificadorUuid): Promise<number> {
        let count = 0;
        for (const e of this.empleados.values()) {
            if (e.empresaId.equals(empresaId) && e.estado === EstadoEmpleado.ACTIVO) count++;
        }
        return Promise.resolve(count);
    }
}

describe('T17 — Aceptación: Suite Integral de Asistencia, Remuneraciones y Contexto de Personal', () => {
    const empresaId = '018f2d5c-9c76-7889-b88d-71b34fa365ba';
    const empleadoId = '018f2d5c-9c76-7889-b88d-71b34fa365bb';
    const actorAdminId = 'usr-admin-1';

    const contextoAdmin: ContextoSolicitud = {
        solicitudId: 'sol-admin-1',
        actorId: actorAdminId,
        roles: ['ADMINISTRADOR'],
        permisos: ['PER-UC-008', 'PER-UC-009', 'PER-UC-010', 'PER-UC-011', 'PER-UC-012', 'PER-UC-013', 'PER-UC-014'],
        empresaId,
    };

    let repoAsistencias: RepositorioAsistenciasEnMemoria;
    let consultaAsistencias: ConsultaAsistenciasEnMemoria;
    let repoRemuneraciones: RepositorioRemuneracionesEnMemoria;
    let repoDevengos: RepositorioDevengosEnMemoria;
    let repoEmpleados: RepositorioEmpleadosEnMemoria;

    let servicioLabores: ServicioHechosLaboresPuerto;
    let servicioCosechas: ServicioHechosCosechasPuerto;
    let consultaNovedades: ConsultaNovedades;

    let generadorId: GeneradorIdentificadores;
    let reloj: Reloj;

    let registrarAsistenciaCasoDeUso: RegistrarAsistenciaCasoDeUso;
    let confirmarAsistenciaCasoDeUso: ConfirmarAsistenciaCasoDeUso;
    let corregirAsistenciaCasoDeUso: CorregirAsistenciaCasoDeUso;
    let configurarModalidadBaseCasoDeUso: ConfigurarModalidadBaseCasoDeUso;
    let configurarTarifaVariableCasoDeUso: ConfigurarTarifaVariableCasoDeUso;
    let calcularDevengoBrutoCasoDeUso: CalcularDevengoBrutoCasoDeUso;
    let recalcularDevengoBrutoCasoDeUso: RecalcularDevengoBrutoCasoDeUso;
    let consultarInformacionPropiaCasoDeUso: ConsultarInformacionPropiaCasoDeUso;
    let resolverContextoPersonalCasoDeUso: ResolverContextoPersonalCasoDeUso;

    let hechosLaboresSimulados: HechoLaborDto[] = [];
    let hechosCosechasSimuladas: HechoCosechaDto[] = [];

    beforeEach(async () => {
        repoAsistencias = new RepositorioAsistenciasEnMemoria();
        consultaAsistencias = new ConsultaAsistenciasEnMemoria(repoAsistencias);
        repoRemuneraciones = new RepositorioRemuneracionesEnMemoria();
        repoDevengos = new RepositorioDevengosEnMemoria();
        repoEmpleados = new RepositorioEmpleadosEnMemoria();

        hechosLaboresSimulados = [];
        hechosCosechasSimuladas = [];

        servicioLabores = {
            obtenerHechosLaboresPorEmpleadoYPeriodo: () => Promise.resolve(hechosLaboresSimulados),
        };

        servicioCosechas = {
            obtenerHechosCosechasPorEmpleadoYPeriodo: () => Promise.resolve(hechosCosechasSimuladas),
        };

        consultaNovedades = {
            listarRestriccionesPorEmpleado: () => Promise.resolve([]),
            buscarRestriccionPorId: () => Promise.resolve(null),
            listarIndisponibilidadesPorEmpleado: () => Promise.resolve([]),
            buscarIndisponibilidadPorId: () => Promise.resolve(null),
        };

        generadorId = {
            generar: () => randomUUID(),
        };

        reloj = {
            ahora: () => new Date('2025-05-20T12:00:00.000Z'),
        };

        // Registrar empleado activo base
        const empleado = Empleado.crearNuevo({
            id: new IdentificadorUuid(empleadoId),
            empresaId: new IdentificadorUuid(empresaId),
            documento: DocumentoIdentidad.crear(TipoDocumento.DNI, '30123456'),
            nombre: NombrePersona.crear('Mateo'),
            apellido: ApellidoPersona.crear('Benitez'),
            telefonoContacto: TelefonoContacto.crear('+5493764123456'),
            fechaInicioLaboral: new FechaCivil('2024-01-01'),
        });
        await repoEmpleados.guardar(empleado);

        registrarAsistenciaCasoDeUso = new RegistrarAsistenciaCasoDeUso(
            repoAsistencias,
            repoRemuneraciones,
            repoEmpleados,
            generadorId,
            reloj,
        );

        confirmarAsistenciaCasoDeUso = new ConfirmarAsistenciaCasoDeUso(repoAsistencias, repoRemuneraciones, reloj);

        corregirAsistenciaCasoDeUso = new CorregirAsistenciaCasoDeUso(repoAsistencias, repoRemuneraciones, reloj);

        configurarModalidadBaseCasoDeUso = new ConfigurarModalidadBaseCasoDeUso(repoRemuneraciones, repoEmpleados, generadorId);

        configurarTarifaVariableCasoDeUso = new ConfigurarTarifaVariableCasoDeUso(repoRemuneraciones, generadorId);

        calcularDevengoBrutoCasoDeUso = new CalcularDevengoBrutoCasoDeUso(
            repoDevengos,
            repoRemuneraciones,
            consultaAsistencias,
            servicioLabores,
            servicioCosechas,
            generadorId,
            reloj,
        );

        recalcularDevengoBrutoCasoDeUso = new RecalcularDevengoBrutoCasoDeUso(repoDevengos, calcularDevengoBrutoCasoDeUso);

        consultarInformacionPropiaCasoDeUso = new ConsultarInformacionPropiaCasoDeUso(
            repoEmpleados,
            consultaAsistencias,
            repoRemuneraciones,
            repoDevengos,
        );

        resolverContextoPersonalCasoDeUso = new ResolverContextoPersonalCasoDeUso(
            repoEmpleados,
            repoRemuneraciones,
            consultaNovedades,
        );
    });

    it('@PER-UC-011: debe configurar modalidad base POR_HORA con monto base obligatorio', async () => {
        const config = await configurarModalidadBaseCasoDeUso.ejecutar(
            {
                empleadoId,
                modalidad: ModalidadRemuneracion.POR_HORA,
                montoBase: { monto: '3500.50', moneda: 'ARS' },
            },
            contextoAdmin,
        );

        expect(config.empleadoId).toBe(empleadoId);
        expect(config.modalidad).toBe('POR_HORA');
        expect(config.montoBase?.monto).toBe('3500.50');
    });

    it('@PER-UC-008: debe registrar asistencia con intervalos y confirmar generando versión 1', async () => {
        // Configuramos POR_HORA primero
        await configurarModalidadBaseCasoDeUso.ejecutar(
            {
                empleadoId,
                modalidad: ModalidadRemuneracion.POR_HORA,
                montoBase: { monto: '3500.00', moneda: 'ARS' },
            },
            contextoAdmin,
        );

        const asistenciaRegistrada = await registrarAsistenciaCasoDeUso.ejecutar(
            {
                empleadoId,
                fecha: '2025-05-15',
                resultado: ResultadoAsistencia.PRESENTE,
                intervalos: [
                    { ingreso: '07:30', egreso: '11:30' },
                    { ingreso: '12:30', egreso: '16:30' },
                ],
                confirmar: false,
            },
            contextoAdmin,
        );

        expect(asistenciaRegistrada.estado).toBe('BORRADOR');
        expect(asistenciaRegistrada.horasTotales).toBe(8);

        const asistencia = await confirmarAsistenciaCasoDeUso.ejecutar({ asistenciaId: asistenciaRegistrada.id }, contextoAdmin);

        expect(asistencia.estado).toBe('CONFIRMADA');
        expect(asistencia.horasTotales).toBe(8);
        expect(asistencia.versiones).toHaveLength(1);
        expect(asistencia.versiones[0].numeroVersion).toBe(1);
    });

    it('@PER-UC-008: debe rechazar asistencia en fecha futura', async () => {
        await expect(
            registrarAsistenciaCasoDeUso.ejecutar(
                {
                    empleadoId,
                    fecha: '2025-05-25', // Reloj en 2025-05-20
                    resultado: ResultadoAsistencia.PRESENTE,
                },
                contextoAdmin,
            ),
        ).rejects.toThrow(ErrorFechaAsistenciaFutura);
    });

    it('@PER-UC-008: debe rechazar duplicado de asistencia diaria para el mismo empleado', async () => {
        await registrarAsistenciaCasoDeUso.ejecutar(
            {
                empleadoId,
                fecha: '2025-05-10',
                resultado: ResultadoAsistencia.PRESENTE,
            },
            contextoAdmin,
        );

        await expect(
            registrarAsistenciaCasoDeUso.ejecutar(
                {
                    empleadoId,
                    fecha: '2025-05-10',
                    resultado: ResultadoAsistencia.AUSENTE,
                },
                contextoAdmin,
            ),
        ).rejects.toThrow(ErrorAsistenciaDuplicada);
    });

    it('@PER-UC-009: debe corregir asistencia confirmada generando versión 2 inmutable con motivo', async () => {
        await configurarModalidadBaseCasoDeUso.ejecutar(
            {
                empleadoId,
                modalidad: ModalidadRemuneracion.POR_HORA,
                montoBase: { monto: '3500.00', moneda: 'ARS' },
            },
            contextoAdmin,
        );

        const reg = await registrarAsistenciaCasoDeUso.ejecutar(
            {
                empleadoId,
                fecha: '2025-05-12',
                resultado: ResultadoAsistencia.PRESENTE,
                intervalos: [{ ingreso: '08:00', egreso: '12:00' }],
                confirmar: true,
            },
            contextoAdmin,
        );

        const corregida = await corregirAsistenciaCasoDeUso.ejecutar(
            {
                asistenciaId: reg.id,
                nuevoResultado: ResultadoAsistencia.PRESENTE,
                nuevosIntervalos: [
                    { ingreso: '08:00', egreso: '12:00' },
                    { ingreso: '13:00', egreso: '17:00' },
                ],
                motivo: 'Se olvidó marcar el regreso de la tarde en la planilla',
            },
            contextoAdmin,
        );

        expect(corregida.horasTotales).toBe(8);
        expect(corregida.versiones).toHaveLength(2);
        expect(corregida.versiones[1].numeroVersion).toBe(2);
        expect(corregida.versiones[1].motivoCorreccion).toBe('Se olvidó marcar el regreso de la tarde en la planilla');
    });

    it('@PER-UC-009: debe rechazar corrección si falta motivo', async () => {
        const reg = await registrarAsistenciaCasoDeUso.ejecutar(
            {
                empleadoId,
                fecha: '2025-05-13',
                resultado: ResultadoAsistencia.PRESENTE,
                confirmar: true,
            },
            contextoAdmin,
        );

        await expect(
            corregirAsistenciaCasoDeUso.ejecutar(
                {
                    asistenciaId: reg.id,
                    nuevoResultado: ResultadoAsistencia.AUSENTE,
                    nuevosIntervalos: [],
                    motivo: '   ',
                },
                contextoAdmin,
            ),
        ).rejects.toThrow(ErrorMotivoCorreccionRequerido);
    });

    it('@PER-UC-013 & @PER-UC-014: debe calcular devengo mixto combinando jornal y cosecha de yerba con redondeo bancario HALF_UP', async () => {
        // 1. Configurar modalidad MIXTA (Jornal base 25000)
        await configurarModalidadBaseCasoDeUso.ejecutar(
            {
                empleadoId,
                modalidad: ModalidadRemuneracion.MIXTA,
                montoBase: { monto: '25000.00', moneda: 'ARS' },
            },
            contextoAdmin,
        );

        // 2. Registrar 2 asistencias presentes en el mes de mayo
        await registrarAsistenciaCasoDeUso.ejecutar(
            {
                empleadoId,
                fecha: '2025-05-02',
                resultado: ResultadoAsistencia.PRESENTE,
                confirmar: true,
            },
            contextoAdmin,
        );

        await registrarAsistenciaCasoDeUso.ejecutar(
            {
                empleadoId,
                fecha: '2025-05-03',
                resultado: ResultadoAsistencia.PRESENTE,
                confirmar: true,
            },
            contextoAdmin,
        );

        // 3. Configurar tarifa de cosecha
        await configurarTarifaVariableCasoDeUso.ejecutar(
            {
                concepto: 'Cosecha Yerba Mate Canchada',
                tipoComponente: TipoComponenteDevengo.POR_PRODUCCION,
                valorUnitario: { monto: '120.55', moneda: 'ARS' },
                unidadMedida: 'KG',
                vigenteDesde: '2025-01-01',
            },
            contextoAdmin,
        );

        // 4. Inyectar pesadas en los hechos de cosecha
        hechosCosechasSimuladas = [
            {
                idHecho: 'pesada-001',
                versionHecho: 1,
                variedad: 'Yerba Mate',
                kilosNetos: 412.35,
                fecha: '2025-05-02',
            },
        ];

        // 5. Calcular devengo
        const devengo = await calcularDevengoBrutoCasoDeUso.ejecutar({ empleadoId, periodo: '2025-05' }, contextoAdmin);

        // Componente Jornal: 2 días * 25000.00 = 50000.00
        // Componente Cosecha: 412.35 * 120.55 = 49708.7925 -> HALF_UP -> 49708.79
        // Total devengo: 50000.00 + 49708.79 = 99708.79
        expect(devengo.totalBruto.monto).toBe('99708.79');
        expect(devengo.totalBruto.moneda).toBe('ARS');
        expect(devengo.componentes).toHaveLength(2);

        // 6. Recalcular devengo
        const recalculado = await recalcularDevengoBrutoCasoDeUso.ejecutar({ devengoId: devengo.id }, contextoAdmin);
        expect(recalculado.totalBruto.monto).toBe('99708.79');
    });

    it('@PER-UC-010: debe permitir a un tarefero consultar su propia información laboral consolidada', async () => {
        // Configuramos remuneración previa para tener información completa
        await configurarModalidadBaseCasoDeUso.ejecutar(
            {
                empleadoId,
                modalidad: ModalidadRemuneracion.POR_HORA,
                montoBase: { monto: '2500.00', moneda: 'ARS' },
            },
            contextoAdmin,
        );

        const contextoTarefero: ContextoSolicitud = {
            solicitudId: 'sol-propia-1',
            actorId: 'usr-tarefero-1',
            empleadoId,
            roles: ['TAREFERO'],
            permisos: ['PER-UC-010'],
            empresaId,
        };

        const infoPropia = await consultarInformacionPropiaCasoDeUso.ejecutar(contextoTarefero);

        expect(infoPropia.empleado.id).toBe(empleadoId);
        expect(infoPropia.empleado.nombreCompleto).toBe('Mateo Benitez');
        expect(infoPropia.remuneracion?.modalidad).toBe('POR_HORA');
        expect(infoPropia.asistenciasRecientes).toBeDefined();
        expect(infoPropia.devengos).toBeDefined();
    });

    it('@PER-UC-012: debe resolver el contexto operativo de personal', async () => {
        const contextoOp = await resolverContextoPersonalCasoDeUso.ejecutar({ empleadoId }, contextoAdmin);

        expect(contextoOp.empleadoId).toBe(empleadoId);
        expect(contextoOp.nombreCompleto).toBe('Mateo Benitez');
        expect(contextoOp.documento).toBe('DNI 30123456');
        expect(contextoOp.estado).toBe('ACTIVO');
    });
});
