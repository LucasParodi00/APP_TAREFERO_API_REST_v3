import { RegistrarHechoProductivoCasoUso } from '../../aplicacion/casos-uso/registrar-hecho-productivo.caso-uso';
import { ConfirmarHechoProductivoCasoUso } from '../../aplicacion/casos-uso/confirmar-hecho-productivo.caso-uso';
import { CorregirHechoProductivoCasoUso } from '../../aplicacion/casos-uso/corregir-hecho-productivo.caso-uso';
import { AnularHechoProductivoCasoUso } from '../../aplicacion/casos-uso/anular-hecho-productivo.caso-uso';
import { ConsultarHechosProductivosCasoUso } from '../../aplicacion/casos-uso/consultar-hechos-productivos.caso-uso';
import { ProveerHechosConfirmadosLiquidacionServicio } from '../../aplicacion/servicios/proveer-hechos-confirmados-liquidacion.servicio';
import { RepositorioHechoProductivoPuerto } from '../../aplicacion/puertos/repositorio-hecho-productivo.puerto';
import { ConsultaHechoProductivoPuerto } from '../../aplicacion/puertos/consulta-hecho-productivo.puerto';
import { ValidadorEmpleadoCosechaPuerto } from '../../aplicacion/puertos/validador-empleado-cosecha.puerto';
import { ValidadorUnidadCanonicaPuerto } from '../../aplicacion/puertos/validador-unidad-canonica.puerto';
import { HechoProductivo } from '../../dominio/agregados/hecho-productivo';
import { CantidadProductiva } from '../../dominio/objetos-valor/cantidad-productiva.vo';
import { UnidadMedidaSnapshot } from '../../dominio/objetos-valor/unidad-medida-snapshot.vo';
import { EstadoConfirmacionHecho } from '../../dominio/enumeraciones/estado-confirmacion-hecho.enum';
import type { FiltrosHechosConfirmadosLiquidacion } from '../../aplicacion/puertos/proveedor-hechos-productivos-publico.puerto';
import type { HechoConfirmadoLiquidacionLectura } from '../../aplicacion/modelos-lectura/hecho-productivo.modelos-lectura';
import {
    ErrorAtribucionIndividualInvalidaException,
    ErrorUnidadHechoInvalidaException,
    ErrorHechoNoEncontradoException,
} from '../../dominio/errores/errores-cosechas';

class RepositorioEnMemoria implements RepositorioHechoProductivoPuerto {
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

class ValidadorEmpleadoEnMemoria implements ValidadorEmpleadoCosechaPuerto {
    public activos: Set<string> = new Set();

    async verificarEmpleadoActivo(_empresaId: string, empleadoId: string): Promise<boolean> {
        return this.activos.has(empleadoId);
    }
}

class ValidadorUnidadEnMemoria implements ValidadorUnidadCanonicaPuerto {
    public unidades: Map<string, any> = new Map();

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

class ConsultaEnMemoria implements ConsultaHechoProductivoPuerto {
    constructor(private readonly repo: RepositorioEnMemoria) {}

    async listarPaginado(filtros: any): Promise<any> {
        const lista = Array.from(this.repo.hechos.values())
            .filter((h) => h.empresaId === filtros.empresaId)
            .map((h) => ({
                id: h.id,
                empresaId: h.empresaId,
                origenCosechaProduccionId: h.origenCosechaProduccionId,
                empleadoId: h.empleadoId,
                numeroVersionVigente: h.versionVigente.numero,
                cantidadVigente: h.versionVigente.cantidad.valor,
                unidadCodigo: h.versionVigente.unidad.codigo,
                unidadSimbolo: h.versionVigente.unidad.simbolo,
                estadoConfirmacion: h.versionVigente.estadoConfirmacion,
                creadoEn: h.creadoEn,
            }));
        return {
            elementos: lista,
            total: lista.length,
            limite: filtros.limite,
            desplazamiento: filtros.desplazamiento,
        };
    }

