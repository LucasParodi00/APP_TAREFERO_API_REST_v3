import { ContextoSolicitud, GeneradorIdentificadores } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { Cultivo } from '../../dominio/agregados/cultivo';
import { CodigoCultivo, NombreCultivo } from '../../dominio/objetos-valor';
import { ErrorAccesoDenegado, ErrorCultivoDuplicado } from '../../dominio/errores';
import { RepositorioCultivos } from '../../dominio/repositorios/repositorio-cultivos';
import { CultivoResumenLectura } from '../modelos-lectura/cultivo.lectura';

export interface ParametrosCrearCultivo {
    contexto: ContextoSolicitud;
    codigo: string;
    nombre: string;
    descripcion?: string | null;
}

export class CrearCultivoCasoDeUso {
    constructor(
        private readonly repoCultivos: RepositorioCultivos,
        private readonly generadorIdentificadores: GeneradorIdentificadores,
    ) {}

    public async ejecutar(params: ParametrosCrearCultivo): Promise<CultivoResumenLectura> {
        const { contexto, codigo, nombre, descripcion } = params;

        if (!contexto?.permisos?.includes('CUL-UC-001') && !contexto?.roles?.includes('SUPER_ADMINISTRADOR')) {
            throw new ErrorAccesoDenegado('El actor no posee permiso CUL-UC-001 para crear cultivos.');
        }

        const codigoVo = CodigoCultivo.crear(codigo);
        const nombreVo = NombreCultivo.crear(nombre);

        // CUL-BR-001: unicidad de código y nombre normalizado
        const existentePorCodigo = await this.repoCultivos.buscarPorCodigo(codigoVo);
        if (existentePorCodigo) {
            throw new ErrorCultivoDuplicado(`Ya existe un cultivo con el código "${codigoVo.valor}".`);
        }

        const existentePorNombre = await this.repoCultivos.buscarPorNombreNormalizado(nombreVo.normalizar());
        if (existentePorNombre) {
            throw new ErrorCultivoDuplicado(`Ya existe un cultivo con el nombre normalizado "${nombreVo.normalizar()}".`);
        }

        const id = new IdentificadorUuid(this.generadorIdentificadores.generar());
        const cultivo = Cultivo.crear({
            id,
            codigo: codigoVo,
            nombre: nombreVo,
            descripcion,
        });

        await this.repoCultivos.guardar(cultivo);

        return {
            id: cultivo.id.valor,
            codigo: cultivo.codigo.valor,
            nombre: cultivo.nombre.valor,
            estado: cultivo.estado,
        };
    }
}
