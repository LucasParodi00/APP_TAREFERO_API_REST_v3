import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { ConsultaCuadrillas } from '../puertos/consulta-cuadrillas.puerto';
import {
    ErrorAccesoDenegado,
    ErrorTenantInvalido,
    ErrorCuadrillaNoEncontrada,
    ErrorCapatazNoResponsable,
} from '../../dominio/errores';
import { ComposicionCuadrillaLectura } from '../modelos-lectura/cuadrilla-lectura';

export class ConsultarComposicionCuadrillaCasoDeUso {
    constructor(private readonly consultaCuadrillas: ConsultaCuadrillas) {}

    async ejecutar(id: string, contexto: ContextoSolicitud): Promise<ComposicionCuadrillaLectura> {
        if (!contexto?.permisos?.includes('PER-UC-007') && !contexto?.roles?.includes('ADMIN')) {
            throw new ErrorAccesoDenegado('No posee permiso PER-UC-007 para consultar la composición de la cuadrilla.');
        }

        if (!contexto?.empresaId) {
            throw new ErrorTenantInvalido('Contexto inválido: empresa no identificada.');
        }

        const composicion = await this.consultaCuadrillas.obtenerComposicion(contexto.empresaId, id);
        if (!composicion) {
            throw new ErrorCuadrillaNoEncontrada(id);
        }

        // PER-BR-011: Si no es ADMIN, debe ser el Capataz responsable vigente
        const esAdmin = contexto.roles?.includes('ADMIN') ?? false;
        if (!esAdmin) {
            const capatazId = contexto.empleadoId || contexto.actorId;
            if (!capatazId || composicion.capatazResponsableId !== capatazId) {
                throw new ErrorCapatazNoResponsable('No posee alcance para consultar la composición de esta cuadrilla.');
            }
        }

        // PER-BR-021: Minimización de datos sensibles. Teléfono solo para ADMIN o permisos especiales.
        const tieneAccesoDatosSensibles = esAdmin || contexto.permisos?.includes('PER-VER-DATOS-SENSIBLES');

        const integrantesMinimizados = composicion.integrantes.map((i) => ({
            ...i,
            telefono: tieneAccesoDatosSensibles ? i.telefono : undefined,
        }));

        return {
            ...composicion,
            integrantes: integrantesMinimizados,
        };
    }
}
