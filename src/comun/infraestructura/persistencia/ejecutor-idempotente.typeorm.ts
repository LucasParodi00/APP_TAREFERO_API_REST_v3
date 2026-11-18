import { DataSource, EntityManager } from 'typeorm';
import {
    EjecutorIdempotente,
    LimpiadorIdempotencia,
    ParametrosEjecucionIdempotente,
    RespuestaEjecucionIdempotente,
} from '../../aplicacion/puertos/ejecutor-idempotente.puerto';
import { UnidadTransaccionalTypeOrm } from './unidad-transaccional.typeorm';
import {
    ClaveIdempotencia,
    ResultadoIdempotente,
    ErrorConflictoIdempotencia,
    ErrorOperacionIdempotenteEnCurso,
} from '../../dominio';
import { GeneradorUuidV7 } from '../adaptadores/generador-uuid-v7';

interface FilaRegistroIdempotencia {
    id: string;
    empresa_id: string | null;
    actor_id: string;
    operacion: string;
    clave: string;
    huella: string;
    estado: string;
    codigo_estado: number | null;
    cuerpo_respuesta: unknown;
    cabeceras_respuesta: Record<string, string> | null;
    creado_en: Date;
    expira_en: Date;
}

export class EjecutorIdempotenteTypeOrm implements EjecutorIdempotente, LimpiadorIdempotencia {
    private readonly generadorId = new GeneradorUuidV7();

    constructor(
        private readonly dataSource: DataSource,
        private readonly unidadTransaccional: UnidadTransaccionalTypeOrm,
    ) {}

    async ejecutar<T>(params: ParametrosEjecucionIdempotente<T>): Promise<RespuestaEjecucionIdempotente<T>> {
        // Si no se proporcionó clave de idempotencia, ejecutar directamente la operación
        if (!params.clave) {
            const datos = await params.operacion();
            return { datos, fueRepetido: false };
        }

        const claveObj = params.clave instanceof ClaveIdempotencia ? params.clave : new ClaveIdempotencia(params.clave);

        return await this.unidadTransaccional.ejecutar(async () => {
            const em = this.unidadTransaccional.obtenerEntityManager();
            const empresaId = params.empresaId ?? null;

            // Bloqueo pesimista sobre la tupla de idempotencia
            const filasRaw: unknown = await em.query(
                `
                SELECT id, empresa_id, actor_id, operacion, clave, huella, estado,
                       codigo_estado, cuerpo_respuesta, cabeceras_respuesta, creado_en, expira_en
                FROM registros_idempotencia
                WHERE (empresa_id = $1 OR (empresa_id IS NULL AND $1 IS NULL))
                  AND actor_id = $2
                  AND operacion = $3
                  AND clave = $4
                FOR UPDATE;
                `,
                [empresaId, params.actorId, params.operacionEstable, claveObj.valor],
            );

            const registrosExistentes = filasRaw as FilaRegistroIdempotencia[];

            if (registrosExistentes.length > 0) {
                const registro = registrosExistentes[0];

                if (registro.huella !== params.huella.valor) {
                    throw new ErrorConflictoIdempotencia(
                        'La clave de idempotencia ya fue utilizada con una carga de solicitud diferente.',
                    );
                }

                if (registro.estado === 'EN_PROCESO') {
                    throw new ErrorOperacionIdempotenteEnCurso('Ya existe una solicitud idéntica en procesamiento simultáneo.');
                }

                if (registro.estado === 'CONFIRMADO') {
                    const resultadoAlmacenado = ResultadoIdempotente.crear({
                        codigoEstado: registro.codigo_estado ?? 200,
                        cuerpo: registro.cuerpo_respuesta,
                        cabeceras: registro.cabeceras_respuesta ?? {},
                        fechaCreacion: new Date(registro.creado_en),
                        fechaExpiracion: new Date(registro.expira_en),
                    });

                    const datos = params.deserializadorRespuesta
                        ? params.deserializadorRespuesta(resultadoAlmacenado)
                        : (resultadoAlmacenado.cuerpo as T);

                    return {
                        datos,
                        fueRepetido: true,
                        resultadoIdempotente: resultadoAlmacenado,
                    };
                }
            }

            // Reserva inicial en estado EN_PROCESO
            const nuevoId = this.generadorId.generar();
            const ahora = new Date();
            const expiraEn = new Date(ahora.getTime() + ResultadoIdempotente.DIAS_RETENCION_MINIMA * 24 * 60 * 60 * 1000);

            await em.query(
                `
                INSERT INTO registros_idempotencia (
                    id, empresa_id, actor_id, operacion, clave, huella, estado, expira_en, creado_en
                ) VALUES ($1, $2, $3, $4, $5, $6, 'EN_PROCESO', $7, $8);
                `,
                [
                    nuevoId,
                    empresaId,
                    params.actorId,
                    params.operacionEstable,
                    claveObj.valor,
                    params.huella.valor,
                    expiraEn,
                    ahora,
                ],
            );

            // Ejecución del callback funcional
            const datos = await params.operacion();

            // Serialización del resultado
            const serializado = params.serializadorRespuesta
                ? params.serializadorRespuesta(datos)
                : { codigoEstado: 200, cuerpo: datos };

            const resultadoIdempotente = ResultadoIdempotente.crear({
                codigoEstado: serializado.codigoEstado ?? 200,
                cuerpo: serializado.cuerpo,
                cabeceras: serializado.cabeceras,
                fechaCreacion: ahora,
                fechaExpiracion: expiraEn,
            });

            // Confirmación atómica
            await em.query(
                `
                UPDATE registros_idempotencia
                SET estado = 'CONFIRMADO',
                    codigo_estado = $1,
                    cuerpo_respuesta = $2,
                    cabeceras_respuesta = $3
                WHERE id = $4;
                `,
                [
                    resultadoIdempotente.codigoEstado,
                    JSON.stringify(resultadoIdempotente.cuerpo),
                    JSON.stringify(resultadoIdempotente.cabeceras),
                    nuevoId,
                ],
            );

            return {
                datos,
                fueRepetido: false,
                resultadoIdempotente,
            };
        });
    }

    async limpiarExpirados(limitePorLote = 1000): Promise<number> {
        const em: EntityManager = this.dataSource.manager;
        const ahora = new Date();

        // Elimina en lotes acotados registros estrictamente CONFIRMADOS y con expira_en superada
        const resultadoRaw: unknown = await em.query(
            `
            WITH eliminados AS (
                DELETE FROM registros_idempotencia
                WHERE id IN (
                    SELECT id FROM registros_idempotencia
                    WHERE estado = 'CONFIRMADO' AND expira_en < $1
                    LIMIT $2
                )
                RETURNING id
            )
            SELECT COUNT(*)::int AS total FROM eliminados;
            `,
            [ahora, limitePorLote],
        );

        const filas = resultadoRaw as Array<{ total: number }>;
        return filas[0]?.total ?? 0;
    }
}
