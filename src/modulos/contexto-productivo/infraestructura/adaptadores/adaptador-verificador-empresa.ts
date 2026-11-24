import { VerificadorEmpresa } from '../../aplicacion/puertos/verificador-empresa.puerto';
import { ResolvedorEmpresaPublico } from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';

export class AdaptadorVerificadorEmpresa implements VerificadorEmpresa {
    constructor(private readonly resolvedorEmpresa: ResolvedorEmpresaPublico) {}

    public async verificarEmpresaActiva(empresaId: string): Promise<boolean> {
        const empresa = await this.resolvedorEmpresa.resolverPorId(empresaId);
        return empresa !== null && empresa.estado === 'ACTIVA';
    }
}
