/* eslint-disable @typescript-eslint/unbound-method */
import { randomUUID } from 'crypto';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { ContextoSolicitud, ResultadoPaginado } from '../../../../comun/aplicacion';
import { TipoDocumento, EstadoEmpleado, TipoIndisponibilidad } from '../../dominio/enumeraciones';
import { Empleado } from '../../dominio/agregados/empleado';
import { RestriccionOperativa } from '../../dominio/agregados/restriccion-operativa';
import { Indisponibilidad } from '../../dominio/agregados/indisponibilidad';
import {
    RepositorioEmpleados,
    RepositorioRestriccionesOperativas,
    RepositorioIndisponibilidades,
} from '../../dominio/repositorios';
import {
    ConsultaEmpleados,
    ConsultaNovedades,
    VerificadorCupoEmpleados,
    ValidadorArchivoPrivado,
    CoordinadorAccesoEmpleado,
} from '../../aplicacion/puertos';
import {
    EmpleadoResumenLectura,
    EmpleadoDetalleLectura,
    RestriccionOperativaLectura,
    IndisponibilidadLectura,
} from '../../aplicacion/modelos-lectura';
import {
    RegistrarEmpleadoCasoDeUso,
    ModificarEmpleadoCasoDeUso,
    InactivarEmpleadoCasoDeUso,
    ReactivarEmpleadoCasoDeUso,
    HabilitarAccesoEmpleadoCasoDeUso,
    RevocarAccesoEmpleadoCasoDeUso,
    RegistrarRestriccionCasoDeUso,
    ModificarRestriccionCasoDeUso,
    AnularRestriccionCasoDeUso,
    RegistrarIndisponibilidadCasoDeUso,
    ModificarIndisponibilidadCasoDeUso,
    AnularIndisponibilidadCasoDeUso,
} from '../../aplicacion/comandos';
import {
    ConsultarEmpleadoCasoDeUso,
    ListarEmpleadosCasoDeUso,
    ConsultarNovedadesEmpleadoCasoDeUso,
} from '../../aplicacion/consultas';
import {
    ErrorDocumentoDuplicado,
    ErrorEmpleadoNoEncontrado,
    ErrorVersionConflicto,
    ErrorAccesoEmpleadoInvalido,
    ErrorLimiteEmpleadosAlcanzado,
    ErrorDatoPersonalInvalido,
    ErrorAccesoDenegado,
} from '../../dominio/errores';

class RepositorioEmpleadosEnMemoria implements RepositorioEmpleados {
    public empleados = new Map<string, Empleado>();

    guardar(empleado: Empleado): Promise<void> {
        this.empleados.set(`${empleado.empresaId.valor}:${empleado.id.valor}`, empleado);
        return Promise.resolve();
    }

    buscarPorId(empresaId: IdentificadorUuid, id: IdentificadorUuid): Promise<Empleado | null> {
        const key = `${empresaId.valor}:${id.valor}`;
        return Promise.resolve(this.empleados.get(key) ?? null);
    }

    buscarPorDocumento(empresaId: IdentificadorUuid, tipo: TipoDocumento, numero: string): Promise<Empleado | null> {
        for (const e of this.empleados.values()) {
            if (e.empresaId.valor === empresaId.valor && e.documento.tipo === tipo && e.documento.numero === numero) {
                return Promise.resolve(e);
            }
        }
        return Promise.resolve(null);
    }

    contarActivos(empresaId: IdentificadorUuid): Promise<number> {
        let count = 0;
        for (const e of this.empleados.values()) {
            if (e.empresaId.valor === empresaId.valor && e.estaActivo()) {
                count++;
            }
        }
        return Promise.resolve(count);
    }
}

class RepositorioRestriccionesEnMemoria implements RepositorioRestriccionesOperativas {
    public restricciones = new Map<string, RestriccionOperativa>();

    guardar(restriccion: RestriccionOperativa): Promise<void> {
        this.restricciones.set(`${restriccion.empresaId.valor}:${restriccion.id.valor}`, restriccion);
        return Promise.resolve();
    }

    buscarPorId(empresaId: IdentificadorUuid, id: IdentificadorUuid): Promise<RestriccionOperativa | null> {
        return Promise.resolve(this.restricciones.get(`${empresaId.valor}:${id.valor}`) ?? null);
    }
}

