import { CoordinadorAccesoEmpleado, ResultadoHabilitarAcceso } from '../../aplicacion/puertos';

export interface ClienteAccesoEmpleado {
    habilitar(params: { empresaId: string; empleadoId: string; rol: string; correo: string }): Promise<ResultadoHabilitarAcceso>;

    suspender(params: { empresaId: string; empleadoId: string; motivo: string }): Promise<void>;

    revocar(params: { empresaId: string; empleadoId: string }): Promise<void>;
}

export class AdaptadorCoordinadorAcceso implements CoordinadorAccesoEmpleado {
    constructor(private readonly clienteAcc?: ClienteAccesoEmpleado) {}

    async habilitarAcceso(params: {
        empresaId: string;
        empleadoId: string;
        rol: string;
        correo: string;
    }): Promise<ResultadoHabilitarAcceso> {
        if (this.clienteAcc) {
            return this.clienteAcc.habilitar(params);
        }
        return {
            cuentaId: `cuenta-generada-${params.empleadoId}`,
            usuarioId: `usuario-generado-${params.empleadoId}`,
            rol: params.rol,
            estado: 'ACTIVA',
        };
    }

    async suspenderYRevocarAcceso(params: { empresaId: string; empleadoId: string; motivo: string }): Promise<void> {
        if (this.clienteAcc) {
            await this.clienteAcc.suspender(params);
        }
    }

    async revocarAcceso(params: { empresaId: string; empleadoId: string }): Promise<void> {
        if (this.clienteAcc) {
            await this.clienteAcc.revocar(params);
        }
    }
}
