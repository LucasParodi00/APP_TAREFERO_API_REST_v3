export const VALIDADOR_EMPLEADO_COSECHA = Symbol('VALIDADOR_EMPLEADO_COSECHA');

export interface ValidadorEmpleadoCosechaPuerto {
    verificarEmpleadoActivo(empresaId: string, empleadoId: string): Promise<boolean>;
}
