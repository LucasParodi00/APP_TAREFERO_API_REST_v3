import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { NombreCultivo } from '../../dominio/objetos-valor';
import { ErrorAccesoDenegado, ErrorCultivoDuplicado, ErrorCultivoNoEncontrado } from '../../dominio/errores';
import { RepositorioCultivos } from '../../dominio/repositorios/repositorio-cultivos';
import { CultivoDetalleLectura } from '../modelos-lectura/cultivo.lectura';

export interface ParametrosModificarCultivo {
    contexto: ContextoSolicitud;
    id: string;
    nombre?: string;
    descripcion?: string | null;
}

export class ModificarCultivoCasoDeUso {
    constructor(private readonly repoCultivos: RepositorioCultivos) {}

    public async ejecutar(params: ParametrosModificarCultivo): Promise<CultivoDetalleLectura> {
        const { contexto, id, nombre, descripcion } = params;

        if (!contexto?.permisos?.includes('CUL-UC-001') && !contexto?.roles?.includes('SUPER_ADMINISTRADOR')) {
            throw new ErrorAccesoDenegado('El actor no posee permiso CUL-UC-001 para modificar cultivos.');
        }

        const cultivoId = new IdentificadorUuid(id);
        const cultivo = await this.repoCultivos.buscarPorId(cultivoId);
        if (!cultivo) {
            throw new ErrorCultivoNoEncontrado(`No se encontró el cultivo con id "${id}".`);
        }

        let nuevoNombreVo: NombreCultivo | undefined;
        if (nombre !== undefined) {
            const vo = NombreCultivo.crear(nombre);
            if (vo.normalizar() !== cultivo.nombre.normalizar()) {
                const existentePorNombre = await this.repoCultivos.buscarPorNombreNormalizado(vo.normalizar());
                if (existentePorNombre && !existentePorNombre.id.equals(cultivo.id)) {
                    throw new ErrorCultivoDuplicado(`Ya existe un cultivo con el nombre normalizado "${vo.normalizar()}".`);
                }
            }
            nuevoNombreVo = vo;
        }

        cultivo.modificar({
            nombre: nuevoNombreVo,
            descripcion,
        });

        await this.repoCultivos.guardar(cultivo);

        return {
            id: cultivo.id.valor,
            codigo: cultivo.codigo.valor,
            nombre: cultivo.nombre.valor,
            descripcion: cultivo.descripcion,
            estado: cultivo.estado,
            fechaCreacion: cultivo.fechaCreacion.toISOString(),
            fechaActualizacion: cultivo.fechaActualizacion.toISOString(),
        };
    }
}
