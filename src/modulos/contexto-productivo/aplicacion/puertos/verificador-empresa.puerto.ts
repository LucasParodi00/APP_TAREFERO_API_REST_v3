export const TOKEN_VERIFICADOR_EMPRESA = Symbol('TOKEN_VERIFICADOR_EMPRESA');

export interface VerificadorEmpresa {
    verificarEmpresaActiva(empresaId: string): Promise<boolean>;
}
