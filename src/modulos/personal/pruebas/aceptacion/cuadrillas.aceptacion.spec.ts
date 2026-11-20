import { randomUUID } from 'crypto';
import { IdentificadorUuid, FechaCivil } from '../../../../comun/dominio';
import {
    ContextoSolicitud,
    CriteriosPaginacion,
    GeneradorIdentificadores,
    Reloj,
    ResultadoPaginado,
} from '../../../../comun/aplicacion';
import { TipoDocumento } from '../../dominio/enumeraciones';
import {
    DocumentoIdentidad,
    NombrePersona,
    ApellidoPersona,
    TelefonoContacto,
    CodigoCuadrilla,
} from '../../dominio/objetos-valor';
import { Cuadrilla } from '../../dominio/agregados/cuadrilla';
import { Empleado } from '../../dominio/agregados/empleado';
import { RepositorioCuadrillas } from '../../dominio/repositorios/repositorio-cuadrillas';
import { RepositorioEmpleados } from '../../dominio/repositorios/repositorio-empleados';
import { ConsultaCuadrillas, FiltrosListadoCuadrillas } from '../../aplicacion/puertos/consulta-cuadrillas.puerto';
import {
    CuadrillaResumenLectura,
    CuadrillaDetalleLectura,
    ComposicionCuadrillaLectura,
    ResponsabilidadCuadrillaLectura,
    IntegranteCuadrillaLectura,
} from '../../aplicacion/modelos-lectura/cuadrilla-lectura';
import {
    CrearCuadrillaCasoDeUso,
    ModificarCuadrillaCasoDeUso,
    InactivarCuadrillaCasoDeUso,
    ReactivarCuadrillaCasoDeUso,
    IncorporarIntegranteCuadrillaCasoDeUso,
    RetirarIntegranteCuadrillaCasoDeUso,
    DesignarLiderCuadrillaCasoDeUso,
    RetirarLiderCuadrillaCasoDeUso,
    ReasignarResponsableCuadrillaCasoDeUso,
} from '../../aplicacion/comandos';
import {
    ListarCuadrillasCasoDeUso,
    ConsultarCuadrillaCasoDeUso,
    ConsultarComposicionCuadrillaCasoDeUso,
} from '../../aplicacion/consultas';
import {
    ErrorAccesoDenegado,
    ErrorCapatazNoResponsable,
    ErrorMembresiaSuperpuesta,
    ErrorTransicionCuadrillaInvalida,
    ErrorVersionConflicto,
} from '../../dominio/errores';

class RepositorioCuadrillasEnMemoria implements RepositorioCuadrillas {
    public cuadrillas = new Map<string, Cuadrilla>();

    guardar(cuadrilla: Cuadrilla): Promise<void> {
        this.cuadrillas.set(`${cuadrilla.empresaId.valor}:${cuadrilla.id.valor}`, cuadrilla);
        return Promise.resolve();
    }

    buscarPorId(empresaId: IdentificadorUuid, id: IdentificadorUuid): Promise<Cuadrilla | null> {
        return Promise.resolve(this.cuadrillas.get(`${empresaId.valor}:${id.valor}`) ?? null);
    }

    buscarPorCodigo(empresaId: IdentificadorUuid, codigo: CodigoCuadrilla): Promise<Cuadrilla | null> {
        for (const c of this.cuadrillas.values()) {
            if (c.empresaId.valor === empresaId.valor && c.codigo.valor === codigo.valor) {
                return Promise.resolve(c);
            }
        }
        return Promise.resolve(null);
    }

    obtenerUltimoOrdinal(empresaId: IdentificadorUuid): Promise<number> {
        let maxOrdinal = 0;
        for (const c of this.cuadrillas.values()) {
            if (c.empresaId.valor === empresaId.valor) {
                const ord = c.codigo.aOrdinal();
                if (ord > maxOrdinal) maxOrdinal = ord;
            }
        }
        return Promise.resolve(maxOrdinal);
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
            if (e.empresaId.valor === empresaId.valor && e.documento.tipo === tipo && e.documento.numero === numero) {
                return Promise.resolve(e);
            }
        }
        return Promise.resolve(null);
    }

    contarActivos(empresaId: IdentificadorUuid): Promise<number> {
        let count = 0;
        for (const e of this.empleados.values()) {
            if (e.empresaId.valor === empresaId.valor && e.estaActivo()) count++;
        }
        return Promise.resolve(count);
    }
}

