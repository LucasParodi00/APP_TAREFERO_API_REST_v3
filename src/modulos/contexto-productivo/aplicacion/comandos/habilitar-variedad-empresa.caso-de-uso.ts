import { ContextoSolicitud, GeneradorIdentificadores } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { EstadoHabilitacion } from '../../dominio/enumeraciones';
import { HabilitacionVariedadEmpresa } from '../../dominio/agregados/habilitacion-variedad-empresa';
import { ErrorAccesoDenegado, ErrorVariedadNoHabilitada } from '../../dominio/errores';
import { RepositorioCultivos } from '../../dominio/repositorios/repositorio-cultivos';
import { RepositorioVariedades } from '../../dominio/repositorios/repositorio-variedades';
import { RepositorioHabilitacionesCultivo } from '../../dominio/repositorios/repositorio-habilitaciones-cultivo';
import { RepositorioHabilitacionesVariedad } from '../../dominio/repositorios/repositorio-habilitaciones-variedad';
import { VerificadorEmpresa } from '../puertos/verificador-empresa.puerto';
import { HabilitacionVariedadLectura } from '../modelos-lectura/habilitacion.lectura';

export interface ParametrosHabilitarVariedadEmpresa {
    contexto: ContextoSolicitud;
    empresaId: string;
    variedadId: string;
}

export class HabilitarVariedadEmpresaCasoDeUso {
    constructor(
        private readonly repoCultivos: RepositorioCultivos,
        private readonly repoVariedades: RepositorioVariedades,
        private readonly repoHabCultivos: RepositorioHabilitacionesCultivo,
        private readonly repoHabVariedades: RepositorioHabilitacionesVariedad,
        private readonly verificadorEmpresa: VerificadorEmpresa,
        private readonly generadorIdentificadores: GeneradorIdentificadores,
    ) {}

    public async ejecutar(params: ParametrosHabilitarVariedadEmpresa): Promise<HabilitacionVariedadLectura> {
        const { contexto, empresaId, variedadId } = params;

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

        const variedadIdVo = new IdentificadorUuid(variedadId);
        const variedad = await this.repoVariedades.buscarPorId(variedadIdVo);
        if (!variedad || !variedad.estaActiva()) {
            throw new ErrorVariedadNoHabilitada(
                `La variedad con id "${variedadId}" no existe o se encuentra inactiva en el catálogo global.`,
            );
        }

        const empresaIdVo = new IdentificadorUuid(empresaId);
        const habCultivo = await this.repoHabCultivos.buscarPorEmpresaYCultivo(empresaIdVo, variedad.cultivoId);
        if (!habCultivo || !habCultivo.estaHabilitada()) {
            throw new ErrorVariedadNoHabilitada(
                'No se puede habilitar la variedad si su cultivo no se encuentra habilitado para la empresa.',
            );
        }

        let hab = await this.repoHabVariedades.buscarPorEmpresaYVariedad(empresaIdVo, variedadIdVo);

        if (!hab) {
            const id = new IdentificadorUuid(this.generadorIdentificadores.generar());
            hab = HabilitacionVariedadEmpresa.crear({
                id,
                empresaId: empresaIdVo,
                variedadId: variedadIdVo,
                cultivoId: variedad.cultivoId,
                estado: EstadoHabilitacion.HABILITADA,
                cultivoEstaHabilitado: true,
            });
        } else {
            hab.habilitar(true);
        }

        await this.repoHabVariedades.guardar(hab);

        return {
            id: hab.id.valor,
            empresaId: hab.empresaId.valor,
            variedadId: hab.variedadId.valor,
            variedadCodigo: variedad.codigo.valor,
            variedadNombre: variedad.nombre.valor,
            cultivoId: hab.cultivoId.valor,
            estado: hab.estado,
        };
    }
}
