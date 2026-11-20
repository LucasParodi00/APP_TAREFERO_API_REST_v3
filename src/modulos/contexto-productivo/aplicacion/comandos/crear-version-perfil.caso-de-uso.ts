import { ContextoSolicitud, GeneradorIdentificadores } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { AlcancePerfil, EstadoVersionPerfil } from '../../dominio/enumeraciones';
import { CampoPerfil } from '../../dominio/entidades/campo-perfil';
import { CodigoCampoPerfil } from '../../dominio/objetos-valor';
import { ErrorAccesoDenegado, ErrorPerfilIncompatible, ErrorPerfilNoEncontrado } from '../../dominio/errores';
import { RepositorioPerfilesCultivo } from '../../dominio/repositorios/repositorio-perfiles-cultivo';
import { VersionPerfilLectura } from '../modelos-lectura/perfil.lectura';
import { CampoPerfilInput } from './crear-perfil-cultivo.caso-de-uso';

export interface ParametrosCrearVersionPerfil {
    contexto: ContextoSolicitud;
    perfilId: string;
    versionPadreId?: string | null;
    campos?: CampoPerfilInput[];
}

export class CrearVersionPerfilCasoDeUso {
    constructor(
        private readonly repoPerfiles: RepositorioPerfilesCultivo,
        private readonly generadorIdentificadores: GeneradorIdentificadores,
    ) {}

    public async ejecutar(params: ParametrosCrearVersionPerfil): Promise<VersionPerfilLectura> {
        const { contexto, perfilId, versionPadreId, campos } = params;

        const perfilIdVo = new IdentificadorUuid(perfilId);
        const perfil = await this.repoPerfiles.buscarPorId(perfilIdVo);
        if (!perfil) {
            throw new ErrorPerfilNoEncontrado(`No se encontró el perfil con id "${perfilId}".`);
        }

        const esSuperAdmin = contexto?.roles?.includes('SUPER_ADMINISTRADOR');

        if (perfil.alcance === AlcancePerfil.BASE) {
            if (!esSuperAdmin && !contexto?.permisos?.includes('CUL-UC-001')) {
                throw new ErrorAccesoDenegado('El actor no posee permiso para crear versiones de un perfil BASE.');
            }
        } else {
            if (!esSuperAdmin && !contexto?.permisos?.includes('CUL-UC-002')) {
                throw new ErrorAccesoDenegado('El actor no posee permiso CUL-UC-002.');
            }
            if (!esSuperAdmin && perfil.empresaId && contexto?.empresaId !== perfil.empresaId.valor) {
                throw new ErrorAccesoDenegado('No se permite modificar perfiles de otra empresa.');
            }
        }

        const tieneBorrador = perfil.versiones.some((v) => v.estado === EstadoVersionPerfil.BORRADOR);
        if (tieneBorrador) {
            throw new ErrorPerfilIncompatible('Ya existe una versión en estado BORRADOR para este perfil.');
        }

        const borrador = perfil.crearBorrador(versionPadreId ? new IdentificadorUuid(versionPadreId) : null);

        if (campos && campos.length > 0) {
            for (const c of campos) {
                const campo = CampoPerfil.crear({
                    id: new IdentificadorUuid(this.generadorIdentificadores.generar()),
                    codigo: CodigoCampoPerfil.crear(c.codigo),
                    nombre: c.nombre,
                    descripcion: c.descripcion,
                    destino: c.destino,
                    tipo: c.tipo,
                    requerido: c.requerido,
                    activo: c.activo,
                    orden: c.orden,
                    unidadId: c.unidadId ? new IdentificadorUuid(c.unidadId) : null,
                    validaciones: c.validaciones ?? null,
                });
                borrador.agregarCampo(campo);
            }
        }

        await this.repoPerfiles.guardar(perfil);

        return {
            id: borrador.id.valor,
            perfilId: perfil.id.valor,
            numero: borrador.numero,
            estado: borrador.estado,
            versionPadreId: borrador.versionPadreId?.valor ?? null,
            campos: borrador.campos.map((c) => ({
                id: c.id.valor,
                versionPerfilId: borrador.id.valor,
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
