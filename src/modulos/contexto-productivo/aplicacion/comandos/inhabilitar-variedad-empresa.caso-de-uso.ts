import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { ErrorAccesoDenegado, ErrorVariedadNoHabilitada } from '../../dominio/errores';
import { RepositorioHabilitacionesVariedad } from '../../dominio/repositorios/repositorio-habilitaciones-variedad';
import { RepositorioVariedades } from '../../dominio/repositorios/repositorio-variedades';
import { VerificadorEmpresa } from '../puertos/verificador-empresa.puerto';
import { HabilitacionVariedadLectura } from '../modelos-lectura/habilitacion.lectura';

export interface ParametrosInhabilitarVariedadEmpresa {
    contexto: ContextoSolicitud;
    empresaId: string;
    variedadId: string;
}

export class InhabilitarVariedadEmpresaCasoDeUso {
    constructor(
        private readonly repoHabVariedades: RepositorioHabilitacionesVariedad,
        private readonly verificadorEmpresa: VerificadorEmpresa,
        private readonly repoVariedades?: RepositorioVariedades,
    ) {}

    public async ejecutar(params: ParametrosInhabilitarVariedadEmpresa): Promise<HabilitacionVariedadLectura> {
        const { contexto, empresaId, variedadId } = params;

        const esSuperAdmin = contexto?.roles?.includes('SUPER_ADMINISTRADOR');
        if (!contexto?.permisos?.includes('CUL-UC-012') && !esSuperAdmin) {
            throw new ErrorAccesoDenegado('El actor no posee permiso CUL-UC-012 para inhabilitar variedades.');
        }

        if (!esSuperAdmin && contexto?.empresaId !== empresaId) {
            throw new ErrorAccesoDenegado('No se permite administrar habilitaciones para otra empresa.');
        }

        const empresaActiva = await this.verificadorEmpresa.verificarEmpresaActiva(empresaId);
        if (!empresaActiva) {
            throw new ErrorAccesoDenegado('La empresa solicitada no existe o se encuentra inactiva.');
        }

        const empresaIdVo = new IdentificadorUuid(empresaId);
        const variedadIdVo = new IdentificadorUuid(variedadId);

        const hab = await this.repoHabVariedades.buscarPorEmpresaYVariedad(empresaIdVo, variedadIdVo);
        if (!hab) {
            throw new ErrorVariedadNoHabilitada(
                `No existe registro de habilitación para la variedad "${variedadId}" en la empresa.`,
            );
        }

        hab.inhabilitar();
        await this.repoHabVariedades.guardar(hab);

        const variedad = this.repoVariedades ? await this.repoVariedades.buscarPorId(variedadIdVo) : null;

        return {
            id: hab.id.valor,
            empresaId: hab.empresaId.valor,
            variedadId: hab.variedadId.valor,
            variedadCodigo: variedad ? variedad.codigo.valor : '',
            variedadNombre: variedad ? variedad.nombre.valor : '',
            cultivoId: hab.cultivoId.valor,
            estado: hab.estado,
        };
    }
}
