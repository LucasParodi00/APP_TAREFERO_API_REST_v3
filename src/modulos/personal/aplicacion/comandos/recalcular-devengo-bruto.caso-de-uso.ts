import { ContextoSolicitud, EjecutorIdempotente } from '../../../../comun/aplicacion';
import { HuellaSolicitud, IdentificadorUuid } from '../../../../comun/dominio';
import { RepositorioDevengos } from '../../dominio/repositorios/repositorio-devengos';
import { ErrorDevengoNoEncontrado, ErrorTenantInvalido } from '../../dominio/errores';
import { DevengoBrutoLectura } from '../modelos-lectura';
import { CalcularDevengoBrutoCasoDeUso } from './calcular-devengo-bruto.caso-de-uso';

export interface RecalcularDevengoBrutoComando {
    devengoId: string;
    claveIdempotencia?: string;
}

export class RecalcularDevengoBrutoCasoDeUso {
    constructor(
        private readonly repositorioDevengos: RepositorioDevengos,
        private readonly calcularDevengoBrutoCasoDeUso: CalcularDevengoBrutoCasoDeUso,
        private readonly ejecutorIdempotente?: EjecutorIdempotente,
    ) {}

    async ejecutar(comando: RecalcularDevengoBrutoComando, contexto: ContextoSolicitud): Promise<DevengoBrutoLectura> {
        if (!contexto?.empresaId) {
            throw new ErrorTenantInvalido('Contexto inválido: empresa no identificada.');
        }

        if (this.ejecutorIdempotente && comando.claveIdempotencia) {
            const huella = HuellaSolicitud.calcular({
                metodo: 'POST',
                ruta: `/devengos/${comando.devengoId}/recalcular`,
                cuerpo: {},
            });

            const resultado = await this.ejecutorIdempotente.ejecutar({
                clave: comando.claveIdempotencia,
                huella,
                operacionEstable: 'personal.recalcular-devengo-bruto',
                actorId: contexto.actorId,
                empresaId: contexto.empresaId,
                operacion: () => this.ejecutarInterno(comando, contexto),
            });

            return resultado.datos;
        }

        return this.ejecutarInterno(comando, contexto);
    }

    private async ejecutarInterno(
        comando: RecalcularDevengoBrutoComando,
        contexto: ContextoSolicitud,
    ): Promise<DevengoBrutoLectura> {
        const empresaUuid = new IdentificadorUuid(contexto.empresaId!);
        const devengoUuid = new IdentificadorUuid(comando.devengoId);

        const devengoExistente = await this.repositorioDevengos.buscarPorId(empresaUuid, devengoUuid);
        if (!devengoExistente) {
            throw new ErrorDevengoNoEncontrado(comando.devengoId);
        }

        return this.calcularDevengoBrutoCasoDeUso.ejecutar(
            {
                empleadoId: devengoExistente.empleadoId.valor,
                periodo: devengoExistente.periodo,
            },
            contexto,
        );
    }
}
