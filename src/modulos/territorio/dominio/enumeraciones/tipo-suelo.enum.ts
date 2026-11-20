import { ErrorTipoSueloInvalido } from '../errores';

export enum TipoSuelo {
    ARCILLOSO = 'ARCILLOSO',
    ARENOSO = 'ARENOSO',
    LIMOSO = 'LIMOSO',
    FRANCO = 'FRANCO',
    MIXTO = 'MIXTO',
    OTRO = 'OTRO',
}

export function validarTipoSuelo(valor?: string | null): TipoSuelo | undefined {
    if (valor === undefined || valor === null || valor.trim() === '') {
        return undefined;
    }
    const mayus = valor.trim().toUpperCase();
    if (Object.values(TipoSuelo).includes(mayus as TipoSuelo)) {
        return mayus as TipoSuelo;
    }
    throw new ErrorTipoSueloInvalido();
}
