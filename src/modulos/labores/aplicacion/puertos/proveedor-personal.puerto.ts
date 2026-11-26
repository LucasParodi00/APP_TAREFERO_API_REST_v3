export const TOKEN_PROVEEDOR_PERSONAL = Symbol('TOKEN_PROVEEDOR_PERSONAL');

export interface ProveedorPersonalPuerto {
    validarEmpleadoActivo(empresaId: string, empleadoId: string): Promise<boolean>;
    validarCuadrillaActiva(empresaId: string, cuadrillaId: string): Promise<boolean>;
}
