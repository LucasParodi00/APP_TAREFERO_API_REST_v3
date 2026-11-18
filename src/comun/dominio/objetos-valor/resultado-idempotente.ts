export interface PropiedadesResultadoIdempotente {
    codigoEstado: number;
    cuerpo?: unknown;
    cabeceras?: Record<string, string>;
    fechaCreacion?: Date;
    fechaExpiracion?: Date;
}

export class ResultadoIdempotente {
    readonly codigoEstado: number;
    readonly cuerpo: unknown;
    readonly cabeceras: Record<string, string>;
    readonly fechaCreacion: Date;
    readonly fechaExpiracion: Date;

    public static readonly DIAS_RETENCION_MINIMA = 180;

    private constructor(props: {
        codigoEstado: number;
        cuerpo: unknown;
        cabeceras: Record<string, string>;
        fechaCreacion: Date;
        fechaExpiracion: Date;
    }) {
        this.codigoEstado = props.codigoEstado;
        this.cuerpo = props.cuerpo;
        this.cabeceras = Object.freeze({ ...props.cabeceras });
        this.fechaCreacion = props.fechaCreacion;
        this.fechaExpiracion = props.fechaExpiracion;
    }

    static crear(props: PropiedadesResultadoIdempotente): ResultadoIdempotente {
        if (typeof props.codigoEstado !== 'number' || props.codigoEstado < 100 || props.codigoEstado > 599) {
            throw new Error(`El código de estado HTTP ${props.codigoEstado} no es válido.`);
        }

        const ahora = props.fechaCreacion ?? new Date();
        const expiracionDefault = new Date(ahora.getTime() + ResultadoIdempotente.DIAS_RETENCION_MINIMA * 24 * 60 * 60 * 1000);
        const expiracion = props.fechaExpiracion ?? expiracionDefault;

        // Normalizar cabeceras a minúsculas
        const cabecerasNormalizadas: Record<string, string> = {};
        if (props.cabeceras) {
            for (const [clave, valor] of Object.entries(props.cabeceras)) {
                cabecerasNormalizadas[clave.toLowerCase()] = String(valor);
            }
        }

        return new ResultadoIdempotente({
            codigoEstado: props.codigoEstado,
            cuerpo: props.cuerpo ?? null,
            cabeceras: cabecerasNormalizadas,
            fechaCreacion: ahora,
            fechaExpiracion: expiracion,
        });
    }
}
