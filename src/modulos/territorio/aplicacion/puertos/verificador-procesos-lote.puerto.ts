export const TOKEN_VERIFICADOR_PROCESOS_CULTIVO = Symbol('VerificadorProcesosCultivo');
export const TOKEN_VERIFICADOR_PROCESOS_LABORES = Symbol('VerificadorProcesosLabores');

export interface VerificadorProcesosCultivo {
    tieneImplantacionesActivas(loteId: string, empresaId: string): Promise<boolean>;
}

export interface VerificadorProcesosLabores {
    tieneOperacionesPendientes(loteId: string, empresaId: string): Promise<boolean>;
}
