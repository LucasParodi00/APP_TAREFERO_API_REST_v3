import { VerificadorCupoEmpleados } from '../../aplicacion/puertos';

export class AdaptadorVerificadorCupo implements VerificadorCupoEmpleados {
    private readonly cuposPorEmpresa: Map<string, number> = new Map();

    constructor(private readonly cupoPredeterminado: number = 100) {}

    configurarCupo(empresaId: string, cupo: number): void {
        this.cuposPorEmpresa.set(empresaId, cupo);
    }

    verificarCupoDisponible(empresaId: string, activosActuales: number): Promise<boolean> {
        const limite = this.cuposPorEmpresa.get(empresaId) ?? this.cupoPredeterminado;
        return Promise.resolve(activosActuales < limite);
    }
}
