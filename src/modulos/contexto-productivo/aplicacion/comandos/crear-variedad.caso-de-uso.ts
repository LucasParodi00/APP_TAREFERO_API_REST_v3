import { ContextoSolicitud, GeneradorIdentificadores } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { Variedad } from '../../dominio/agregados/variedad';
import { CodigoVariedad, NombreVariedad } from '../../dominio/objetos-valor';
import { ErrorAccesoDenegado, ErrorCultivoNoEncontrado, ErrorVariedadInvalida } from '../../dominio/errores';
import { RepositorioCultivos } from '../../dominio/repositorios/repositorio-cultivos';
import { RepositorioVariedades } from '../../dominio/repositorios/repositorio-variedades';
import { VariedadResumenLectura } from '../modelos-lectura/variedad.lectura';

export interface ParametrosCrearVariedad {
    contexto: ContextoSolicitud;
    cultivoId: string;
    codigo: string;
    nombre: string;
    descripcion?: string | null;
}

export class CrearVariedadCasoDeUso {
    constructor(
        private readonly repoCultivos: RepositorioCultivos,
        private readonly repoVariedades: RepositorioVariedades,
        private readonly generadorIdentificadores: GeneradorIdentificadores,
    ) {}

    public async ejecutar(params: ParametrosCrearVariedad): Promise<VariedadResumenLectura> {
        const { contexto, cultivoId, codigo, nombre, descripcion } = params;

        if (!contexto?.permisos?.includes('CUL-UC-001') && !contexto?.roles?.includes('SUPER_ADMINISTRADOR')) {
            throw new ErrorAccesoDenegado('El actor no posee permiso CUL-UC-001 para crear variedades.');
        }

        const cultivoIdVo = new IdentificadorUuid(cultivoId);
        const cultivo = await this.repoCultivos.buscarPorId(cultivoIdVo);
        if (!cultivo) {
            throw new ErrorCultivoNoEncontrado(`No se encontró el cultivo con id "${cultivoId}".`);
        }

        const codigoVo = CodigoVariedad.crear(codigo);
        const nombreVo = NombreVariedad.crear(nombre);

        const existentePorCodigo = await this.repoVariedades.buscarPorCodigo(cultivoIdVo, codigoVo);
        if (existentePorCodigo) {
            throw new ErrorVariedadInvalida(`Ya existe una variedad con el código "${codigoVo.valor}" para este cultivo.`);
        }

        const existentePorNombre = await this.repoVariedades.buscarPorNombreNormalizado(cultivoIdVo, nombreVo.normalizar());
        if (existentePorNombre) {
            throw new ErrorVariedadInvalida(`Ya existe una variedad con el nombre "${nombreVo.normalizar()}" para este cultivo.`);
        }

        const id = new IdentificadorUuid(this.generadorIdentificadores.generar());
        const variedad = Variedad.crear({
            id,
            cultivoId: cultivoIdVo,
            codigo: codigoVo,
            nombre: nombreVo,
            descripcion,
        });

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
