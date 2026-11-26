import { Inject, Injectable } from '@nestjs/common';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { ErrorAccesoDenegado, ErrorEmpresaInconsistente } from '../../dominio';
import type { ConsultaHistorialFenologicoPuerto, ProveedorContextoProductivoPuerto } from '../puertos';
import { TOKEN_CONSULTA_HISTORIAL_FENOLOGICO, TOKEN_PROVEEDOR_CONTEXTO_PRODUCTIVO } from '../puertos';
import type { EvolucionFenologicaLectura } from '../modelos-lectura';

@Injectable()
export class ConsultarEvolucionFenologicaCasoDeUso {
    constructor(
        @Inject(TOKEN_CONSULTA_HISTORIAL_FENOLOGICO)
        private readonly consultaHistorial: ConsultaHistorialFenologicoPuerto,
        @Inject(TOKEN_PROVEEDOR_CONTEXTO_PRODUCTIVO)
        private readonly proveedorContextoProductivo: ProveedorContextoProductivoPuerto,
    ) {}

    async ejecutar(implantacionId: string, contexto: ContextoSolicitud): Promise<EvolucionFenologicaLectura> {
        this.verificarPermiso(contexto);
        const empresaId = contexto.empresaId!;

        const implantacionValida = await this.proveedorContextoProductivo.validarImplantacionPerteneceAEmpresa(
            empresaId,
            implantacionId,
        );
        if (!implantacionValida) {
            throw new ErrorEmpresaInconsistente('La implantación no existe o pertenece a otra empresa.');
        }

        return this.consultaHistorial.consultarEvolucion(empresaId, implantacionId);
    }

    private verificarPermiso(contexto: ContextoSolicitud): void {
        const tienePermiso =
            contexto?.permisos?.includes('OBS-UC-005') ||
            contexto?.roles?.includes('ADMINISTRADOR') ||
            contexto?.roles?.includes('CAPATAZ');
        if (!tienePermiso) {
            throw new ErrorAccesoDenegado('No posee permisos para consultar la evolución fenológica (OBS-UC-005).');
        }
        if (!contexto?.empresaId) {
            throw new ErrorAccesoDenegado('Se requiere contexto de empresa cliente para operar.');
        }
    }
}
