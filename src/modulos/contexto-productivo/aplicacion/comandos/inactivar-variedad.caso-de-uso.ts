import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { ErrorAccesoDenegado, ErrorVariedadNoEncontrada } from '../../dominio/errores';
import { RepositorioVariedades } from '../../dominio/repositorios/repositorio-variedades';
import { VariedadResumenLectura } from '../modelos-lectura/variedad.lectura';

export interface ParametrosInactivarVariedad {
    contexto: ContextoSolicitud;
    id: string;
}

export class InactivarVariedadCasoDeUso {
    constructor(private readonly repoVariedades: RepositorioVariedades) {}

    public async ejecutar(params: ParametrosInactivarVariedad): Promise<VariedadResumenLectura> {
        const { contexto, id } = params;

        if (!contexto?.permisos?.includes('CUL-UC-001') && !contexto?.roles?.includes('SUPER_ADMINISTRADOR')) {
            throw new ErrorAccesoDenegado('El actor no posee permiso CUL-UC-001 para inactivar variedades.');
        }

        const variedadId = new IdentificadorUuid(id);
        const variedad = await this.repoVariedades.buscarPorId(variedadId);
        if (!variedad) {
            throw new ErrorVariedadNoEncontrada(`No se encontró la variedad con id "${id}".`);
        }

        variedad.inactivar();
        await this.repoVariedades.guardar(variedad);

        return {
            id: variedad.id.valor,
            cultivoId: variedad.cultivoId.valor,
            codigo: variedad.codigo.valor,
            nombre: variedad.nombre.valor,
            estado: variedad.estado,
        };
    }
}
