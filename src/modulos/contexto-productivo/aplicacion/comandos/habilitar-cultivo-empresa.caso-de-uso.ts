import { ContextoSolicitud, GeneradorIdentificadores } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { EstadoHabilitacion } from '../../dominio/enumeraciones';
import { HabilitacionCultivoEmpresa } from '../../dominio/agregados/habilitacion-cultivo-empresa';
import { ErrorAccesoDenegado, ErrorCultivoNoHabilitado } from '../../dominio/errores';
import { RepositorioCultivos } from '../../dominio/repositorios/repositorio-cultivos';
import { RepositorioHabilitacionesCultivo } from '../../dominio/repositorios/repositorio-habilitaciones-cultivo';
import { VerificadorEmpresa } from '../puertos/verificador-empresa.puerto';
import { HabilitacionCultivoLectura } from '../modelos-lectura/habilitacion.lectura';

export interface ParametrosHabilitarCultivoEmpresa {
    contexto: ContextoSolicitud;
    empresaId: string;
    cultivoId: string;
}

export class HabilitarCultivoEmpresaCasoDeUso {
    constructor(
        private readonly repoCultivos: RepositorioCultivos,
        private readonly repoHabCultivos: RepositorioHabilitacionesCultivo,
        private readonly verificadorEmpresa: VerificadorEmpresa,
        private readonly generadorIdentificadores: GeneradorIdentificadores,
    ) {}

    public async ejecutar(params: ParametrosHabilitarCultivoEmpresa): Promise<HabilitacionCultivoLectura> {
        const { contexto, empresaId, cultivoId } = params;

        const esSuperAdmin = contexto?.roles?.includes('SUPER_ADMINISTRADOR');
        if (!contexto?.permisos?.includes('CUL-UC-012') && !esSuperAdmin) {
            throw new ErrorAccesoDenegado('El actor no posee permiso CUL-UC-012 para administrar habilitaciones.');
        }

        if (!esSuperAdmin && contexto?.empresaId !== empresaId) {
            throw new ErrorAccesoDenegado('No se permite administrar habilitaciones para otra empresa.');
        }

        const empresaActiva = await this.verificadorEmpresa.verificarEmpresaActiva(empresaId);
        if (!empresaActiva) {
            throw new ErrorAccesoDenegado('La empresa solicitada no existe o se encuentra inactiva.');
        }

        const cultivoIdVo = new IdentificadorUuid(cultivoId);
        const cultivo = await this.repoCultivos.buscarPorId(cultivoIdVo);
        if (!cultivo || !cultivo.estaActivo()) {
            throw new ErrorCultivoNoHabilitado(
                `El cultivo con id "${cultivoId}" no existe o se encuentra inactivo en el catálogo global.`,
            );
        }

        const empresaIdVo = new IdentificadorUuid(empresaId);
        let hab = await this.repoHabCultivos.buscarPorEmpresaYCultivo(empresaIdVo, cultivoIdVo);

        if (!hab) {
            const id = new IdentificadorUuid(this.generadorIdentificadores.generar());
            hab = HabilitacionCultivoEmpresa.crear({
                id,
                empresaId: empresaIdVo,
                cultivoId: cultivoIdVo,
                estado: EstadoHabilitacion.HABILITADA,
            });
        } else {
            hab.habilitar();
        }

        await this.repoHabCultivos.guardar(hab);

        return {
            id: hab.id.valor,
            empresaId: hab.empresaId.valor,
            cultivoId: hab.cultivoId.valor,
            cultivoCodigo: cultivo.codigo.valor,
            cultivoNombre: cultivo.nombre.valor,
            estado: hab.estado,
        };
    }
}
