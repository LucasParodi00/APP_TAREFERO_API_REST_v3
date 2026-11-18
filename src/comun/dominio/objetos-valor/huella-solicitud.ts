import { createHash } from 'node:crypto';

export interface ParametrosCalculoHuella {
    metodo: string;
    ruta: string;
    cuerpo?: unknown;
    parametros?: Record<string, unknown>;
}

export class HuellaSolicitud {
    readonly valor: string;

    constructor(valor: string) {
        this.valor = valor;
    }

    static calcular(parametros: ParametrosCalculoHuella): HuellaSolicitud {
        const metodoCanónico = (parametros.metodo || 'POST').trim().toUpperCase();
        const rutaCanónica = (parametros.ruta || '/').trim();
        const cuerpoCanónico = HuellaSolicitud.serializarCanonicamente(parametros.cuerpo);
        const paramsCanónicos = HuellaSolicitud.serializarCanonicamente(parametros.parametros);

        const cadenaCanonica = `${metodoCanónico}|${rutaCanónica}|${paramsCanónicos}|${cuerpoCanónico}`;

        const hash = createHash('sha256').update(cadenaCanonica, 'utf8').digest('hex');
        return new HuellaSolicitud(hash);
    }

    private static serializarCanonicamente(obj: unknown): string {
        if (obj === undefined || obj === null) {
            return '';
        }

        const normalizado = HuellaSolicitud.normalizarValor(obj);
        return JSON.stringify(normalizado);
    }

    private static normalizarValor(val: unknown): unknown {
        if (val === null || typeof val !== 'object') {
            return val;
        }

        if (Array.isArray(val)) {
            return val.map((item) => HuellaSolicitud.normalizarValor(item));
        }

        // Objeto: ordenar llaves alfabéticamente
        const obj = val as Record<string, unknown>;
        const clavesOrdenadas = Object.keys(obj).sort();
        const resultado: Record<string, unknown> = {};

        for (const clave of clavesOrdenadas) {
            resultado[clave] = HuellaSolicitud.normalizarValor(obj[clave]);
        }

        return resultado;
    }

    esIgualA(otra: HuellaSolicitud): boolean {
        return this.valor === otra.valor;
    }

    toString(): string {
        return this.valor;
    }
}
