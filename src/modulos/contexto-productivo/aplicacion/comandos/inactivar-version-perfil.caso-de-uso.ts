import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { AlcancePerfil } from '../../dominio/enumeraciones';
import { ErrorAccesoDenegado, ErrorPerfilNoEncontrado } from '../../dominio/errores';
import { RepositorioPerfilesCultivo } from '../../dominio/repositorios/repositorio-perfiles-cultivo';
import { VersionPerfilLectura } from '../modelos-lectura/perfil.lectura';

export interface ParametrosInactivarVersionPerfil {
    contexto: ContextoSolicitud;
    perfilId: string;
    versionId: string;
}

export class InactivarVersionPerfilCasoDeUso {
    constructor(private readonly repoPerfiles: RepositorioPerfilesCultivo) {}

    public async ejecutar(params: ParametrosInactivarVersionPerfil): Promise<VersionPerfilLectura> {
        const { contexto, perfilId, versionId } = params;

        const perfilIdVo = new IdentificadorUuid(perfilId);
        const perfil = await this.repoPerfiles.buscarPorId(perfilIdVo);
        if (!perfil) {
            throw new ErrorPerfilNoEncontrado(`No se encontró el perfil con id "${perfilId}".`);
        }

        const esSuperAdmin = contexto?.roles?.includes('SUPER_ADMINISTRADOR');

        if (perfil.alcance === AlcancePerfil.BASE) {
            if (!esSuperAdmin && !contexto?.permisos?.includes('CUL-UC-001')) {
                throw new ErrorAccesoDenegado('El actor no posee permiso para inactivar versiones de un perfil BASE.');
            }
        } else {
            if (!esSuperAdmin && !contexto?.permisos?.includes('CUL-UC-002')) {
                throw new ErrorAccesoDenegado('El actor no posee permiso CUL-UC-002.');
            }
            if (!esSuperAdmin && perfil.empresaId && contexto?.empresaId !== perfil.empresaId.valor) {
                throw new ErrorAccesoDenegado('No se permite modificar perfiles de otra empresa.');
            }
        }

        const versionIdVo = new IdentificadorUuid(versionId);
        perfil.inactivarVersion(versionIdVo);

        await this.repoPerfiles.guardar(perfil);

        const version = perfil.obtenerVersion(versionIdVo)!;

        return {
            id: version.id.valor,
            perfilId: perfil.id.valor,
            numero: version.numero,
            estado: version.estado,
            versionPadreId: version.versionPadreId?.valor ?? null,
            campos: version.campos.map((c) => ({
                id: c.id.valor,
                versionPerfilId: version.id.valor,
                codigo: c.codigo.valor,
                nombre: c.nombre,
                descripcion: c.descripcion,
                destino: c.destino,
                tipo: c.tipo,
                obligatorio: c.obligatorio,
                unidadId: c.unidadId?.valor ?? null,
                validaciones: c.validaciones ? (c.validaciones.obtenerConfiguracion() as Record<string, unknown>) : null,
            })),
        };
    }
}
