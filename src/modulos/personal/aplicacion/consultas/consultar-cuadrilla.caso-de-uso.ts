import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { ConsultaCuadrillas } from '../puertos/consulta-cuadrillas.puerto';
import {
    ErrorAccesoDenegado,
    ErrorTenantInvalido,
    ErrorCuadrillaNoEncontrada,
    ErrorCapatazNoResponsable,
} from '../../dominio/errores';
import { CuadrillaDetalleLectura } from '../modelos-lectura/cuadrilla-lectura';

export class ConsultarCuadrillaCasoDeUso {
    constructor(private readonly consultaCuadrillas: ConsultaCuadrillas) {}

    async ejecutar(id: string, contexto: ContextoSolicitud): Promise<CuadrillaDetalleLectura> {
        if (!contexto?.permisos?.includes('PER-UC-007') && !contexto?.roles?.includes('ADMIN')) {
            throw new ErrorAccesoDenegado('No posee permiso PER-UC-007 para consultar cuadrillas.');
        }

        if (!contexto?.empresaId) {
            throw new ErrorTenantInvalido('Contexto inválido: empresa no identificada.');
        }

        const detalle = await this.consultaCuadrillas.buscarDetallePorId(contexto.empresaId, id);
        if (!detalle) {
            throw new ErrorCuadrillaNoEncontrada(id);
        }

        // PER-BR-011: Si no es ADMIN, debe ser el Capataz responsable vigente
        if (!contexto.roles?.includes('ADMIN')) {
            const capatazId = contexto.empleadoId || contexto.actorId;
            if (!capatazId || detalle.capatazResponsableId !== capatazId) {
                throw new ErrorCapatazNoResponsable('No posee alcance para consultar esta cuadrilla.');
            }
        }

        return detalle;
    }
}