class ConsultaCuadrillasEnMemoria implements ConsultaCuadrillas {
    constructor(
        private readonly repoCuadrillas: RepositorioCuadrillasEnMemoria,
        private readonly repoEmpleados: RepositorioEmpleadosEnMemoria,
    ) {}

    listar(
        empresaId: string,
        criterios: CriteriosPaginacion,
        filtros?: FiltrosListadoCuadrillas,
    ): Promise<ResultadoPaginado<CuadrillaResumenLectura>> {
        let items: Cuadrilla[] = [];
        for (const c of this.repoCuadrillas.cuadrillas.values()) {
            if (c.empresaId.valor === empresaId) items.push(c);
        }

        if (filtros?.estado) {
            items = items.filter((c) => c.estado === filtros.estado);
        }

        if (filtros?.capatazId) {
            items = items.filter((c) => c.esResponsableVigente(new IdentificadorUuid(filtros.capatazId!)));
        }

        if (filtros?.terminoBusqueda) {
            const term = filtros.terminoBusqueda.toLowerCase();
            items = items.filter(
                (c) => c.nombre.valor.toLowerCase().includes(term) || c.codigo.valor.toLowerCase().includes(term),
            );
        }

        items.sort((a, b) => a.codigo.aOrdinal() - b.codigo.aOrdinal());

        const datos: CuadrillaResumenLectura[] = items.map((c) => ({
            id: c.id.valor,
            empresaId: c.empresaId.valor,
            codigo: c.codigo.valor,
            nombre: c.nombre.valor,
            estado: c.estado,
            creadorEmpleadoId: c.creadorEmpleadoId.valor,
            capatazResponsableId: c.responsableVigente()?.capatazEmpleadoId.valor ?? c.creadorEmpleadoId.valor,
            liderActualId: c.liderVigente()?.empleadoId.valor,
            cantidadIntegrantesActivos: c.integrantesVigentes().length,
            version: c.version,
            creadoEn: c.creadoEn.valor,
            actualizadoEn: c.actualizadoEn.valor,
        }));

        return Promise.resolve(ResultadoPaginado.crear(datos, datos.length, criterios));
    }

    buscarDetallePorId(empresaId: string, id: string): Promise<CuadrillaDetalleLectura | null> {
        const c = this.repoCuadrillas.cuadrillas.get(`${empresaId}:${id}`);
        if (!c) return Promise.resolve(null);

        const integrantes: IntegranteCuadrillaLectura[] = [];
        for (const m of c.membresias) {
            const emp = this.repoEmpleados.empleados.get(`${empresaId}:${m.empleadoId.valor}`);
            integrantes.push({
                id: m.id.valor,
                empleadoId: m.empleadoId.valor,
                nombre: emp?.nombre.valor ?? '',
                apellido: emp?.apellido.valor ?? '',
                documento: emp?.documento.numero ?? '',
                telefono: emp?.telefonoContacto?.valor,
                inicio: m.inicio.valor,
                fin: m.fin?.valor,
                esLider: c.liderVigente()?.empleadoId.valor === m.empleadoId.valor,
                activo: m.estaVigente(),
            });
        }

        return Promise.resolve({
            id: c.id.valor,
            empresaId: c.empresaId.valor,
            codigo: c.codigo.valor,
            nombre: c.nombre.valor,
            estado: c.estado,
            creadorEmpleadoId: c.creadorEmpleadoId.valor,
            capatazResponsableId: c.responsableVigente()?.capatazEmpleadoId.valor ?? c.creadorEmpleadoId.valor,
            liderActualId: c.liderVigente()?.empleadoId.valor,
            cantidadIntegrantesActivos: c.integrantesVigentes().length,
            version: c.version,
            creadoEn: c.creadoEn.valor,
            actualizadoEn: c.actualizadoEn.valor,
            integrantes,
            responsabilidades: [],
        });
    }