    async obtenerDetallePorId(id: string, empresaId: string): Promise<any | null> {
        const h = await this.repo.buscarPorIdYEmpresa(id, empresaId);
        if (!h) return null;
        return {
            id: h.id,
            empresaId: h.empresaId,
            origenCosechaProduccionId: h.origenCosechaProduccionId,
            empleadoId: h.empleadoId,
            versionVigente: {
                id: h.versionVigente.id,
                numero: h.versionVigente.numero,
                cantidad: h.versionVigente.cantidad.valor,
                unidadId: h.versionVigente.unidad.unidadId,
                unidadCodigo: h.versionVigente.unidad.codigo,
                unidadSimbolo: h.versionVigente.unidad.simbolo,
                unidadMagnitud: h.versionVigente.unidad.magnitud,
                estadoConfirmacion: h.versionVigente.estadoConfirmacion,
                creadoEn: h.versionVigente.creadoEn,
            },
            versiones: h.versiones.map((v) => ({
                id: v.id,
                numero: v.numero,
                cantidad: v.cantidad.valor,
                unidadId: v.unidad.unidadId,
                unidadCodigo: v.unidad.codigo,
                unidadSimbolo: v.unidad.simbolo,
                unidadMagnitud: v.unidad.magnitud,
                estadoConfirmacion: v.estadoConfirmacion,
                creadoEn: v.creadoEn,
            })),
            eventos: h.eventos.map((e) => ({
                id: e.id,
                hechoProductivoId: e.hechoProductivoId,
                versionAfectadaId: e.versionAfectadaId,
                versionSustitutaId: e.versionSustitutaId,
                tipo: e.tipo,
                actorCuentaId: e.actorCuentaId,
                fecha: e.fecha,
                motivo: e.motivo.valor,
            })),
            creadoEn: h.creadoEn,
            actualizadoEn: h.actualizadoEn,
        };
    }
}

describe('T04 - Aplicación Cosechas: Casos de Uso y Orquestación', () => {
    let repo: RepositorioEnMemoria;
    let validadorEmpleado: ValidadorEmpleadoEnMemoria;
    let validadorUnidad: ValidadorUnidadEnMemoria;
    let consulta: ConsultaEnMemoria;

    const empresaId = '01a20d79-0001-7000-8000-000000000001';
    const empleadoId = '01a20d79-0002-7000-8000-000000000002';
    const origenId = '01a20d79-0003-7000-8000-000000000003';
    const actorCuentaId = '01a20d79-0004-7000-8000-000000000004';
    const unidadId = '01a20d79-0203-7748-bc3e-c767c59929db';

    beforeEach(() => {
        repo = new RepositorioEnMemoria();
        validadorEmpleado = new ValidadorEmpleadoEnMemoria();
        validadorUnidad = new ValidadorUnidadEnMemoria();
        consulta = new ConsultaEnMemoria(repo);

        validadorEmpleado.activos.add(empleadoId);
        validadorUnidad.unidades.set(unidadId, {
            id: unidadId,
            codigo: 'KILOGRAMO',
            simbolo: 'kg',
            magnitud: 'MASA',
            activa: true,
        });
    });

    describe('RegistrarHechoProductivoCasoUso (COS-UC-001)', () => {
        it('debe registrar un hecho correctamente cuando empleado y unidad son válidos', async () => {
            const casoUso = new RegistrarHechoProductivoCasoUso(repo, validadorEmpleado, validadorUnidad);
            const resultado = await casoUso.ejecutar({
                empresaId,
                empleadoId,
                origenCosechaProduccionId: origenId,
                cantidad: 150.25,
                unidadId,
            });

            expect(resultado).toBeDefined();
            expect(resultado.empresaId).toBe(empresaId);
            expect(resultado.empleadoId).toBe(empleadoId);
            expect(resultado.versionVigente.estadoConfirmacion).toBe(EstadoConfirmacionHecho.NO_CONFIRMADO);
            expect(resultado.versionVigente.cantidad).toBe(150.25);
        });

        it('debe rechazar el registro si el empleado no está activo', async () => {
            const casoUso = new RegistrarHechoProductivoCasoUso(repo, validadorEmpleado, validadorUnidad);
            await expect(
                casoUso.ejecutar({
                    empresaId,
                    empleadoId: '01a20d79-9999-7000-8000-000000000000',
                    origenCosechaProduccionId: origenId,
                    cantidad: 100,
                    unidadId,
                }),
            ).rejects.toThrow(ErrorAtribucionIndividualInvalidaException);
        });

        it('debe rechazar el registro si la unidad no es canónica', async () => {
            const casoUso = new RegistrarHechoProductivoCasoUso(repo, validadorEmpleado, validadorUnidad);
            await expect(
                casoUso.ejecutar({
                    empresaId,
                    empleadoId,
                    origenCosechaProduccionId: origenId,
                    cantidad: 100,
                    unidadId: 'unidad-inexistente',
                }),
            ).rejects.toThrow(ErrorUnidadHechoInvalidaException);
        });
    });

    describe('ConfirmarHechoProductivoCasoUso (COS-UC-001)', () => {
        it('debe confirmar el hecho pasando a CONFIRMADO', async () => {
            const regCasoUso = new RegistrarHechoProductivoCasoUso(repo, validadorEmpleado, validadorUnidad);
            const registrado = await regCasoUso.ejecutar({
                empresaId,
                empleadoId,
                origenCosechaProduccionId: origenId,
                cantidad: 150,
                unidadId,
            });

            const confCasoUso = new ConfirmarHechoProductivoCasoUso(repo);
            const confirmado = await confCasoUso.ejecutar({
                id: registrado.id,
                empresaId,
                actorCuentaId,
            });

            expect(confirmado.versionVigente.estadoConfirmacion).toBe(EstadoConfirmacionHecho.CONFIRMADO);
        });

        it('debe fallar si el hecho no existe en la empresa', async () => {
            const confCasoUso = new ConfirmarHechoProductivoCasoUso(repo);
            await expect(
                confCasoUso.ejecutar({
                    id: 'inexistente',
                    empresaId,
                    actorCuentaId,
                }),
            ).rejects.toThrow(ErrorHechoNoEncontradoException);
        });
    });

    describe('CorregirHechoProductivoCasoUso (COS-UC-002)', () => {
        it('debe rectificar el hecho confirmado creando nueva versión y auditoría', async () => {
            const regCasoUso = new RegistrarHechoProductivoCasoUso(repo, validadorEmpleado, validadorUnidad);
            const registrado = await regCasoUso.ejecutar({
                empresaId,
                empleadoId,
                origenCosechaProduccionId: origenId,
                cantidad: 150,
                unidadId,
            });

            const confCasoUso = new ConfirmarHechoProductivoCasoUso(repo);
            await confCasoUso.ejecutar({ id: registrado.id, empresaId, actorCuentaId });

            const corregirCasoUso = new CorregirHechoProductivoCasoUso(repo, validadorUnidad);
            const corregido = await corregirCasoUso.ejecutar({
                id: registrado.id,
                empresaId,
                nuevaCantidad: 175,
                nuevaUnidadId: unidadId,
                actorCuentaId,
                motivo: 'Corrección por remito oficial de pesada',
            });

            expect(corregido.versiones.length).toBe(2);
            expect(corregido.versionVigente.numero).toBe(2);
            expect(corregido.versionVigente.cantidad).toBe(175);
            expect(corregido.eventos.length).toBe(1);
        });
    });

    describe('AnularHechoProductivoCasoUso (COS-UC-002)', () => {
        it('debe anular el hecho y registrar evento', async () => {
            const regCasoUso = new RegistrarHechoProductivoCasoUso(repo, validadorEmpleado, validadorUnidad);
            const registrado = await regCasoUso.ejecutar({
                empresaId,
                empleadoId,
                origenCosechaProduccionId: origenId,
                cantidad: 150,
                unidadId,
            });

            const anularCasoUso = new AnularHechoProductivoCasoUso(repo);
            const anulado = await anularCasoUso.ejecutar({
                id: registrado.id,
                empresaId,
                actorCuentaId,
                motivo: 'Asignación errónea de cuadrilla',
            });

            expect(anulado.versionVigente.estadoConfirmacion).toBe(EstadoConfirmacionHecho.ANULADO);
            expect(anulado.eventos.length).toBe(1);
        });
    });

    describe('ConsultarHechosProductivosCasoUso y ProveerHechosConfirmadosLiquidacionServicio (COS-UC-003)', () => {
        it('debe listar y proveer exclusivamente hechos confirmados no anulados a liquidación', async () => {
            const regCasoUso = new RegistrarHechoProductivoCasoUso(repo, validadorEmpleado, validadorUnidad);
            const h1 = await regCasoUso.ejecutar({
                empresaId,
                empleadoId,
                origenCosechaProduccionId: origenId,
                cantidad: 200,
                unidadId,
            });
            const h2 = await regCasoUso.ejecutar({
                empresaId,
                empleadoId,
                origenCosechaProduccionId: origenId,
                cantidad: 300,
                unidadId,
            });

            // Confirmamos solo h1
            const confCasoUso = new ConfirmarHechoProductivoCasoUso(repo);
            await confCasoUso.ejecutar({ id: h1.id, empresaId, actorCuentaId });

            const consultador = new ConsultarHechosProductivosCasoUso(consulta);
            const listado = await consultador.listarPaginado({
                empresaId,
                limite: 10,
                desplazamiento: 0,
            });
            expect(listado.total).toBe(2);

            const proveedor = new ProveerHechosConfirmadosLiquidacionServicio(repo);
            const liquidables = await proveedor.obtenerHechosConfirmadosParaLiquidacion({
                empresaId,
                empleadoId,
            });

            expect(liquidables.length).toBe(1);
            expect(liquidables[0].hechoProductivoId).toBe(h1.id);
            expect(liquidables[0].cantidad).toBe(200);
            expect((liquidables[0] as any).monto).toBeUndefined(); // Sin importes monetarios
        });
    });
});
