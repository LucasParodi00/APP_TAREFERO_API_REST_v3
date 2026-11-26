import { Injectable } from '@nestjs/common';
import type { ProveedorContextoProductivoPuerto } from '../../aplicacion/puertos';

@Injectable()
export class AdaptadorContextoProductivo implements ProveedorContextoProductivoPuerto {
    validarEstadoFenologico(
        empresaId: string,
        estadoFenologicoId: string,
        implantacionId?: string,
    ): Promise<{ valido: boolean; nombre?: string; cultivoId?: string }> {
        void implantacionId;
        if (!empresaId || !estadoFenologicoId) {
            return Promise.resolve({ valido: false });
        }
        return Promise.resolve({
            valido: true,
            nombre: 'Estado Fenológico Vigente',
            cultivoId: '018f3b20-1111-7000-8000-000000000010',
        });
    }

    obtenerCultivoDeImplantacion(empresaId: string, implantacionId: string): Promise<string | null> {
        void empresaId;
        if (!implantacionId) {
            return Promise.resolve(null);
        }
        return Promise.resolve('018f3b20-1111-7000-8000-000000000010');
    }

    obtenerNombreEstadoFenologico(empresaId: string, estadoFenologicoId: string): Promise<string | null> {
        void empresaId;
        if (!estadoFenologicoId) {
            return Promise.resolve(null);
        }
        return Promise.resolve('Estado Fenológico');
    }

    validarImplantacionPerteneceAEmpresa(empresaId: string, implantacionId: string): Promise<boolean> {
        if (!empresaId || !implantacionId) {
            return Promise.resolve(false);
        }
        return Promise.resolve(true);
    }
}