    obtenerComposicion(empresaId: string, id: string): Promise<ComposicionCuadrillaLectura | null> {
        const c = this.repoCuadrillas.cuadrillas.get(`${empresaId}:${id}`);
        if (!c) return Promise.resolve(null);

        const integrantes: IntegranteCuadrillaLectura[] = [];
        for (const m of c.integrantesVigentes()) {
            const emp = this.repoEmpleados.empleados.get(`${empresaId}:${m.empleadoId.valor}`);
            integrantes.push({
                id: m.id.valor,
                empleadoId: m.empleadoId.valor,
                nombre: emp?.nombre.valor ?? '',
                apellido: emp?.apellido.valor ?? '',
                documento: emp?.documento.numero ?? '',
                telefono: emp?.telefonoContacto?.valor,
                inicio: m.inicio.valor,
                esLider: c.liderVigente()?.empleadoId.valor === m.empleadoId.valor,
                activo: true,
            });
        }

        return Promise.resolve({
            cuadrillaId: c.id.valor,
            codigo: c.codigo.valor,
            nombre: c.nombre.valor,
            capatazResponsableId: c.responsableVigente()?.capatazEmpleadoId.valor ?? c.creadorEmpleadoId.valor,
            liderActualId: c.liderVigente()?.empleadoId.valor,
            integrantes,
        });
    }

    listarHistoriaResponsables(empresaId: string, cuadrillaId: string): Promise<ResponsabilidadCuadrillaLectura[]> {
        const c = this.repoCuadrillas.cuadrillas.get(`${empresaId}:${cuadrillaId}`);
        if (!c) return Promise.resolve([]);
        return Promise.resolve(
            c.responsabilidades.map((r) => ({
                id: r.id.valor,
                capatazEmpleadoId: r.capatazEmpleadoId.valor,
                inicio: r.inicio.valor,
                fin: r.fin?.valor,
                asignadaPorCuentaId: r.asignadaPorCuentaId.valor,
                esVigente: r.estaVigente(),
            })),
        );
    }
}

