import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { ErrorAccesoDenegado, ErrorCultivoNoHabilitado } from '../../dominio/errores';
import { RepositorioHabilitacionesCultivo } from '../../dominio/repositorios/repositorio-habilitaciones-cultivo';
import { RepositorioCultivos } from '../../dominio/repositorios/repositorio-cultivos';
import { VerificadorEmpresa } from '../puertos/verificador-empresa.puerto';
import { HabilitacionCultivoLectura } from '../modelos-lectura/habilitacion.lectura';

export interface ParametrosInhabilitarCultivoEmpresa {
    contexto: ContextoSolicitud;
    empresaId: string;
    cultivoId: string;
}

export class InhabilitarCultivoEmpresaCasoDeUso {
    constructor(
        private readonly repoHabCultivos: RepositorioHabilitacionesCultivo,
        private readonly verificadorEmpresa: VerificadorEmpresa,
        private readonly repoCultivos?: RepositorioCultivos,
    ) {}

    public async ejecutar(params: ParametrosInhabilitarCultivoEmpresa): Promise<HabilitacionCultivoLectura> {
        const { contexto, empresaId, cultivoId } = params;

        const esSuperAdmin = contexto?.roles?.includes('SUPER_ADMINISTRADOR');
        if (!contexto?.permisos?.includes('CUL-UC-012') && !esSuperAdmin) {
            throw new ErrorAccesoDenegado('El actor no posee permiso CUL-UC-012 para inhabilitar cultivos.');
        }

        if (!esSuperAdmin && contexto?.empresaId !== empresaId) {
            throw new ErrorAccesoDenegado('No se permite administrar habilitaciones para otra empresa.');
        }

        const empresaActiva = await this.verificadorEmpresa.verificarEmpresaActiva(empresaId);
        if (!empresaActiva) {
            throw new ErrorAccesoDenegado('La empresa solicitada no existe o se encuentra inactiva.');
        }

        const empresaIdVo = new IdentificadorUuid(empresaId);
        const cultivoIdVo = new IdentificadorUuid(cultivoId);

        const hab = await this.repoHabCultivos.buscarPorEmpresaYCultivo(empresaIdVo, cultivoIdVo);
        if (!hab) {
            throw new ErrorCultivoNoHabilitado(
                `No existe registro de habilitación para el cultivo "${cultivoId}" en la empresa.`,
            );
        }

        hab.inhabilitar();
        await this.repoHabCultivos.guardar(hab);

        const cultivo = this.repoCultivos ? await this.repoCultivos.buscarPorId(cultivoIdVo) : null;

        return {
            id: hab.id.valor,
            empresaId: hab.empresaId.valor,
            cultivoId: hab.cultivoId.valor,
            cultivoCodigo: cultivo ? cultivo.codigo.valor : '',
            cultivoNombre: cultivo ? cultivo.nombre.valor : '',
            estado: hab.estado,
        };
    }
}
