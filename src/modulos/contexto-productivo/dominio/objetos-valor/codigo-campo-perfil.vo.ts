import { ErrorCampoPerfilInvalido } from '../errores';

export class CodigoCampoPerfil {
    private constructor(private readonly _valor: string) {}

    public static crear(raw: string): CodigoCampoPerfil {
        if (!raw || typeof raw !== 'string') {
            throw new ErrorCampoPerfilInvalido('El código de campo de perfil es obligatorio.');
        }

        const limpio = raw.trim().toUpperCase();

        if (limpio.length === 0 || limpio.length > 100) {
            throw new ErrorCampoPerfilInvalido('El código de campo de perfil debe tener entre 1 y 100 caracteres.');
        }

        return new CodigoCampoPerfil(limpio);
    }

    public get valor(): string {
        return this._valor;
    }

    public equals(otro: CodigoCampoPerfil): boolean {
        return otro ? this._valor === otro.valor : false;
    }
}
