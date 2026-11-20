import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { ErrorAccesoDenegado, ErrorEstadoFenologicoNoEncontrado } from '../../dominio/errores';
import { RepositorioEstadosFenologicos } from '../../dominio/repositorios/repositorio-estados-fenologicos';
import { EstadoFenologicoLectura } from '../modelos-lectura/estado-fenologico.lectura';

export interface ParametrosInactivarEstadoFenologico {
    contexto: ContextoSolicitud;
    id: string;
}

export class InactivarEstadoFenologicoCasoDeUso {
    constructor(private readonly repoEstados: RepositorioEstadosFenologicos) {}

    public async ejecutar(params: ParametrosInactivarEstadoFenologico): Promise<EstadoFenologicoLectura> {
        const { contexto, id } = params;

        const esSuperAdmin = contexto?.roles?.includes('SUPER_ADMINISTRADOR');
        if (!contexto?.permisos?.includes('CUL-UC-013') && !esSuperAdmin) {
            throw new ErrorAccesoDenegado('El actor no posee permiso CUL-UC-013.');
        }

        const idVo = new IdentificadorUuid(id);
        const estado = await this.repoEstados.buscarPorId(idVo);
        if (!estado) {
            throw new ErrorEstadoFenologicoNoEncontrado(`No se encontró el estado fenológico con id "${id}".`);
        }

        if (!esSuperAdmin && contexto?.empresaId !== estado.empresaId.valor) {
            throw new ErrorAccesoDenegado('No se permite inactivar estados fenológicos de otra empresa.');
        }

        estado.inactivar();
        await this.repoEstados.guardar(estado);

        return {
            id: estado.id.valor,
            empresaId: estado.empresaId.valor,
            cultivoId: estado.cultivoId.valor,
            codigo: estado.codigo.valor,
            nombre: estado.nombre,
            descripcion: estado.descripcion,
            orden: estado.orden.valor,
            estado: estado.estado,
        };
    }
}
