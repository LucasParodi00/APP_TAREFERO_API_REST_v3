import { ErrorCampoPerfilInvalido } from '../errores';

export interface ValidacionTextoConfig {
    longitudMinima?: number;
    longitudMaxima?: number;
    patronRegex?: string;
}

export interface ValidacionNumeroConfig {
    valorMinimo?: number;
    valorMaximo?: number;
}

export interface ValidacionSeleccionConfig {
    opcionesPermitidas: string[];
}

export type ConfiguracionValidacion =
    ValidacionTextoConfig | ValidacionNumeroConfig | ValidacionSeleccionConfig | Record<string, unknown>;

export class ValidacionCampoPerfil {
    private constructor(private readonly _configuracion: ConfiguracionValidacion) {}

    public static validarSeguridad(cadena: string): void {
        const patronesPeligrosos = [
            /<script\b[^>]*>/i,
            /javascript:/i,
            /\beval\s*\(/i,
            /\bfunction\s*\(/i,
            /\bsetTimeout\s*\(/i,
            /\bsetInterval\s*\(/i,
            /\bexec\s*\(/i,
        ];

        for (const patron of patronesPeligrosos) {
            if (patron.test(cadena)) {
                throw new ErrorCampoPerfilInvalido(
                    'La configuración de validación no puede contener fórmulas ni código ejecutable.',
                );
            }
        }
    }

    public static paraTexto(config: ValidacionTextoConfig): ValidacionCampoPerfil {
        if (config.patronRegex) {
            this.validarSeguridad(config.patronRegex);
        }
        if (config.longitudMinima !== undefined && config.longitudMaxima !== undefined) {
            if (config.longitudMinima > config.longitudMaxima) {
                throw new ErrorCampoPerfilInvalido('La longitud mínima no puede superar la longitud máxima.');
            }
        }
        return new ValidacionCampoPerfil(config);
    }

    public static paraEntero(config: ValidacionNumeroConfig): ValidacionCampoPerfil {
        if (config.valorMinimo !== undefined && config.valorMaximo !== undefined) {
            if (config.valorMinimo > config.valorMaximo) {
                throw new ErrorCampoPerfilInvalido('El valor mínimo no puede superar el valor máximo.');
            }
        }
        return new ValidacionCampoPerfil(config);
    }

    public static paraDecimal(config: ValidacionNumeroConfig): ValidacionCampoPerfil {
        if (config.valorMinimo !== undefined && config.valorMaximo !== undefined) {
            if (config.valorMinimo > config.valorMaximo) {
                throw new ErrorCampoPerfilInvalido('El valor mínimo no puede superar el valor máximo.');
            }
        }
        return new ValidacionCampoPerfil(config);
    }

    public static paraSeleccion(config: ValidacionSeleccionConfig): ValidacionCampoPerfil {
        if (!config.opcionesPermitidas || !Array.isArray(config.opcionesPermitidas) || config.opcionesPermitidas.length === 0) {
            throw new ErrorCampoPerfilInvalido('La validación de selección debe contener al menos una opción permitida.');
        }
        for (const opt of config.opcionesPermitidas) {
            this.validarSeguridad(opt);
        }
        return new ValidacionCampoPerfil(config);
    }

    public static desdeObjeto(config: unknown): ValidacionCampoPerfil | null {
        if (!config || typeof config !== 'object') {
            return null;
        }
        const json = JSON.stringify(config);
        this.validarSeguridad(json);
        return new ValidacionCampoPerfil(config);
    }

    public obtenerConfiguracion(): ConfiguracionValidacion {
        return { ...this._configuracion };
    }
}
