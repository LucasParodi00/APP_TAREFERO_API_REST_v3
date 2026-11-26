import { ContextoSolicitud, EjecutorIdempotente, GeneradorIdentificadores } from '../../../../comun/aplicacion';
import { Dinero, FechaCivil, HuellaSolicitud, IdentificadorUuid } from '../../../../comun/dominio';
import { TipoComponenteDevengo } from '../../dominio/enumeraciones';
import { TarifaRemuneracion } from '../../dominio/agregados';
import { VigenciaTarifa } from '../../dominio/objetos-valor';
import { RepositorioRemuneraciones } from '../../dominio/repositorios/repositorio-remuneraciones';
import { ErrorTarifaRemuneracionInvalida, ErrorTarifaRemuneracionNoEncontrada, ErrorTenantInvalido } from '../../dominio/errores';
import { TarifaRemuneracionLectura } from '../modelos-lectura';

export interface ConfigurarTarifaVariableComando {
    tarifaId?: string;
    concepto?: string;
    tipoComponente?: TipoComponenteDevengo;
    valorUnitario?: { monto: string; moneda: string };
    unidadMedida?: string;
    vigenteDesde?: string;
    vigenteHasta?: string;
    desactivar?: boolean;
    claveIdempotencia?: string;
}

export class ConfigurarTarifaVariableCasoDeUso {
    constructor(
        private readonly repositorioRemuneraciones: RepositorioRemuneraciones,
        private readonly generadorIdentificadores: GeneradorIdentificadores,
        private readonly ejecutorIdempotente?: EjecutorIdempotente,
    ) {}

    async ejecutar(comando: ConfigurarTarifaVariableComando, contexto: ContextoSolicitud): Promise<TarifaRemuneracionLectura> {
        if (!contexto?.empresaId) {
            throw new ErrorTenantInvalido('Contexto inválido: empresa no identificada.');
        }

        if (this.ejecutorIdempotente && comando.claveIdempotencia) {
            const huella = HuellaSolicitud.calcular({
                metodo: comando.tarifaId ? 'PATCH' : 'POST',
                ruta: '/tarifas-remuneracion',
                cuerpo: {
                    tarifaId: comando.tarifaId,
                    concepto: comando.concepto,
                    desactivar: comando.desactivar,
                },
            });

            const resultado = await this.ejecutorIdempotente.ejecutar({
                clave: comando.claveIdempotencia,
                huella,
                operacionEstable: 'personal.configurar-tarifa-variable',
                actorId: contexto.actorId,
                empresaId: contexto.empresaId,
                operacion: () => this.ejecutarInterno(comando, contexto),
            });

            return resultado.datos;
        }

        return this.ejecutarInterno(comando, contexto);
    }

    private async ejecutarInterno(
        comando: ConfigurarTarifaVariableComando,
        contexto: ContextoSolicitud,
    ): Promise<TarifaRemuneracionLectura> {
        const empresaUuid = new IdentificadorUuid(contexto.empresaId!);

        if (comando.tarifaId) {
            const tarifaUuid = new IdentificadorUuid(comando.tarifaId);
            const tarifa = await this.repositorioRemuneraciones.buscarTarifaPorId(empresaUuid, tarifaUuid);
            if (!tarifa) {
                throw new ErrorTarifaRemuneracionNoEncontrada(comando.tarifaId);
            }

            if (comando.desactivar) {
                tarifa.desactivar();
            }

            await this.repositorioRemuneraciones.guardarTarifa(tarifa);
            return this.aLectura(tarifa);
        }

        if (
            !comando.concepto ||
            !comando.tipoComponente ||
            !comando.valorUnitario ||
            !comando.unidadMedida ||
            !comando.vigenteDesde
        ) {
            throw new ErrorTarifaRemuneracionInvalida('Faltan campos obligatorios para crear la tarifa de remuneración.');
        }

        const nuevoId = new IdentificadorUuid(this.generadorIdentificadores.generar());
        const valorUnitarioVo = new Dinero(comando.valorUnitario.monto, comando.valorUnitario.moneda);
        const desde = new FechaCivil(comando.vigenteDesde);
        const hasta = comando.vigenteHasta ? new FechaCivil(comando.vigenteHasta) : undefined;
        const vigencia = VigenciaTarifa.crear(desde, hasta);

        const nuevaTarifa = TarifaRemuneracion.crear({
            id: nuevoId,
            empresaId: empresaUuid,
            concepto: comando.concepto,
            tipoComponente: comando.tipoComponente,
            valorUnitario: valorUnitarioVo,
            unidadMedida: comando.unidadMedida,
            vigencia,
        });

        await this.repositorioRemuneraciones.guardarTarifa(nuevaTarifa);

        return this.aLectura(nuevaTarifa);
    }

    private aLectura(tarifa: TarifaRemuneracion): TarifaRemuneracionLectura {
        return {
            id: tarifa.id.valor,
            empresaId: tarifa.empresaId.valor,
            concepto: tarifa.concepto,
            tipoComponente: tarifa.tipoComponente,
            valorUnitario: tarifa.valorUnitario.aObjeto(),
            unidadMedida: tarifa.unidadMedida,
            vigenteDesde: tarifa.vigencia.desde.valor,
            vigenteHasta: tarifa.vigencia.hasta ? tarifa.vigencia.hasta.valor : undefined,
            activo: tarifa.activo,
        };
    }
}
