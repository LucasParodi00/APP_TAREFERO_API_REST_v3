import { ValidadorArchivoPrivado } from '../../aplicacion/puertos';

export class AdaptadorValidadorArchivo implements ValidadorArchivoPrivado {
    private readonly archivosPorEmpresa: Map<string, Set<string>> = new Map();

    registrarArchivo(empresaId: string, archivoId: string): void {
        let conjunto = this.archivosPorEmpresa.get(empresaId);
        if (!conjunto) {
            conjunto = new Set<string>();
            this.archivosPorEmpresa.set(empresaId, conjunto);
        }
        conjunto.add(archivoId);
    }

    validarArchivoPerteneceAEmpresa(empresaId: string, archivoId: string): Promise<boolean> {
        const conjunto = this.archivosPorEmpresa.get(empresaId);
        if (!conjunto) {
            return Promise.resolve(false);
        }
        return Promise.resolve(conjunto.has(archivoId));
    }
}