class RepositorioIndisponibilidadesEnMemoria implements RepositorioIndisponibilidades {
    public indisponibilidades = new Map<string, Indisponibilidad>();

    guardar(indisponibilidad: Indisponibilidad): Promise<void> {
        this.indisponibilidades.set(`${indisponibilidad.empresaId.valor}:${indisponibilidad.id.valor}`, indisponibilidad);
        return Promise.resolve();
    }

    buscarPorId(empresaId: IdentificadorUuid, id: IdentificadorUuid): Promise<Indisponibilidad | null> {
        return Promise.resolve(this.indisponibilidades.get(`${empresaId.valor}:${id.valor}`) ?? null);
    }
}

class ConsultaEmpleadosEnMemoria implements ConsultaEmpleados {
    constructor(private readonly repo: RepositorioEmpleadosEnMemoria) {}

    listar(empresaId: string): Promise<ResultadoPaginado<EmpleadoResumenLectura>> {
        const datos: EmpleadoResumenLectura[] = [];
        for (const e of this.repo.empleados.values()) {
            if (e.empresaId.valor === empresaId) {
                datos.push({
                    id: e.id.valor,
                    empresaId: e.empresaId.valor,
                    tipoDocumento: e.documento.tipo,
                    numeroDocumento: e.documento.numero,
                    nombre: e.nombre.valor,
                    apellido: e.apellido.valor,
                    telefonoContacto: e.telefonoContacto.valor,
                    estado: e.estado,
                    version: e.version,
                    creadoEn: e.creadoEn.valor,
                    actualizadoEn: e.actualizadoEn.valor,
                });
            }
        }
        return Promise.resolve(ResultadoPaginado.crear(datos, datos.length, { limite: 25, desplazamiento: 0 }));
    }

    buscarDetallePorId(empresaId: string, id: string): Promise<EmpleadoDetalleLectura | null> {
        const e = this.repo.empleados.get(`${empresaId}:${id}`);
        if (!e) return Promise.resolve(null);
        return Promise.resolve({
            id: e.id.valor,
            empresaId: e.empresaId.valor,
            tipoDocumento: e.documento.tipo,
            numeroDocumento: e.documento.numero,
            nombre: e.nombre.valor,
            apellido: e.apellido.valor,
            telefonoContacto: e.telefonoContacto.valor,
            estado: e.estado,
            version: e.version,
            creadoEn: e.creadoEn.valor,
            actualizadoEn: e.actualizadoEn.valor,
            periodosLaborales: e.periodosLaborales.map((p) => ({
                id: p.id.valor,
                inicio: p.inicio.valor,
                fin: p.fin?.valor,
                motivoFin: p.motivoFin?.valor,
            })),
            contactosEmergencia: e.contactosEmergencia.map((c) => ({
                id: c.id.valor,
                nombre: c.nombre,
                vinculo: c.vinculo,
                telefono: c.telefono,
            })),
            licencias: e.licencias.map((l) => ({
                id: l.id.valor,
                tipo: l.tipo,
                numero: l.numero ?? undefined,
                emitidaEn: l.emitidaEn?.valor,
                venceEn: l.venceEn?.valor,
                archivoId: l.archivoId?.valor,
            })),
        });
    }
}

class ConsultaNovedadesEnMemoria implements ConsultaNovedades {
    constructor(
        private readonly repoRestricciones: RepositorioRestriccionesEnMemoria,
        private readonly repoIndisponibilidades: RepositorioIndisponibilidadesEnMemoria,
    ) {}

    listarRestriccionesPorEmpleado(empresaId: string, empleadoId: string): Promise<RestriccionOperativaLectura[]> {
        const res: RestriccionOperativaLectura[] = [];
        for (const r of this.repoRestricciones.restricciones.values()) {
            if (r.empresaId.valor === empresaId && r.empleadoId.valor === empleadoId) {
                res.push({
                    id: r.id.valor,
                    empresaId: r.empresaId.valor,
                    empleadoId: r.empleadoId.valor,
                    tipo: r.tipo,
                    inicio: r.inicio.valor,
                    fin: r.fin?.valor,
                    mensajeOperativo: r.mensajeOperativo.valor,
                    anulada: Boolean(r.anuladaEn),
                    version: r.version,
                    creadoEn: r.creadoEn.valor,
                    actualizadoEn: r.actualizadoEn.valor,
                });
            }
        }
        return Promise.resolve(res);
    }

