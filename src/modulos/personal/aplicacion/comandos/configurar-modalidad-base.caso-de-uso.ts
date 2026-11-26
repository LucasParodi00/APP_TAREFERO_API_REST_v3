import { ContextoSolicitud, EjecutorIdempotente, GeneradorIdentificadores } from '../../../../comun/aplicacion';
import { Dinero, HuellaSolicitud, IdentificadorUuid } from '../../../../comun/dominio';
import { ModalidadRemuneracion } from '../../dominio/enumeraciones';
import { ConfiguracionRemuneracion } from '../../dominio/agregados';
import { RepositorioRemuneraciones } from '../../dominio/repositorios/repositorio-remuneraciones';
import { RepositorioEmpleados } from '../../dominio/repositorios/repositorio-empleados';
import { ErrorEmpleadoNoEncontrado, ErrorTenantInvalido } from '../../dominio/errores';
import { ConfiguracionRemuneracionLectura } from '../modelos-lectura';

export interface ConfigurarModalidadBaseComando {
    empleadoId: string;
    modalidad: ModalidadRemuneracion;
    montoBase?: {
        monto: string;
        moneda: string;
    } | null;
    claveIdempotencia?: string;
}

export class ConfigurarModalidadBaseCasoDeUso {
    constructor(
        private readonly repositorioRemuneraciones: RepositorioRemuneraciones,
        private readonly repositorioEmpleados: RepositorioEmpleados,
        private readonly generadorIdentificadores: GeneradorIdentificadores,
        private readonly ejecutorIdempotente?: EjecutorIdempotente,
    ) {}

    async ejecutar(
        comando: ConfigurarModalidadBaseComando,
        contexto: ContextoSolicitud,
    ): Promise<ConfiguracionRemuneracionLectura> {
        if (!contexto?.empresaId) {
            throw new ErrorTenantInvalido('Contexto inválido: empresa no identificada.');
        }

        if (this.ejecutorIdempotente && comando.claveIdempotencia) {
            const huella = HuellaSolicitud.calcular({
                metodo: 'PUT',
                ruta: `/empleados/${comando.empleadoId}/remuneracion-base`,
                cuerpo: {
                    modalidad: comando.modalidad,
                    montoBase: comando.montoBase,
                },
            });

            const resultado = await this.ejecutorIdempotente.ejecutar({
                clave: comando.claveIdempotencia,
                huella,
                operacionEstable: 'personal.configurar-modalidad-base',
                actorId: contexto.actorId,
                empresaId: contexto.empresaId,
                operacion: () => this.ejecutarInterno(comando, contexto),
            });

            return resultado.datos;
        }

        return this.ejecutarInterno(comando, contexto);
    }

    private async ejecutarInterno(
        comando: ConfigurarModalidadBaseComando,
        contexto: ContextoSolicitud,
    ): Promise<ConfiguracionRemuneracionLectura> {
        const empresaUuid = new IdentificadorUuid(contexto.empresaId!);
        const empleadoUuid = new IdentificadorUuid(comando.empleadoId);

        const empleado = await this.repositorioEmpleados.buscarPorId(empresaUuid, empleadoUuid);
        if (!empleado) {
            throw new ErrorEmpleadoNoEncontrado(comando.empleadoId);
        }

        const montoBaseVo = comando.montoBase ? new Dinero(comando.montoBase.monto, comando.montoBase.moneda) : null;

        let config = await this.repositorioRemuneraciones.buscarConfiguracionPorEmpleado(empresaUuid, empleadoUuid);

        if (config) {
            config.actualizar(comando.modalidad, montoBaseVo);
        } else {
            const nuevoId = new IdentificadorUuid(this.generadorIdentificadores.generar());
            config = ConfiguracionRemuneracion.crear({
                id: nuevoId,
                empresaId: empresaUuid,
                empleadoId: empleadoUuid,
                modalidad: comando.modalidad,
                montoBase: montoBaseVo,
            });
        }

        await this.repositorioRemuneraciones.guardarConfiguracion(config);

        return {
            id: config.id.valor,
            empresaId: config.empresaId.valor,
            empleadoId: config.empleadoId.valor,
            modalidad: config.modalidad,
            montoBase: config.montoBase ? config.montoBase.aObjeto() : null,
        };
    }
}
