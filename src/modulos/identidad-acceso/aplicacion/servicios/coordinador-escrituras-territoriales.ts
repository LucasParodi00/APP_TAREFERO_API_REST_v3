import {
    ContextoSolicitud,
    EjecutorIdempotente,
    RespuestaEjecucionIdempotente,
    UnidadTransaccional,
} from '../../../../comun/aplicacion';
import { HuellaSolicitud } from '../../../../comun/dominio';
import { AsignacionTerritorialLectura } from '../puertos/consulta-asignaciones-territoriales.puerto';
import {
    AsignarCapatazAChacra,
    ComandoAsignarCapatazAChacra,
} from '../comandos/asignar-capataz-a-chacra.caso-de-uso';
import {
    InactivarAsignacionTerritorial,
    ComandoInactivarAsignacionTerritorial,
} from '../comandos/inactivar-asignacion-territorial.caso-de-uso';
import {
    ReactivarAsignacionTerritorial,
    ComandoReactivarAsignacionTerritorial,
} from '../comandos/reactivar-asignacion-territorial.caso-de-uso';

export interface ParametrosCoordinadorEscritura<TComando> {
    comando: TComando;
    contexto: ContextoSolicitud;
    claveIdempotencia?: string | null;
    huella: HuellaSolicitud;
}

export class CoordinadorEscriturasTerritoriales {
    constructor(
        private readonly ejecutorIdempotente: EjecutorIdempotente,
        private readonly casoUsoAsignar: AsignarCapatazAChacra,
        private readonly casoUsoInactivar: InactivarAsignacionTerritorial,
        private readonly casoUsoReactivar: ReactivarAsignacionTerritorial,
        private readonly unidadTransaccional?: UnidadTransaccional,
    ) {}

    async asignarCapatazAChacra(
        params: ParametrosCoordinadorEscritura<ComandoAsignarCapatazAChacra>,
    ): Promise<RespuestaEjecucionIdempotente<AsignacionTerritorialLectura>> {
        const ejecutarDentroDeTransaccion = async (): Promise<AsignacionTerritorialLectura> => {
            if (this.unidadTransaccional) {
                return await this.unidadTransaccional.ejecutar(() =>
                    this.casoUsoAsignar.ejecutar(params.comando, params.contexto),
                );
            }
            return await this.casoUsoAsignar.ejecutar(params.comando, params.contexto);
        };

        return await this.ejecutorIdempotente.ejecutar<AsignacionTerritorialLectura>({
            clave: params.claveIdempotencia,
            huella: params.huella,
            operacionEstable: 'asignarCapatazAChacra',
            actorId: params.contexto.actorId,
            empresaId: params.contexto.empresaId,
            operacion: ejecutarDentroDeTransaccion,
            serializadorRespuesta: (resultado) => ({
                codigoEstado: 201,
                cuerpo: resultado,
                cabeceras: {
                    ETag: `"${resultado.version}"`,
                },
            }),
            deserializadorRespuesta: (almacenado) =>
                almacenado.cuerpo as AsignacionTerritorialLectura,
        });
    }

    async inactivarAsignacionTerritorial(
        params: ParametrosCoordinadorEscritura<ComandoInactivarAsignacionTerritorial>,
    ): Promise<RespuestaEjecucionIdempotente<AsignacionTerritorialLectura>> {
        const ejecutarDentroDeTransaccion = async (): Promise<AsignacionTerritorialLectura> => {
            if (this.unidadTransaccional) {
                return await this.unidadTransaccional.ejecutar(() =>
                    this.casoUsoInactivar.ejecutar(params.comando, params.contexto),
                );
            }
            return await this.casoUsoInactivar.ejecutar(params.comando, params.contexto);
        };

        return await this.ejecutorIdempotente.ejecutar<AsignacionTerritorialLectura>({
            clave: params.claveIdempotencia,
            huella: params.huella,
            operacionEstable: 'inactivarAsignacionTerritorial',
            actorId: params.contexto.actorId,
            empresaId: params.contexto.empresaId,
            operacion: ejecutarDentroDeTransaccion,
            serializadorRespuesta: (resultado) => ({
                codigoEstado: 200,
                cuerpo: resultado,
                cabeceras: {
                    ETag: `"${resultado.version}"`,
                },
            }),
            deserializadorRespuesta: (almacenado) =>
                almacenado.cuerpo as AsignacionTerritorialLectura,
        });
    }

    async reactivarAsignacionTerritorial(
        params: ParametrosCoordinadorEscritura<ComandoReactivarAsignacionTerritorial>,
    ): Promise<RespuestaEjecucionIdempotente<AsignacionTerritorialLectura>> {
        const ejecutarDentroDeTransaccion = async (): Promise<AsignacionTerritorialLectura> => {
            if (this.unidadTransaccional) {
                return await this.unidadTransaccional.ejecutar(() =>
                    this.casoUsoReactivar.ejecutar(params.comando, params.contexto),
                );
            }
            return await this.casoUsoReactivar.ejecutar(params.comando, params.contexto);
        };

        return await this.ejecutorIdempotente.ejecutar<AsignacionTerritorialLectura>({
            clave: params.claveIdempotencia,
            huella: params.huella,
            operacionEstable: 'reactivarAsignacionTerritorial',
            actorId: params.contexto.actorId,
            empresaId: params.contexto.empresaId,
            operacion: ejecutarDentroDeTransaccion,
            serializadorRespuesta: (resultado) => ({
                codigoEstado: 200,
                cuerpo: resultado,
                cabeceras: {
                    ETag: `"${resultado.version}"`,
                },
            }),
            deserializadorRespuesta: (almacenado) =>
                almacenado.cuerpo as AsignacionTerritorialLectura,
        });
    }
}
