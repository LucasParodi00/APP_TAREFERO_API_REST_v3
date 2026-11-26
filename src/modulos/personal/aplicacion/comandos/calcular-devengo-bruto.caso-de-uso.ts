import { ContextoSolicitud, EjecutorIdempotente, GeneradorIdentificadores, Reloj } from '../../../../comun/aplicacion';
import { FechaCivil, HuellaSolicitud, IdentificadorUuid } from '../../../../comun/dominio';
import { ModalidadRemuneracion, TipoComponenteDevengo } from '../../dominio/enumeraciones';
import { DevengoBruto } from '../../dominio/agregados';
import { ComponenteDevengo } from '../../dominio/entidades/componente-devengo';
import { OrigenVersionado } from '../../dominio/objetos-valor';
import { RepositorioDevengos } from '../../dominio/repositorios/repositorio-devengos';
import { RepositorioRemuneraciones } from '../../dominio/repositorios/repositorio-remuneraciones';
import { ConsultaAsistenciasPuerto } from '../puertos/consulta-asistencias.puerto';
import { ServicioHechosLaboresPuerto } from '../puertos/servicio-hechos-labores.puerto';
import { ServicioHechosCosechasPuerto } from '../puertos/servicio-hechos-cosechas.puerto';
import {
    ErrorConfiguracionRemuneracionNoEncontrada,
    ErrorDevengoBrutoInvalido,
    ErrorTenantInvalido,
} from '../../dominio/errores';
import { DevengoBrutoLectura } from '../modelos-lectura';

export interface CalcularDevengoBrutoComando {
    empleadoId: string;
    periodo: string; // AAAA-MM
    claveIdempotencia?: string;
}

export class CalcularDevengoBrutoCasoDeUso {
    constructor(
        private readonly repositorioDevengos: RepositorioDevengos,
        private readonly repositorioRemuneraciones: RepositorioRemuneraciones,
        private readonly consultaAsistencias: ConsultaAsistenciasPuerto,
        private readonly servicioLabores: ServicioHechosLaboresPuerto,
        private readonly servicioCosechas: ServicioHechosCosechasPuerto,
        private readonly generadorIdentificadores: GeneradorIdentificadores,
        private readonly reloj: Reloj,
        private readonly ejecutorIdempotente?: EjecutorIdempotente,
    ) {}

    async ejecutar(comando: CalcularDevengoBrutoComando, contexto: ContextoSolicitud): Promise<DevengoBrutoLectura> {
        if (!contexto?.empresaId) {
            throw new ErrorTenantInvalido('Contexto inválido: empresa no identificada.');
        }

        if (this.ejecutorIdempotente && comando.claveIdempotencia) {
            const huella = HuellaSolicitud.calcular({
                metodo: 'POST',
                ruta: `/empleados/${comando.empleadoId}/devengos`,
                cuerpo: { periodo: comando.periodo },
            });

            const resultado = await this.ejecutorIdempotente.ejecutar({
                clave: comando.claveIdempotencia,
                huella,
                operacionEstable: 'personal.calcular-devengo-bruto',
                actorId: contexto.actorId,
                empresaId: contexto.empresaId,
                operacion: () => this.ejecutarInterno(comando, contexto),
            });

            return resultado.datos;
        }

        return this.ejecutarInterno(comando, contexto);
    }

