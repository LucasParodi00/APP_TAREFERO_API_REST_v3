import { RegistrarHechoProductivoCasoUso } from '../../aplicacion/casos-uso/registrar-hecho-productivo.caso-uso';
import { ConfirmarHechoProductivoCasoUso } from '../../aplicacion/casos-uso/confirmar-hecho-productivo.caso-uso';
import { CorregirHechoProductivoCasoUso } from '../../aplicacion/casos-uso/corregir-hecho-productivo.caso-uso';
import { AnularHechoProductivoCasoUso } from '../../aplicacion/casos-uso/anular-hecho-productivo.caso-uso';
import { ProveerHechosConfirmadosLiquidacionServicio } from '../../aplicacion/servicios/proveer-hechos-confirmados-liquidacion.servicio';
import { RepositorioHechoProductivoPuerto } from '../../aplicacion/puertos/repositorio-hecho-productivo.puerto';
import { ValidadorEmpleadoCosechaPuerto } from '../../aplicacion/puertos/validador-empleado-cosecha.puerto';
import { ValidadorUnidadCanonicaPuerto } from '../../aplicacion/puertos/validador-unidad-canonica.puerto';
import { HechoProductivo } from '../../dominio/agregados/hecho-productivo';
import { EstadoConfirmacionHecho } from '../../dominio/enumeraciones/estado-confirmacion-hecho.enum';
import { TipoEventoHecho } from '../../dominio/enumeraciones/tipo-evento-hecho.enum';
import type { FiltrosHechosConfirmadosLiquidacion } from '../../aplicacion/puertos/proveedor-hechos-productivos-publico.puerto';
import type { HechoConfirmadoLiquidacionLectura } from '../../aplicacion/modelos-lectura/hecho-productivo.modelos-lectura';
import {
    ErrorAtribucionIndividualInvalidaException,
    ErrorUnidadHechoInvalidaException,
    ErrorHechoHistoricoInmutableException,
} from '../../dominio/errores/errores-cosechas';

class RepositorioAceptacionEnMemoria implements RepositorioHechoProductivoPuerto {
    public hechos: Map<string, HechoProductivo> = new Map();

    async guardar(hecho: HechoProductivo): Promise<void> {
        this.hechos.set(hecho.id, hecho);
    }

    async buscarPorId(id: string): Promise<HechoProductivo | null> {
        return this.hechos.get(id) ?? null;
    }

    async buscarPorIdYEmpresa(id: string, empresaId: string): Promise<HechoProductivo | null> {
        const h = this.hechos.get(id);
        if (h && h.empresaId === empresaId) {
            return h;
        }
        return null;
    }

    async buscarConfirmadosParaLiquidacion(
        filtros: FiltrosHechosConfirmadosLiquidacion,
    ): Promise<HechoConfirmadoLiquidacionLectura[]> {
        const resultado: HechoConfirmadoLiquidacionLectura[] = [];
        for (const hecho of this.hechos.values()) {
            if (hecho.empresaId !== filtros.empresaId) continue;
            if (filtros.empleadoId && hecho.empleadoId !== filtros.empleadoId) continue;
            if (
                filtros.origenCosechaProduccionId &&
                hecho.origenCosechaProduccionId !== filtros.origenCosechaProduccionId
            ) {
                continue;
            }

            const v = hecho.versionVigente;
            if (v.estadoConfirmacion !== EstadoConfirmacionHecho.CONFIRMADO) continue;

            if (filtros.periodo) {
                const fechaIso = (hecho.actualizadoEn || hecho.creadoEn).toISOString();
                if (!fechaIso.startsWith(filtros.periodo)) {
                    continue;
                }
            }

            resultado.push({
                hechoProductivoId: hecho.id,
                versionId: v.id,
                origenCosechaProduccionId: hecho.origenCosechaProduccionId,
                empleadoId: hecho.empleadoId,
                cantidad: v.cantidad.valor,
                unidadCodigo: v.unidad.codigo,
                unidadSimbolo: v.unidad.simbolo,
                unidadMagnitud: v.unidad.magnitud,
                numeroVersion: v.numero,
                confirmadoEn: hecho.actualizadoEn,
            });
        }
        return resultado;
    }
}

