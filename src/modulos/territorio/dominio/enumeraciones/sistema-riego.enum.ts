import { ErrorSistemaRiegoInvalido } from '../errores';

export enum SistemaRiegoPrincipal {
    SIN_RIEGO = 'SIN_RIEGO',
    GOTEO = 'GOTEO',
    ASPERSION = 'ASPERSION',
    MICROASPERSION = 'MICROASPERSION',
    GRAVEDAD = 'GRAVEDAD',
    OTRO = 'OTRO',
}

export function validarSistemaRiego(valor?: string | null): SistemaRiegoPrincipal | undefined {
    if (valor === undefined || valor === null || valor.trim() === '') {
        return undefined;
    }
    const mayus = valor.trim().toUpperCase();
    if (Object.values(SistemaRiegoPrincipal).includes(mayus as SistemaRiegoPrincipal)) {
        return mayus as SistemaRiegoPrincipal;
    }
    throw new ErrorSistemaRiegoInvalido();
}