describe('Aceptación — Módulo Personal: Cuadrillas (PER-UC-004 a PER-UC-007, PER-BR-010 a PER-BR-014, PER-BR-019, PER-BR-021)', () => {
    const empresaId = '018f2d5c-9c76-7889-b88d-71b34fa365ba';
    const capataz1Id = '018f2d5c-9c76-7889-b88d-71b34fa365b1';
    const capataz2Id = '018f2d5c-9c76-7889-b88d-71b34fa365b2';
    const adminId = '018f2d5c-9c76-7889-b88d-71b34fa365a1';

    let repoCuadrillas: RepositorioCuadrillasEnMemoria;
    let repoEmpleados: RepositorioEmpleadosEnMemoria;
    let consultaCuadrillas: ConsultaCuadrillasEnMemoria;

    let generadorId: GeneradorIdentificadores;
    let reloj: Reloj;

    let crearCuadrilla: CrearCuadrillaCasoDeUso;
    let modificarCuadrilla: ModificarCuadrillaCasoDeUso;
    let inactivarCuadrilla: InactivarCuadrillaCasoDeUso;
    let reactivarCuadrilla: ReactivarCuadrillaCasoDeUso;
    let incorporarIntegrante: IncorporarIntegranteCuadrillaCasoDeUso;
    let retirarIntegrante: RetirarIntegranteCuadrillaCasoDeUso;
    let designarLider: DesignarLiderCuadrillaCasoDeUso;
    let retirarLider: RetirarLiderCuadrillaCasoDeUso;
    let reasignarResponsable: ReasignarResponsableCuadrillaCasoDeUso;
    let listarCuadrillas: ListarCuadrillasCasoDeUso;
    let consultarCuadrilla: ConsultarCuadrillaCasoDeUso;
    let consultarComposicion: ConsultarComposicionCuadrillaCasoDeUso;

    const contextoCapataz1: ContextoSolicitud = {
        solicitudId: 'sol-cap1',
        actorId: capataz1Id,
        empleadoId: capataz1Id,
        empresaId,
        roles: ['CAPATAZ'],
        permisos: ['PER-UC-004', 'PER-UC-005', 'PER-UC-007'],
    };

    const contextoCapataz2: ContextoSolicitud = {
        solicitudId: 'sol-cap2',
        actorId: capataz2Id,
        empleadoId: capataz2Id,
        empresaId,
        roles: ['CAPATAZ'],
        permisos: ['PER-UC-004', 'PER-UC-005', 'PER-UC-007'],
    };

    const contextoAdmin: ContextoSolicitud = {
        solicitudId: 'sol-adm',
        actorId: adminId,
        empresaId,
        roles: ['ADMIN'],
        permisos: ['PER-UC-004', 'PER-UC-005', 'PER-UC-006', 'PER-UC-007'],
    };

    let empleado1: Empleado;
    let empleado2: Empleado;

    beforeEach(async () => {
        repoCuadrillas = new RepositorioCuadrillasEnMemoria();
        repoEmpleados = new RepositorioEmpleadosEnMemoria();
        consultaCuadrillas = new ConsultaCuadrillasEnMemoria(repoCuadrillas, repoEmpleados);

        generadorId = { generar: () => randomUUID() };
        reloj = { ahora: () => new Date('2025-01-01T08:00:00Z') };

        // Crear empleados en la empresa
        empleado1 = Empleado.crearNuevo({
            id: new IdentificadorUuid(randomUUID()),
            empresaId: new IdentificadorUuid(empresaId),
            documento: DocumentoIdentidad.crear(TipoDocumento.DNI, '31000001'),
            nombre: NombrePersona.crear('Juan'),
            apellido: ApellidoPersona.crear('Tarefero'),
            telefonoContacto: TelefonoContacto.crear('+54 376 4111111'),
            fechaInicioLaboral: new FechaCivil('2025-01-01'),
        });
        await repoEmpleados.guardar(empleado1);

        empleado2 = Empleado.crearNuevo({
            id: new IdentificadorUuid(randomUUID()),
            empresaId: new IdentificadorUuid(empresaId),
            documento: DocumentoIdentidad.crear(TipoDocumento.DNI, '31000002'),
            nombre: NombrePersona.crear('Pedro'),
            apellido: ApellidoPersona.crear('Cosechero'),
            telefonoContacto: TelefonoContacto.crear('+54 376 4222222'),
            fechaInicioLaboral: new FechaCivil('2025-01-01'),
        });
        await repoEmpleados.guardar(empleado2);

        // Capataz 2 también registrado como empleado
        const capataz2Emp = Empleado.crearNuevo({
            id: new IdentificadorUuid(capataz2Id),
            empresaId: new IdentificadorUuid(empresaId),
            documento: DocumentoIdentidad.crear(TipoDocumento.DNI, '25000002'),
            nombre: NombrePersona.crear('Segundo'),
            apellido: ApellidoPersona.crear('Capataz'),
            telefonoContacto: TelefonoContacto.crear('+54 376 4999999'),
            fechaInicioLaboral: new FechaCivil('2025-01-01'),
        });
        await repoEmpleados.guardar(capataz2Emp);

        crearCuadrilla = new CrearCuadrillaCasoDeUso(repoCuadrillas, generadorId, reloj);
        modificarCuadrilla = new ModificarCuadrillaCasoDeUso(repoCuadrillas, reloj);
        inactivarCuadrilla = new InactivarCuadrillaCasoDeUso(repoCuadrillas, reloj);
        reactivarCuadrilla = new ReactivarCuadrillaCasoDeUso(repoCuadrillas, reloj);
        incorporarIntegrante = new IncorporarIntegranteCuadrillaCasoDeUso(repoCuadrillas, repoEmpleados);
        retirarIntegrante = new RetirarIntegranteCuadrillaCasoDeUso(repoCuadrillas);
        designarLider = new DesignarLiderCuadrillaCasoDeUso(repoCuadrillas);
        retirarLider = new RetirarLiderCuadrillaCasoDeUso(repoCuadrillas);
        reasignarResponsable = new ReasignarResponsableCuadrillaCasoDeUso(repoCuadrillas, repoEmpleados);
        listarCuadrillas = new ListarCuadrillasCasoDeUso(consultaCuadrillas);
        consultarCuadrilla = new ConsultarCuadrillaCasoDeUso(consultaCuadrillas);
        consultarComposicion = new ConsultarComposicionCuadrillaCasoDeUso(consultaCuadrillas);
    });

    it('Flujo completo @PER-UC-004: Alta correlativa con creador inmutable y capataz responsable inicial', async () => {
        // Primera cuadrilla asigna A01
        const c1 = await crearCuadrilla.ejecutar({ nombre: 'Cuadrilla Yerba Buena' }, contextoCapataz1);
        expect(c1.codigo).toBe('A01');
        expect(c1.creadorEmpleadoId).toBe(capataz1Id);
        expect(c1.capatazResponsableId).toBe(capataz1Id);
        expect(c1.estado).toBe('ACTIVA');

        // Segunda cuadrilla asigna A02
        const c2 = await crearCuadrilla.ejecutar({ nombre: 'Cuadrilla San Martín' }, contextoCapataz1);
        expect(c2.codigo).toBe('A02');
    });

    it('Flujo completo @PER-UC-005: Ciclo de vida, integrantes, liderazgo y aislamiento de Capataz (PER-BR-011)', async () => {
        const c = await crearCuadrilla.ejecutar({ nombre: 'Cuadrilla Los Pinos' }, contextoCapataz1);

        // Modificar nombre
        const mod = await modificarCuadrilla.ejecutar(
            { id: c.id, nombre: 'Cuadrilla Los Pinos Norte', versionEsperada: 1 },
            contextoCapataz1,
        );
        expect(mod.nombre).toBe('Cuadrilla Los Pinos Norte');
        expect(mod.version).toBe(2);

        // Control de concurrencia optimista
        await expect(
            modificarCuadrilla.ejecutar({ id: c.id, nombre: 'Otro', versionEsperada: 1 }, contextoCapataz1),
        ).rejects.toThrow(ErrorVersionConflicto);

        // Incorporar integrante
        const conInt1 = await incorporarIntegrante.ejecutar(
            { cuadrillaId: c.id, empleadoId: empleado1.id.valor, fechaInicio: '2025-01-02' },
            contextoCapataz1,
        );
        expect(conInt1.cantidadIntegrantesActivos).toBe(1);

        // Incorporar segundo integrante
        await incorporarIntegrante.ejecutar(
            { cuadrillaId: c.id, empleadoId: empleado2.id.valor, fechaInicio: '2025-01-02' },
            contextoCapataz1,
        );

        // No se permite duplicar integrante activo en la misma cuadrilla (PER-BR-014)
        await expect(
            incorporarIntegrante.ejecutar(
                { cuadrillaId: c.id, empleadoId: empleado1.id.valor, fechaInicio: '2025-01-03' },
                contextoCapataz1,
            ),
        ).rejects.toThrow(ErrorMembresiaSuperpuesta);

        // Designar líder
        const conLider = await designarLider.ejecutar(
            { cuadrillaId: c.id, empleadoId: empleado1.id.valor, fechaInicio: '2025-01-03' },
            contextoCapataz1,
        );
        expect(conLider.liderActualId).toBe(empleado1.id.valor);

        // Retirar al líder de la cuadrilla cierra automáticamente el liderazgo (PER-BR-014)
        const conRetiro = await retirarIntegrante.ejecutar(
            { cuadrillaId: c.id, empleadoId: empleado1.id.valor, fechaFin: '2025-01-04' },
            contextoCapataz1,
        );
        expect(conRetiro.cantidadIntegrantesActivos).toBe(1);
        expect(conRetiro.liderActualId).toBeUndefined();

        // Inactivar cuadrilla
        const inactivada = await inactivarCuadrilla.ejecutar({ id: c.id }, contextoCapataz1);
        expect(inactivada.estado).toBe('INACTIVA');

        // En estado INACTIVA no se permiten altas ni liderazgo
        await expect(
            designarLider.ejecutar(
                { cuadrillaId: c.id, empleadoId: empleado2.id.valor, fechaInicio: '2025-01-05' },
                contextoCapataz1,
            ),
        ).rejects.toThrow(ErrorTransicionCuadrillaInvalida);

        // Reactivar
        const reactivada = await reactivarCuadrilla.ejecutar({ id: c.id }, contextoCapataz1);
        expect(reactivada.estado).toBe('ACTIVA');

        // Designar líder y luego retirarlo voluntariamente con retirarLider
        await designarLider.ejecutar(
            { cuadrillaId: c.id, empleadoId: empleado2.id.valor, fechaInicio: '2025-01-05' },
            contextoCapataz1,
        );
        const detalleConLider = await consultarCuadrilla.ejecutar(c.id, contextoCapataz1);
        expect(detalleConLider.liderActualId).toBe(empleado2.id.valor);

        const sinLider = await retirarLider.ejecutar({ cuadrillaId: c.id, fechaFin: '2025-01-06' }, contextoCapataz1);
        expect(sinLider.liderActualId).toBeUndefined();

        // Otro Capataz es rechazado para operar esta cuadrilla (PER-BR-011)
        await expect(modificarCuadrilla.ejecutar({ id: c.id, nombre: 'Hack' }, contextoCapataz2)).rejects.toThrow(
            ErrorCapatazNoResponsable,
        );
    });

    it('Flujo completo @PER-UC-006: Reasignación de responsable capataz con creador inmutable', async () => {
        const c = await crearCuadrilla.ejecutar({ nombre: 'Cuadrilla Histórica' }, contextoCapataz1);

        // Capataz común no puede reasignar (requiere PER-UC-006 / ADMIN)
        await expect(
            reasignarResponsable.ejecutar({ cuadrillaId: c.id, nuevoCapatazEmpleadoId: capataz2Id }, contextoCapataz1),
        ).rejects.toThrow(ErrorAccesoDenegado);

        // ADMIN reasigna
        const reasignada = await reasignarResponsable.ejecutar(
            { cuadrillaId: c.id, nuevoCapatazEmpleadoId: capataz2Id, motivo: 'Reemplazo' },
            contextoAdmin,
        );

        expect(reasignada.capatazResponsableId).toBe(capataz2Id);
        expect(reasignada.creadorEmpleadoId).toBe(capataz1Id); // Inmutable PER-BR-019

        // Ahora Capataz 2 puede operar la cuadrilla y Capataz 1 ya no
        await expect(modificarCuadrilla.ejecutar({ id: c.id, nombre: 'Nueva Gestión' }, contextoCapataz2)).resolves.toBeDefined();

        await expect(modificarCuadrilla.ejecutar({ id: c.id, nombre: 'Intento Capataz 1' }, contextoCapataz1)).rejects.toThrow(
            ErrorCapatazNoResponsable,
        );
    });

    it('Flujo completo @PER-UC-007: Alcance de Capataz y minimización de datos sensibles (PER-BR-021)', async () => {
        // Cuadrilla de Capataz 1
        const c1 = await crearCuadrilla.ejecutar({ nombre: 'Cuadrilla Uno' }, contextoCapataz1);
        await incorporarIntegrante.ejecutar(
            { cuadrillaId: c1.id, empleadoId: empleado1.id.valor, fechaInicio: '2025-01-01' },
            contextoCapataz1,
        );

        // Cuadrilla de Capataz 2
        await crearCuadrilla.ejecutar({ nombre: 'Cuadrilla Dos' }, contextoCapataz2);

        // Capataz 1 solo lista la cuadrilla donde es responsable (PER-BR-011)
        const listadoCapataz1 = await listarCuadrillas.ejecutar({}, contextoCapataz1);
        expect(listadoCapataz1.datos).toHaveLength(1);
        expect(listadoCapataz1.datos[0].id).toBe(c1.id);

        // Admin lista ambas
        const listadoAdmin = await listarCuadrillas.ejecutar({}, contextoAdmin);
        expect(listadoAdmin.datos).toHaveLength(2);

        // Minimización PER-BR-021: Capataz no ve teléfono celular del empleado
        const compCapataz = await consultarComposicion.ejecutar(c1.id, contextoCapataz1);
        expect(compCapataz.integrantes[0].telefono).toBeUndefined();

        // Admin sí ve el teléfono celular del empleado
        const compAdmin = await consultarComposicion.ejecutar(c1.id, contextoAdmin);
        expect(compAdmin.integrantes[0].telefono).toBe('+54 376 4111111');
    });
});
