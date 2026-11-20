import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { ErrorAccesoDenegado, ErrorCultivoNoEncontrado } from '../../dominio/errores';
import { RepositorioCultivos } from '../../dominio/repositorios/repositorio-cultivos';
import { CultivoResumenLectura } from '../modelos-lectura/cultivo.lectura';

export interface ParametrosInactivarCultivo {
    contexto: ContextoSolicitud;
    id: string;
}

export class InactivarCultivoCasoDeUso {
    constructor(private readonly repoCultivos: RepositorioCultivos) {}

    public async ejecutar(params: ParametrosInactivarCultivo): Promise<CultivoResumenLectura> {
        const { contexto, id } = params;

        if (!contexto?.permisos?.includes('CUL-UC-001') && !contexto?.roles?.includes('SUPER_ADMINISTRADOR')) {
            throw new ErrorAccesoDenegado('El actor no posee permiso CUL-UC-001 para inactivar cultivos.');
        }

        const cultivoId = new IdentificadorUuid(id);
        const cultivo = await this.repoCultivos.buscarPorId(cultivoId);
        if (!cultivo) {
            throw new ErrorCultivoNoEncontrado(`No se encontró el cultivo con id "${id}".`);
        }

        cultivo.inactivar();
        await this.repoCultivos.guardar(cultivo);

        return {
            id: cultivo.id.valor,
            codigo: cultivo.codigo.valor,
            nombre: cultivo.nombre.valor,
            estado: cultivo.estado,
        };
    }
}