    buscarRestriccionPorId(empresaId: string, id: string): Promise<RestriccionOperativaLectura | null> {
        const r = this.repoRestricciones.restricciones.get(`${empresaId}:${id}`);
        if (!r) return Promise.resolve(null);
        return Promise.resolve({
            id: r.id.valor,
            empresaId: r.empresaId.valor,
            empleadoId: r.empleadoId.valor,
            tipo: r.tipo,
            inicio: r.inicio.valor,
            fin: r.fin?.valor,
            mensajeOperativo: r.mensajeOperativo.valor,
            anulada: Boolean(r.anuladaEn),
            version: r.version,
            creadoEn: r.creadoEn.valor,
            actualizadoEn: r.actualizadoEn.valor,
        });
    }

    listarIndisponibilidadesPorEmpleado(empresaId: string, empleadoId: string): Promise<IndisponibilidadLectura[]> {
        const res: IndisponibilidadLectura[] = [];
        for (const i of this.repoIndisponibilidades.indisponibilidades.values()) {
            if (i.empresaId.valor === empresaId && i.empleadoId.valor === empleadoId) {
                res.push({
                    id: i.id.valor,
                    empresaId: i.empresaId.valor,
                    empleadoId: i.empleadoId.valor,
                    tipo: i.tipo,
                    inicio: i.inicio.valor,
                    fin: i.fin.valor,
                    mensajeOperativo: i.mensajeOperativo.valor,
                    anulada: Boolean(i.anuladaEn),
                    version: i.version,
                    creadoEn: i.creadoEn.valor,
                    actualizadoEn: i.actualizadoEn.valor,
                });
            }
        }
        return Promise.resolve(res);
    }

    buscarIndisponibilidadPorId(empresaId: string, id: string): Promise<IndisponibilidadLectura | null> {
        const i = this.repoIndisponibilidades.indisponibilidades.get(`${empresaId}:${id}`);
        if (!i) return Promise.resolve(null);
        return Promise.resolve({
            id: i.id.valor,
            empresaId: i.empresaId.valor,
            empleadoId: i.empleadoId.valor,
            tipo: i.tipo,
            inicio: i.inicio.valor,
            fin: i.fin.valor,
            mensajeOperativo: i.mensajeOperativo.valor,
            anulada: Boolean(i.anuladaEn),
            version: i.version,
            creadoEn: i.creadoEn.valor,
            actualizadoEn: i.actualizadoEn.valor,
        });
    }
}

