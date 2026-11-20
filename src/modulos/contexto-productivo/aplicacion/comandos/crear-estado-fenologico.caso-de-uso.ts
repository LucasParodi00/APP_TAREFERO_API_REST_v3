import { ContextoSolicitud, GeneradorIdentificadores } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { EstadoFenologicoEntidad } from '../../dominio/enumeraciones';
import { EstadoFenologico } from '../../dominio/agregados/estado-fenologico';
import { CodigoEstadoFenologico, OrdenEstadoFenologico } from '../../dominio/objetos-valor';
import {
    ErrorAccesoDenegado,
    ErrorCultivoNoHabilitado,
    ErrorEstadoFenologicoInvalido,
    ErrorOrdenFenologicoInvalido,
} from '../../dominio/errores';
import { RepositorioHabilitacionesCultivo } from '../../dominio/repositorios/repositorio-habilitaciones-cultivo';
import { RepositorioEstadosFenologicos } from '../../dominio/repositorios/repositorio-estados-fenologicos';
import { VerificadorEmpresa } from '../puertos/verificador-empresa.puerto';
import { EstadoFenologicoLectura } from '../modelos-lectura/estado-fenologico.lectura';

export interface ParametrosCrearEstadoFenologico {
    contexto: ContextoSolicitud;
    empresaId: string;
    cultivoId: string;
    codigo: string;
    nombre: string;
    orden: number;
    descripcion?: string | null;
}

export class CrearEstadoFenologicoCasoDeUso {
    constructor(
        private readonly repoHabCultivos: RepositorioHabilitacionesCultivo,
        private readonly repoEstados: RepositorioEstadosFenologicos,
        private readonly verificadorEmpresa: VerificadorEmpresa,
        private readonly generadorIdentificadores: GeneradorIdentificadores,
    ) {}

    public async ejecutar(params: ParametrosCrearEstadoFenologico): Promise<EstadoFenologicoLectura> {
        const { contexto, empresaId, cultivoId, codigo, nombre, orden, descripcion } = params;

        const esSuperAdmin = contexto?.roles?.includes('SUPER_ADMINISTRADOR');
        if (!contexto?.permisos?.includes('CUL-UC-013') && !esSuperAdmin) {
            throw new ErrorAccesoDenegado('El actor no posee permiso CUL-UC-013 para administrar estados fenológicos.');
        }

        if (!esSuperAdmin && contexto?.empresaId !== empresaId) {
            throw new ErrorAccesoDenegado('No se permite administrar estados fenológicos para otra empresa.');
        }

        const empresaActiva = await this.verificadorEmpresa.verificarEmpresaActiva(empresaId);
        if (!empresaActiva) {
            throw new ErrorAccesoDenegado('La empresa no existe o se encuentra inactiva.');
        }

        const empresaIdVo = new IdentificadorUuid(empresaId);
        const cultivoIdVo = new IdentificadorUuid(cultivoId);

        // CUL-BR-003, CUL-BR-027: El cultivo debe estar habilitado para la empresa
        const hab = await this.repoHabCultivos.buscarPorEmpresaYCultivo(empresaIdVo, cultivoIdVo);
        if (!hab || !hab.estaHabilitada()) {
            throw new ErrorCultivoNoHabilitado(
                `El cultivo con id "${cultivoId}" no está habilitado para la empresa "${empresaId}".`,
            );
        }

        const codigoVo = CodigoEstadoFenologico.crear(codigo);
        const ordenVo = OrdenEstadoFenologico.crear(orden);

        // CUL-BR-027: unicidad de código por empresa y cultivo
        const existentePorCodigo = await this.repoEstados.buscarPorCodigo(empresaIdVo, cultivoIdVo, codigoVo);
        if (existentePorCodigo) {
            throw new ErrorEstadoFenologicoInvalido(
                `Ya existe un estado fenológico con código "${codigoVo.valor}" para esta empresa y cultivo.`,
            );
        }

        // CUL-BR-029: unicidad de orden por empresa y cultivo
        const existentePorOrden = await this.repoEstados.buscarPorOrden(empresaIdVo, cultivoIdVo, ordenVo);
        if (existentePorOrden) {
            throw new ErrorOrdenFenologicoInvalido(
                `Ya existe un estado fenológico con orden "${ordenVo.valor}" para esta empresa y cultivo.`,
            );
        }

        const id = new IdentificadorUuid(this.generadorIdentificadores.generar());
        const estado = EstadoFenologico.crear({
            id,
            empresaId: empresaIdVo,
            cultivoId: cultivoIdVo,
            codigo: codigoVo,
            nombre,
            descripcion,
            orden: ordenVo,
            estado: EstadoFenologicoEntidad.ACTIVO,
        });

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