    private async ejecutarInterno(
        comando: CalcularDevengoBrutoComando,
        contexto: ContextoSolicitud,
    ): Promise<DevengoBrutoLectura> {
        const empresaUuid = new IdentificadorUuid(contexto.empresaId!);
        const empleadoUuid = new IdentificadorUuid(comando.empleadoId);

        const config = await this.repositorioRemuneraciones.buscarConfiguracionPorEmpleado(empresaUuid, empleadoUuid);
        if (!config) {
            throw new ErrorConfiguracionRemuneracionNoEncontrada(comando.empleadoId);
        }

        const componentes: ComponenteDevengo[] = [];
        const tarifasActivas = await this.repositorioRemuneraciones.listarTarifasActivas(empresaUuid);

        // 1. Mensual
        if (config.modalidad === ModalidadRemuneracion.MENSUAL && config.montoBase) {
            componentes.push(
                ComponenteDevengo.crear({
                    tipo: TipoComponenteDevengo.MENSUAL,
                    descripcion: `Sueldo mensual base (${comando.periodo})`,
                    cantidad: 1,
                    valorUnitario: config.montoBase,
                    origen: OrigenVersionado.crear({
                        modulo: 'PER',
                        tipoHecho: 'CONFIGURACION_MENSUAL',
                        idHecho: config.id.valor,
                        versionHecho: 1,
                    }),
                }),
            );
        }

        // 2. Jornal o Por Hora o Mixta (que use asistencias)
        const asistencias = await this.consultaAsistencias.listar({
            empresaId: contexto.empresaId!,
            empleadoId: comando.empleadoId,
        });
        const asistenciasPeriodo = asistencias.filter(
            (a) => a.fecha.startsWith(comando.periodo) && a.estado === 'CONFIRMADA' && a.resultado === 'PRESENTE',
        );

        if (config.modalidad === ModalidadRemuneracion.JORNAL && config.montoBase) {
            if (asistenciasPeriodo.length > 0) {
                componentes.push(
                    ComponenteDevengo.crear({
                        tipo: TipoComponenteDevengo.JORNAL,
                        descripcion: `Jornales trabajados (${asistenciasPeriodo.length} días)`,
                        cantidad: asistenciasPeriodo.length,
                        valorUnitario: config.montoBase,
                        origen: OrigenVersionado.crear({
                            modulo: 'PER',
                            tipoHecho: 'ASISTENCIAS_JORNALES',
                            idHecho: comando.empleadoId,
                            versionHecho: 1,
                        }),
                    }),
                );
            }
        } else if (config.modalidad === ModalidadRemuneracion.POR_HORA && config.montoBase) {
            const horasTotales = asistenciasPeriodo.reduce((tot, a) => tot + a.horasTotales, 0);
            if (horasTotales > 0) {
                componentes.push(
                    ComponenteDevengo.crear({
                        tipo: TipoComponenteDevengo.POR_HORA,
                        descripcion: `Horas registradas según asistencias (${horasTotales} hs)`,
                        cantidad: horasTotales,
                        valorUnitario: config.montoBase,
                        origen: OrigenVersionado.crear({
                            modulo: 'PER',
                            tipoHecho: 'ASISTENCIAS_HORAS',
                            idHecho: comando.empleadoId,
                            versionHecho: 1,
                        }),
                    }),
                );
            }
        } else if (config.modalidad === ModalidadRemuneracion.MIXTA && config.montoBase) {
            if (asistenciasPeriodo.length > 0) {
                componentes.push(
                    ComponenteDevengo.crear({
                        tipo: TipoComponenteDevengo.JORNAL,
                        descripcion: `Jornal base (${asistenciasPeriodo.length} días)`,
                        cantidad: asistenciasPeriodo.length,
                        valorUnitario: config.montoBase,
                        origen: OrigenVersionado.crear({
                            modulo: 'PER',
                            tipoHecho: 'ASISTENCIAS_JORNALES_MIXTO',
                            idHecho: comando.empleadoId,
                            versionHecho: 1,
                        }),
                    }),
                );
            }
        }

        // 3. Labores
        if (config.modalidad === ModalidadRemuneracion.POR_LABOR || config.modalidad === ModalidadRemuneracion.MIXTA) {
            const hechosLabores = await this.servicioLabores.obtenerHechosLaboresPorEmpleadoYPeriodo(
                contexto.empresaId!,
                comando.empleadoId,
                comando.periodo,
            );

            for (const hecho of hechosLabores) {
                const tarifa = tarifasActivas.find((t) => t.tipoComponente === TipoComponenteDevengo.POR_LABOR);
                if (tarifa) {
                    componentes.push(
                        ComponenteDevengo.crear({
                            tipo: TipoComponenteDevengo.POR_LABOR,
                            descripcion: hecho.descripcionLabor,
                            cantidad: hecho.cantidad,
                            valorUnitario: tarifa.valorUnitario,
                            origen: OrigenVersionado.crear({
                                modulo: 'LAB',
                                tipoHecho: 'PARTE_DIARIO_LABOR',
                                idHecho: hecho.idHecho,
                                versionHecho: hecho.versionHecho,
                            }),
                        }),
                    );
                }
            }
        }

        // 4. Producción (Cosechas / Pesadas)
        if (config.modalidad === ModalidadRemuneracion.POR_PRODUCCION || config.modalidad === ModalidadRemuneracion.MIXTA) {
            const hechosCosechas = await this.servicioCosechas.obtenerHechosCosechasPorEmpleadoYPeriodo(
                contexto.empresaId!,
                comando.empleadoId,
                comando.periodo,
            );

            for (const hecho of hechosCosechas) {
                const tarifa = tarifasActivas.find((t) => t.tipoComponente === TipoComponenteDevengo.POR_PRODUCCION);
                if (tarifa) {
                    componentes.push(
                        ComponenteDevengo.crear({
                            tipo: TipoComponenteDevengo.POR_PRODUCCION,
                            descripcion: `Cosecha ${hecho.variedad} (${hecho.kilosNetos} KG)`,
                            cantidad: hecho.kilosNetos,
                            valorUnitario: tarifa.valorUnitario,
                            origen: OrigenVersionado.crear({
                                modulo: 'COS',
                                tipoHecho: 'PESADA_COSECHA',
                                idHecho: hecho.idHecho,
                                versionHecho: hecho.versionHecho,
                            }),
                        }),
                    );
                }
            }
        }

        if (componentes.length === 0) {
            throw new ErrorDevengoBrutoInvalido('No se encontraron hechos laborales ni conceptos para calcular el devengo.');
        }

        const devengoId = new IdentificadorUuid(this.generadorIdentificadores.generar());
        const fechaHoy = new FechaCivil(this.reloj.ahora().toISOString().split('T')[0]);

        const devengo = DevengoBruto.crear({
            id: devengoId,
            empresaId: empresaUuid,
            empleadoId: empleadoUuid,
            periodo: comando.periodo,
            fechaCalculo: fechaHoy,
            componentes,
        });

        await this.repositorioDevengos.guardar(devengo);

        return {
            id: devengo.id.valor,
            empresaId: devengo.empresaId.valor,
            empleadoId: devengo.empleadoId.valor,
            periodo: devengo.periodo,
            fechaCalculo: devengo.fechaCalculo.valor,
            estado: devengo.estado,
            totalBruto: devengo.totalBruto.aObjeto(),
            componentes: devengo.componentes.map((c) => ({
                id: c.id,
                tipo: c.tipo,
                descripcion: c.descripcion,
                cantidad: c.cantidad,
                valorUnitario: c.valorUnitario.aObjeto(),
                subtotal: c.subtotal.aObjeto(),
                origen: {
                    modulo: c.origen.modulo,
                    tipoHecho: c.origen.tipoHecho,
                    idHecho: c.origen.idHecho,
                    versionHecho: c.origen.versionHecho,
                },
            })),
        };
    }
}