describe('T14 — Aceptación: Módulo Personal (PER-UC-001, PER-UC-002, PER-UC-003)', () => {
    const empresaId = '018f2d5c-9c76-7889-b88d-71b34fa365ba';
    const empresaB = '018f2d5c-9c76-7889-b88d-71b34fa365bb';
    const contexto: ContextoSolicitud = {
        solicitudId: 'solicitud-aceptacion-1',
        actorId: '018f2d5c-9c76-7889-b88d-71b34fa365ba',
        roles: ['ADMIN'],
        empresaId,
        permisos: ['PER-UC-001', 'PER-UC-002', 'PER-UC-003'],
    };

    let repoEmpleados: RepositorioEmpleadosEnMemoria;
    let repoRestricciones: RepositorioRestriccionesEnMemoria;
    let repoIndisponibilidades: RepositorioIndisponibilidadesEnMemoria;
    let consultaEmpleados: ConsultaEmpleadosEnMemoria;
    let consultaNovedades: ConsultaNovedadesEnMemoria;
    let verificadorCupo: jest.Mocked<VerificadorCupoEmpleados>;
    let validadorArchivo: jest.Mocked<ValidadorArchivoPrivado>;
    let coordinadorAcceso: jest.Mocked<CoordinadorAccesoEmpleado>;

    let registrarEmpleado: RegistrarEmpleadoCasoDeUso;
    let modificarEmpleado: ModificarEmpleadoCasoDeUso;
    let inactivarEmpleado: InactivarEmpleadoCasoDeUso;
    let reactivarEmpleado: ReactivarEmpleadoCasoDeUso;
    let consultarEmpleado: ConsultarEmpleadoCasoDeUso;
    let listarEmpleados: ListarEmpleadosCasoDeUso;
    let habilitarAcceso: HabilitarAccesoEmpleadoCasoDeUso;
    let revocarAcceso: RevocarAccesoEmpleadoCasoDeUso;
    let registrarRestriccion: RegistrarRestriccionCasoDeUso;
    let modificarRestriccion: ModificarRestriccionCasoDeUso;
    let anularRestriccion: AnularRestriccionCasoDeUso;
    let registrarIndisponibilidad: RegistrarIndisponibilidadCasoDeUso;
    let modificarIndisponibilidad: ModificarIndisponibilidadCasoDeUso;
    let anularIndisponibilidad: AnularIndisponibilidadCasoDeUso;
    let consultarNovedades: ConsultarNovedadesEmpleadoCasoDeUso;

    beforeEach(() => {
        repoEmpleados = new RepositorioEmpleadosEnMemoria();
        repoRestricciones = new RepositorioRestriccionesEnMemoria();
        repoIndisponibilidades = new RepositorioIndisponibilidadesEnMemoria();
        consultaEmpleados = new ConsultaEmpleadosEnMemoria(repoEmpleados);
        consultaNovedades = new ConsultaNovedadesEnMemoria(repoRestricciones, repoIndisponibilidades);

        verificadorCupo = { verificarCupoDisponible: jest.fn().mockResolvedValue(true) };
        validadorArchivo = { validarArchivoPerteneceAEmpresa: jest.fn().mockResolvedValue(true) };
        coordinadorAcceso = {
            habilitarAcceso: jest.fn().mockResolvedValue({ cuentaId: 'cuenta-acc-1' }),
            suspenderYRevocarAcceso: jest.fn().mockResolvedValue(undefined),
            revocarAcceso: jest.fn().mockResolvedValue(undefined),
        };

        const mockUnidadTransaccional = {
            ejecutar: jest.fn().mockImplementation(<T>(fn: () => Promise<T>): Promise<T> => fn()),
            ejecutarEnTransaccion: jest.fn().mockImplementation(<T>(fn: () => Promise<T>): Promise<T> => fn()),
        };

        const mockGeneradorId = { generar: () => randomUUID() };
        const mockReloj = { ahora: () => new Date() };

        registrarEmpleado = new RegistrarEmpleadoCasoDeUso(repoEmpleados, verificadorCupo, mockGeneradorId, mockReloj);
        modificarEmpleado = new ModificarEmpleadoCasoDeUso(repoEmpleados);
        inactivarEmpleado = new InactivarEmpleadoCasoDeUso(repoEmpleados, coordinadorAcceso, mockUnidadTransaccional);
        reactivarEmpleado = new ReactivarEmpleadoCasoDeUso(repoEmpleados, verificadorCupo);
        consultarEmpleado = new ConsultarEmpleadoCasoDeUso(consultaEmpleados);
        listarEmpleados = new ListarEmpleadosCasoDeUso(consultaEmpleados);
        habilitarAcceso = new HabilitarAccesoEmpleadoCasoDeUso(repoEmpleados, coordinadorAcceso);
        revocarAcceso = new RevocarAccesoEmpleadoCasoDeUso(repoEmpleados, coordinadorAcceso);

        registrarRestriccion = new RegistrarRestriccionCasoDeUso(repoEmpleados, repoRestricciones, mockGeneradorId);
        modificarRestriccion = new ModificarRestriccionCasoDeUso(repoRestricciones);
        anularRestriccion = new AnularRestriccionCasoDeUso(repoRestricciones);
        registrarIndisponibilidad = new RegistrarIndisponibilidadCasoDeUso(
            repoEmpleados,
            repoIndisponibilidades,
            validadorArchivo,
            mockGeneradorId,
        );
        modificarIndisponibilidad = new ModificarIndisponibilidadCasoDeUso(repoIndisponibilidades, validadorArchivo);
        anularIndisponibilidad = new AnularIndisponibilidadCasoDeUso(repoIndisponibilidades);
        consultarNovedades = new ConsultarNovedadesEmpleadoCasoDeUso(repoEmpleados, consultaNovedades);
    });

    describe('@PER-UC-001: Ciclo de Vida Laboral y Administración de Empleados', () => {
        it('debe registrar un empleado, consultar su detalle y listarlo', async () => {
            const reg = await registrarEmpleado.ejecutar(
                {
                    tipoDocumento: TipoDocumento.DNI,
                    numeroDocumento: '30123456',
                    nombre: 'Pedro',
                    apellido: 'Gómez',
                    telefonoContacto: '+54 376 4111222',
                    fechaInicioLaboral: '2026-01-10',
                    contactosEmergencia: [{ nombre: 'María Gómez', vinculo: 'Cónyuge', telefono: '+54 376 4333444' }],
                },
                contexto,
            );

            expect(reg.id).toBeDefined();
            expect(reg.version).toBe(1);

            const detalle = await consultarEmpleado.ejecutar(reg.id, contexto);
            expect(detalle.nombre).toBe('Pedro');
            expect(detalle.apellido).toBe('Gómez');
            expect(detalle.estado).toBe(EstadoEmpleado.ACTIVO);
            expect(detalle.periodosLaborales).toHaveLength(1);
            expect(detalle.periodosLaborales[0].inicio).toBe('2026-01-10');
            expect(detalle.contactosEmergencia).toHaveLength(1);

            const listado = await listarEmpleados.ejecutar({}, contexto);
            expect(listado.datos).toHaveLength(1);
            expect(listado.datos[0].id).toBe(reg.id);
        });

        it('debe modificar datos con control de concurrencia optimista', async () => {
            const reg = await registrarEmpleado.ejecutar(
                {
                    tipoDocumento: TipoDocumento.DNI,
                    numeroDocumento: '30123456',
                    nombre: 'Pedro',
                    apellido: 'Gómez',
                    telefonoContacto: '+54 376 4111222',
                    fechaInicioLaboral: '2026-01-01',
                },
                contexto,
            );

            // Modificación exitosa con versión 1
            const mod1 = await modificarEmpleado.ejecutar(
                {
                    id: reg.id,
                    versionEsperada: 1,
                    telefonoContacto: '+54 376 4999888',
                },
                contexto,
            );
            expect(mod1.version).toBe(2);

            // Modificación rechazada por versión desactualizada
            await expect(
                modificarEmpleado.ejecutar(
                    {
                        id: reg.id,
                        versionEsperada: 1,
                        telefonoContacto: '+54 376 4000000',
                    },
                    contexto,
                ),
            ).rejects.toThrow(ErrorVersionConflicto);
        });

        it('debe inactivar y reactivar a un empleado coordinando su historial de períodos laborales', async () => {
            const reg = await registrarEmpleado.ejecutar(
                {
                    tipoDocumento: TipoDocumento.DNI,
                    numeroDocumento: '30123456',
                    nombre: 'Pedro',
                    apellido: 'Gómez',
                    telefonoContacto: '+54 376 4111222',
                    fechaInicioLaboral: '2026-01-10',
                },
                contexto,
            );

            // Inactivar (PER-BR-005, PER-BR-008)
            const inact = await inactivarEmpleado.ejecutar(
                {
                    id: reg.id,
                    versionEsperada: 1,
                    fechaFin: '2026-06-30',
                    motivoFin: 'Fin de contrato estacional',
                },
                contexto,
            );
            expect(inact.version).toBe(2);

            const detalleInactivo = await consultarEmpleado.ejecutar(reg.id, contexto);
            expect(detalleInactivo.estado).toBe(EstadoEmpleado.INACTIVO);
            expect(detalleInactivo.periodosLaborales[0].fin).toBe('2026-06-30');
            expect(coordinadorAcceso.suspenderYRevocarAcceso).toHaveBeenCalledWith(
                expect.objectContaining({
                    empresaId,
                    empleadoId: reg.id,
                }),
            );

            // Reactivar (PER-BR-004)
            const react = await reactivarEmpleado.ejecutar(
                {
                    id: reg.id,
                    versionEsperada: 2,
                    fechaInicio: '2026-08-01',
                },
                contexto,
            );
            expect(react.version).toBe(3);

            const detalleReactivado = await consultarEmpleado.ejecutar(reg.id, contexto);
            expect(detalleReactivado.estado).toBe(EstadoEmpleado.ACTIVO);
            expect(detalleReactivado.periodosLaborales).toHaveLength(2);
            expect(detalleReactivado.periodosLaborales[1].inicio).toBe('2026-08-01');
        });

        it('rechaza empleado duplicado en la misma empresa (PER-BR-002)', async () => {
            await registrarEmpleado.ejecutar(
                {
                    tipoDocumento: TipoDocumento.DNI,
                    numeroDocumento: '28999111',
                    nombre: 'Ana',
                    apellido: 'Ríos',
                    telefonoContacto: '+54 376 4111222',
                    fechaInicioLaboral: '2026-01-01',
                },
                contexto,
            );

            await expect(
                registrarEmpleado.ejecutar(
                    {
                        tipoDocumento: TipoDocumento.DNI,
                        numeroDocumento: '28999111',
                        nombre: 'Ana María',
                        apellido: 'Ríos',
                        telefonoContacto: '+54 376 4222333',
                        fechaInicioLaboral: '2026-01-01',
                    },
                    contexto,
                ),
            ).rejects.toThrow(ErrorDocumentoDuplicado);
        });

        it('rechaza registro si se supera el cupo de empleados activos (PER-BR-006)', async () => {
            verificadorCupo.verificarCupoDisponible.mockResolvedValue(false);

            await expect(
                registrarEmpleado.ejecutar(
                    {
                        tipoDocumento: TipoDocumento.DNI,
                        numeroDocumento: '35000111',
                        nombre: 'Carlos',
                        apellido: 'Vera',
                        telefonoContacto: '+54 376 4111222',
                        fechaInicioLaboral: '2026-01-01',
                    },
                    contexto,
                ),
            ).rejects.toThrow(ErrorLimiteEmpleadosAlcanzado);
        });

        it('garantiza aislamiento multiempresa estricto (PER-BR-001)', async () => {
            const regA = await registrarEmpleado.ejecutar(
                {
                    tipoDocumento: TipoDocumento.DNI,
                    numeroDocumento: '30123456',
                    nombre: 'Pedro',
                    apellido: 'Gómez',
                    telefonoContacto: '+54 376 4111222',
                    fechaInicioLaboral: '2026-01-01',
                },
                contexto,
            );

            const contextoEmpresaB: ContextoSolicitud = {
                solicitudId: 'solicitud-aceptacion-2',
                actorId: 'usuario-b',
                roles: ['ADMIN'],
                empresaId: empresaB,
                permisos: ['PER-UC-001'],
            };

            await expect(consultarEmpleado.ejecutar(regA.id, contextoEmpresaB)).rejects.toThrow(ErrorEmpleadoNoEncontrado);
        });
    });

    describe('@PER-UC-002: Gestión de Acceso al Sistema', () => {
        it('debe habilitar acceso a un empleado ACTIVO y revocarlo explícitamente', async () => {
            const reg = await registrarEmpleado.ejecutar(
                {
                    tipoDocumento: TipoDocumento.DNI,
                    numeroDocumento: '30123456',
                    nombre: 'Pedro',
                    apellido: 'Gómez',
                    telefonoContacto: '+54 376 4111222',
                    fechaInicioLaboral: '2026-01-01',
                },
                contexto,
            );

            const resAcceso = await habilitarAcceso.ejecutar(
                {
                    id: reg.id,
                    rol: 'CAPATAZ',
                    correo: 'pedro@empresa.com',
                },
                contexto,
            );
            expect(resAcceso.cuentaId).toBe('cuenta-acc-1');

            await revocarAcceso.ejecutar(reg.id, contexto);
            expect(coordinadorAcceso.revocarAcceso).toHaveBeenCalledWith({
                empresaId,
                empleadoId: reg.id,
            });
        });

        it('rechaza habilitar acceso si el empleado está INACTIVO (PER-BR-007)', async () => {
            const reg = await registrarEmpleado.ejecutar(
                {
                    tipoDocumento: TipoDocumento.DNI,
                    numeroDocumento: '30123456',
                    nombre: 'Pedro',
                    apellido: 'Gómez',
                    telefonoContacto: '+54 376 4111222',
                    fechaInicioLaboral: '2026-01-01',
                },
                contexto,
            );

            await inactivarEmpleado.ejecutar(
                { id: reg.id, versionEsperada: 1, fechaFin: '2026-02-01', motivoFin: 'Licencia sin goce' },
                contexto,
            );

            await expect(
                habilitarAcceso.ejecutar({ id: reg.id, rol: 'EMPLEADO', correo: 'pedro@empresa.com' }, contexto),
            ).rejects.toThrow(ErrorAccesoEmpleadoInvalido);
        });
    });

    describe('@PER-UC-003: Administración de Novedades Laborales', () => {
        let empleadoId: string;

        beforeEach(async () => {
            const reg = await registrarEmpleado.ejecutar(
                {
                    tipoDocumento: TipoDocumento.DNI,
                    numeroDocumento: '30123456',
                    nombre: 'Pedro',
                    apellido: 'Gómez',
                    telefonoContacto: '+54 376 4111222',
                    fechaInicioLaboral: '2026-01-01',
                },
                contexto,
            );
            empleadoId = reg.id;
        });

        it('debe registrar restricción operativa, modificarla y anularla con motivo auditado (PER-BR-028)', async () => {
            const regR = await registrarRestriccion.ejecutar(
                {
                    empleadoId,
                    tipo: 'Médica',
                    inicio: '2026-03-01',
                    fin: '2026-03-31',
                    mensajeOperativo: 'No levantar más de 10kg',
                },
                contexto,
            );
            expect(regR.id).toBeDefined();
            expect(regR.version).toBe(1);

            const modR = await modificarRestriccion.ejecutar(
                {
                    id: regR.id,
                    versionEsperada: 1,
                    mensajeOperativo: 'No levantar más de 5kg',
                },
                contexto,
            );
            expect(modR.version).toBe(2);

            const anulaR = await anularRestriccion.ejecutar(
                {
                    id: regR.id,
                    versionEsperada: 2,
                    motivo: 'Alta médica anticipada',
                },
                contexto,
            );
            expect(anulaR.version).toBe(3);

            const novedades = await consultarNovedades.ejecutar(empleadoId, contexto);
            expect(novedades.restricciones).toHaveLength(1);
            expect(novedades.restricciones[0].anulada).toBe(true);
        });

        it('debe registrar indisponibilidad validando adjunto ARC, modificarla y anularla con auditoría (PER-BR-028)', async () => {
            const archivoUuid = randomUUID();
            validadorArchivo.validarArchivoPerteneceAEmpresa.mockResolvedValue(true);

            const regI = await registrarIndisponibilidad.ejecutar(
                {
                    empleadoId,
                    tipo: TipoIndisponibilidad.VACACIONES,
                    inicio: '2026-07-01',
                    fin: '2026-07-15',
                    mensajeOperativo: 'Vacaciones de invierno',
                    archivoId: archivoUuid,
                },
                contexto,
            );
            expect(regI.version).toBe(1);

            const modI = await modificarIndisponibilidad.ejecutar(
                {
                    id: regI.id,
                    versionEsperada: 1,
                    mensajeOperativo: 'Vacaciones de invierno reprogramadas',
                },
                contexto,
            );
            expect(modI.version).toBe(2);

            const anulaI = await anularIndisponibilidad.ejecutar(
                {
                    id: regI.id,
                    versionEsperada: 2,
                    motivo: 'Postergadas por pedido del empleado',
                },
                contexto,
            );
            expect(anulaI.version).toBe(3);

            const novedades = await consultarNovedades.ejecutar(empleadoId, contexto);
            expect(novedades.indisponibilidades).toHaveLength(1);
            expect(novedades.indisponibilidades[0].anulada).toBe(true);
        });

        it('rechaza indisponibilidad si el archivo adjunto no pertenece a la empresa (D-05)', async () => {
            validadorArchivo.validarArchivoPerteneceAEmpresa.mockResolvedValue(false);

            await expect(
                registrarIndisponibilidad.ejecutar(
                    {
                        empleadoId,
                        tipo: TipoIndisponibilidad.LICENCIA_MEDICA,
                        inicio: '2026-04-01',
                        fin: '2026-04-05',
                        mensajeOperativo: 'Gripe',
                        archivoId: randomUUID(),
                    },
                    contexto,
                ),
            ).rejects.toThrow(ErrorDatoPersonalInvalido);
        });
    });

    describe('Seguridad y Matriz de Permisos', () => {
        it('rechaza ejecución si no cuenta con permiso funcional', async () => {
            const contextoSinPermiso: ContextoSolicitud = {
                solicitudId: 'solicitud-aceptacion-3',
                actorId: 'usuario-sin-permiso',
                roles: [],
                empresaId,
                permisos: [],
            };

            await expect(
                registrarEmpleado.ejecutar(
                    {
                        tipoDocumento: TipoDocumento.DNI,
                        numeroDocumento: '30123456',
                        nombre: 'Pedro',
                        apellido: 'Gómez',
                        telefonoContacto: '+54 376 4111222',
                        fechaInicioLaboral: '2026-01-01',
                    },
                    contextoSinPermiso,
                ),
            ).rejects.toThrow(ErrorAccesoDenegado);
        });
    });
});
