import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { NombreVariedad } from '../../dominio/objetos-valor';
import { ErrorAccesoDenegado, ErrorVariedadInvalida, ErrorVariedadNoEncontrada } from '../../dominio/errores';
import { RepositorioVariedades } from '../../dominio/repositorios/repositorio-variedades';
import { VariedadDetalleLectura } from '../modelos-lectura/variedad.lectura';

export interface ParametrosModificarVariedad {
    contexto: ContextoSolicitud;
    id: string;
    nombre?: string;
    descripcion?: string | null;
}

export class ModificarVariedadCasoDeUso {
    constructor(private readonly repoVariedades: RepositorioVariedades) {}

    public async ejecutar(params: ParametrosModificarVariedad): Promise<VariedadDetalleLectura> {
        const { contexto, id, nombre, descripcion } = params;

        if (!contexto?.permisos?.includes('CUL-UC-001') && !contexto?.roles?.includes('SUPER_ADMINISTRADOR')) {
            throw new ErrorAccesoDenegado('El actor no posee permiso CUL-UC-001 para modificar variedades.');
        }

        const variedadId = new IdentificadorUuid(id);
        const variedad = await this.repoVariedades.buscarPorId(variedadId);
        if (!variedad) {
            throw new ErrorVariedadNoEncontrada(`No se encontró la variedad con id "${id}".`);
        }

        let nuevoNombreVo: NombreVariedad | undefined;
        if (nombre !== undefined) {
            const vo = NombreVariedad.crear(nombre);
            if (vo.normalizar() !== variedad.nombre.normalizar()) {
                const existentePorNombre = await this.repoVariedades.buscarPorNombreNormalizado(
                    variedad.cultivoId,
                    vo.normalizar(),
                );
                if (existentePorNombre && !existentePorNombre.id.equals(variedad.id)) {
                    throw new ErrorVariedadInvalida(
                        `Ya existe una variedad con el nombre normalizado "${vo.normalizar()}" para este cultivo.`,
                    );
                }
            }
            nuevoNombreVo = vo;
        }

        variedad.modificar({
            nombre: nuevoNombreVo,
            descripcion,
        });

        await this.repoVariedades.guardar(variedad);

        return {
            id: variedad.id.valor,
            cultivoId: variedad.cultivoId.valor,
            codigo: variedad.codigo.valor,
            nombre: variedad.nombre.valor,
            descripcion: variedad.descripcion,
            estado: variedad.estado,
            fechaCreacion: variedad.fechaCreacion.toISOString(),
            fechaActualizacion: variedad.fechaActualizacion.toISOString(),
        };
    }
}
