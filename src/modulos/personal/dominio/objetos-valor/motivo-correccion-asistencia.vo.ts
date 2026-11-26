import { ErrorMotivoCorreccionRequerido } from '../errores';

export class MotivoCorreccionAsistencia {
    private constructor(public readonly valor: string) {}

    public static crear(valor: string): MotivoCorreccionAsistencia {
        if (!valor || valor.trim().length === 0) {
            throw new ErrorMotivoCorreccionRequerido('El motivo de corrección de asistencia no puede estar vacío.');
        }

        const limpio = valor.trim();
        if (limpio.length > 1000) {
            throw new ErrorMotivoCorreccionRequerido('El motivo de corrección no puede superar los 1000 caracteres.');
        }

        return new MotivoCorreccionAsistencia(limpio);
    }
}