class ValidadorEmpleadoAceptacion implements ValidadorEmpleadoCosechaPuerto {
    public empleadosActivosPorEmpresa = new Map<string, Set<string>>();

    async verificarEmpleadoActivo(empresaId: string, empleadoId: string): Promise<boolean> {
        const set = this.empleadosActivosPorEmpresa.get(empresaId);
        return set ? set.has(empleadoId) : false;
    }
}

class ValidadorUnidadAceptacion implements ValidadorUnidadCanonicaPuerto {
    public unidades = new Map<string, any>();

    async obtenerPorId(id: string): Promise<any | null> {
        return this.unidades.get(id) ?? null;
    }

    async obtenerPorCodigo(codigo: string): Promise<any | null> {
        for (const u of this.unidades.values()) {
            if (u.codigo === codigo) return u;
        }
        return null;
    }
}

describe('T10 - Pruebas de Aceptación Integrales E2E Cosechas (Gherkin)', () => {
    let repo: RepositorioAceptacionEnMemoria;
    let validadorEmpleado: ValidadorEmpleadoAceptacion;
    let validadorUnidad: ValidadorUnidadAceptacion;

    let registrarCasoUso: RegistrarHechoProductivoCasoUso;
    let confirmarCasoUso: ConfirmarHechoProductivoCasoUso;
    let corregirCasoUso: CorregirHechoProductivoCasoUso;
    let anularCasoUso: AnularHechoProductivoCasoUso;
    let proveedorLiquidacion: ProveerHechosConfirmadosLiquidacionServicio;

    const empresaId = '018f3a2b-8c6e-7000-8000-000000000001';
    const empleadoId = '018f3a2b-8c6e-7000-8000-000000000002';
    const cosechaOrigenId = '018f3a2b-8c6e-7000-8000-000000000003';
    const capatazId = '018f3a2b-8c6e-7000-8000-000000000004';
    const administradorId = '018f3a2b-8c6e-7000-8000-000000000005';
    const unidadKgId = '01a20d79-0203-7748-bc3e-c767c59929db';

    beforeEach(() => {
        repo = new RepositorioAceptacionEnMemoria();
        validadorEmpleado = new ValidadorEmpleadoAceptacion();
        validadorUnidad = new ValidadorUnidadAceptacion();

        const empleadosSet = new Set<string>();
        empleadosSet.add(empleadoId);
        validadorEmpleado.empleadosActivosPorEmpresa.set(empresaId, empleadosSet);

        validadorUnidad.unidades.set(unidadKgId, {
            id: unidadKgId,
            codigo: 'KILOGRAMO',
            simbolo: 'kg',
            magnitud: 'MASA',
            activa: true,
        });

        registrarCasoUso = new RegistrarHechoProductivoCasoUso(repo, validadorEmpleado, validadorUnidad);
        confirmarCasoUso = new ConfirmarHechoProductivoCasoUso(repo);
        corregirCasoUso = new CorregirHechoProductivoCasoUso(repo, validadorUnidad);
        anularCasoUso = new AnularHechoProductivoCasoUso(repo);
        proveedorLiquidacion = new ProveerHechosConfirmadosLiquidacionServicio(repo);
    });

    /**
     * @COS-UC-001 @AC-01
     * Escenario: Registro por Capataz y confirmación por Administrador
     *   Dado un Empleado y una Cosecha de la misma Empresa
     *   Cuando el Capataz registra la cantidad individual de 150 kg
     *   Entonces el hecho queda registrado en estado NO_CONFIRMADO
     *   Y cuando el Administrador confirma el hecho
     *   Entonces pasa a estado CONFIRMADO conservando versión y auditoría
     */
    it('@COS-UC-001 @AC-01: Registro por Capataz y confirmación por Administrador', async () => {
        // Cuando el Capataz registra la cantidad individual de 150 kg
        const registrado = await registrarCasoUso.ejecutar({
            empresaId,
            empleadoId,
            origenCosechaProduccionId: cosechaOrigenId,
            cantidad: 150,
            unidadId: unidadKgId,
        });

        // Entonces el hecho queda registrado en estado NO_CONFIRMADO
        expect(registrado.id).toBeDefined();
        expect(registrado.versionVigente.estadoConfirmacion).toBe(EstadoConfirmacionHecho.NO_CONFIRMADO);
        expect(registrado.versionVigente.numero).toBe(1);
        expect(registrado.versionVigente.cantidad).toBe(150);

        // Y cuando el Administrador confirma el hecho
        const confirmado = await confirmarCasoUso.ejecutar({
            id: registrado.id,
            empresaId,
            actorCuentaId: administradorId,
        });

        // Entonces pasa a estado CONFIRMADO conservando versión y auditoría
        expect(confirmado.versionVigente.estadoConfirmacion).toBe(EstadoConfirmacionHecho.CONFIRMADO);
        expect(confirmado.versionVigente.numero).toBe(1);
        expect(confirmado.versiones.length).toBe(1);
    });

    /**
     * @COS-UC-001 @AC-02
     * Escenario: Rechazar una cantidad colectiva sin empleado
     *   Dado una producción de cosecha
     *   Cuando se intenta registrar una cantidad sin atribuirla a un Empleado
     *   Entonces se rechaza con COS_ATRIBUCION_INDIVIDUAL_INVALIDA
     */
    it('@COS-UC-001 @AC-02: Rechazar una cantidad colectiva sin empleado', async () => {
        await expect(
            registrarCasoUso.ejecutar({
                empresaId,
                empleadoId: '', // Colectiva o sin empleado
                origenCosechaProduccionId: cosechaOrigenId,
                cantidad: 500,
                unidadId: unidadKgId,
            }),
        ).rejects.toThrow(ErrorAtribucionIndividualInvalidaException);
    });

    /**
     * @COS-UC-001 @AC-03
     * Escenario: Rechazar una unidad no canónica
     *   Dado un Empleado de la Empresa
     *   Cuando se informa "cajones aprox." como unidad
     *   Entonces se rechaza con COS_UNIDAD_HECHO_INVALIDA
     */
    it('@COS-UC-001 @AC-03: Rechazar una unidad no canónica', async () => {
        await expect(
            registrarCasoUso.ejecutar({
                empresaId,
                empleadoId,
                origenCosechaProduccionId: cosechaOrigenId,
                cantidad: 10,
                unidadId: 'cajones-aprox-texto-libre',
            }),
        ).rejects.toThrow(ErrorUnidadHechoInvalidaException);
    });

    /**
     * @COS-UC-002 @AC-01
     * Escenario: Corregir mediante nueva versión
     *   Dado un hecho productivo en estado CONFIRMADO
     *   Cuando el Administrador corrige la cantidad a 180 kg con motivo "error de pesada manual"
     *   Entonces se genera una nueva versión vigente y la anterior se conserva inmutable
     */
    it('@COS-UC-002 @AC-01: Corregir mediante nueva versión inmutable con motivo', async () => {
        const registrado = await registrarCasoUso.ejecutar({
            empresaId,
            empleadoId,
            origenCosechaProduccionId: cosechaOrigenId,
            cantidad: 150,
            unidadId: unidadKgId,
        });

        await confirmarCasoUso.ejecutar({
            id: registrado.id,
            empresaId,
            actorCuentaId: administradorId,
        });

        const corregido = await corregirCasoUso.ejecutar({
            id: registrado.id,
            empresaId,
            nuevaCantidad: 180,
            nuevaUnidadId: unidadKgId,
            actorCuentaId: administradorId,
            motivo: 'error de pesada manual',
        });

        // Entonces se genera una nueva versión vigente y la anterior se conserva inmutable
        expect(corregido.versiones.length).toBe(2);
        expect(corregido.versiones[0].numero).toBe(1);
        expect(corregido.versiones[0].cantidad).toBe(150);

        expect(corregido.versionVigente.numero).toBe(2);
        expect(corregido.versionVigente.cantidad).toBe(180);
        expect(corregido.versionVigente.estadoConfirmacion).toBe(EstadoConfirmacionHecho.CONFIRMADO);

        expect(corregido.eventos.length).toBe(1);
        expect(corregido.eventos[0].tipo).toBe(TipoEventoHecho.CORRECCION);
        expect(corregido.eventos[0].motivo).toBe('error de pesada manual');
    });

    /**
     * @COS-UC-002 @AC-02
     * Escenario: Anular hecho con motivo
     *   Dado un hecho productivo en estado CONFIRMADO
     *   Cuando el Administrador lo anula indicando motivo "empleado asignado por error"
     *   Entonces el hecho pasa a ANULADO y conserva el evento de auditoría
     */
    it('@COS-UC-002 @AC-02: Anular hecho con motivo y auditoría', async () => {
        const registrado = await registrarCasoUso.ejecutar({
            empresaId,
            empleadoId,
            origenCosechaProduccionId: cosechaOrigenId,
            cantidad: 150,
            unidadId: unidadKgId,
        });

        await confirmarCasoUso.ejecutar({
            id: registrado.id,
            empresaId,
            actorCuentaId: administradorId,
        });

        const anulado = await anularCasoUso.ejecutar({
            id: registrado.id,
            empresaId,
            actorCuentaId: administradorId,
            motivo: 'empleado asignado por error',
        });

        // Entonces el hecho pasa a ANULADO y conserva el evento de auditoría
        expect(anulado.versionVigente.estadoConfirmacion).toBe(EstadoConfirmacionHecho.ANULADO);
        expect(anulado.eventos.length).toBe(1);
        expect(anulado.eventos[0].tipo).toBe(TipoEventoHecho.ANULACION);
        expect(anulado.eventos[0].motivo).toBe('empleado asignado por error');
    });

    /**
     * @COS-UC-003
     * Provisión a Personal: exclusividad de hechos confirmados sin importes monetarios
     */
    it('@COS-UC-003: Provisión a Personal excluye hechos no confirmados o anulados y no entrega importes', async () => {
        // Hecho 1: Confirmado (debe proveerse)
        const h1 = await registrarCasoUso.ejecutar({
            empresaId,
            empleadoId,
            origenCosechaProduccionId: cosechaOrigenId,
            cantidad: 250,
            unidadId: unidadKgId,
        });
        await confirmarCasoUso.ejecutar({ id: h1.id, empresaId, actorCuentaId: administradorId });

        // Hecho 2: NO_CONFIRMADO (NO debe proveerse)
        await registrarCasoUso.ejecutar({
            empresaId,
            empleadoId,
            origenCosechaProduccionId: cosechaOrigenId,
            cantidad: 100,
            unidadId: unidadKgId,
        });

        // Hecho 3: Anulado (NO debe proveerse)
        const h3 = await registrarCasoUso.ejecutar({
            empresaId,
            empleadoId,
            origenCosechaProduccionId: cosechaOrigenId,
            cantidad: 80,
            unidadId: unidadKgId,
        });
        await confirmarCasoUso.ejecutar({ id: h3.id, empresaId, actorCuentaId: administradorId });
        await anularCasoUso.ejecutar({
            id: h3.id,
            empresaId,
            actorCuentaId: administradorId,
            motivo: 'Dato duplicado',
        });

        const hechosLiquidables = await proveedorLiquidacion.obtenerHechosConfirmadosParaLiquidacion({
            empresaId,
            empleadoId,
        });

        expect(hechosLiquidables.length).toBe(1);
        expect(hechosLiquidables[0].hechoProductivoId).toBe(h1.id);
        expect(hechosLiquidables[0].cantidad).toBe(250);
        expect(hechosLiquidables[0].unidadCodigo).toBe('KILOGRAMO');
        expect((hechosLiquidables[0] as any).monto).toBeUndefined();
        expect((hechosLiquidables[0] as any).importe).toBeUndefined();
    });
});
