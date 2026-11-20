import { ContextoSolicitud, GeneradorIdentificadores } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { AlcancePerfil, TipoCampoPerfil } from '../../dominio/enumeraciones';
import { CampoPerfil } from '../../dominio/entidades/campo-perfil';
import { CodigoCampoPerfil } from '../../dominio/objetos-valor';
import {
    ErrorAccesoDenegado,
    ErrorPerfilNoEncontrado,
    ErrorUnidadInvalida,
    ErrorVersionPerfilInmutable,
} from '../../dominio/errores';
import { RepositorioPerfilesCultivo } from '../../dominio/repositorios/repositorio-perfiles-cultivo';
import { ResolvedorUnidad } from '../puertos/resolvedor-unidad.puerto';
import { VersionPerfilLectura } from '../modelos-lectura/perfil.lectura';
import { CampoPerfilInput } from './crear-perfil-cultivo.caso-de-uso';

export interface ParametrosModificarBorradorPerfil {
    contexto: ContextoSolicitud;
    perfilId: string;
    versionId: string;
    campos: CampoPerfilInput[];
}

export class ModificarBorradorPerfilCasoDeUso {
    constructor(
        private readonly repoPerfiles: RepositorioPerfilesCultivo,
        private readonly resolvedorUnidad: ResolvedorUnidad,
        private readonly generadorIdentificadores: GeneradorIdentificadores,
    ) {}

    public async ejecutar(params: ParametrosModificarBorradorPerfil): Promise<VersionPerfilLectura> {
        const { contexto, perfilId, versionId, campos } = params;

        const perfilIdVo = new IdentificadorUuid(perfilId);
        const perfil = await this.repoPerfiles.buscarPorId(perfilIdVo);
        if (!perfil) {
            throw new ErrorPerfilNoEncontrado(`No se encontró el perfil con id "${perfilId}".`);
        }

        const esSuperAdmin = contexto?.roles?.includes('SUPER_ADMINISTRADOR');

        if (perfil.alcance === AlcancePerfil.BASE) {
            if (!esSuperAdmin && !contexto?.permisos?.includes('CUL-UC-001')) {
                throw new ErrorAccesoDenegado('El actor no posee permiso para modificar un perfil BASE.');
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
        const version = perfil.obtenerVersion(versionIdVo);
        if (!version) {
            throw new ErrorPerfilNoEncontrado(`No se encontró la versión "${versionId}" en el perfil.`);
        }

        if (!version.esBorrador()) {
            throw new ErrorVersionPerfilInmutable('Una versión publicada o inactiva es inmutable y no puede modificarse.');
        }

        // CUL-BR-025: validar Unidades en campos Decimales
        for (const c of campos) {
            if (c.tipo === TipoCampoPerfil.DECIMAL) {
                if (!c.unidadId) {
                    throw new ErrorUnidadInvalida(`El campo decimal "${c.codigo}" requiere una unidad válida.`);
                }
                const unidad = await this.resolvedorUnidad.resolverPorId(c.unidadId);
                if (!unidad || !unidad.activa) {
                    throw new ErrorUnidadInvalida(`La unidad "${c.unidadId}" no existe o se encuentra inactiva.`);
                }
            }
        }

        version.limpiarCampos();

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
            version.agregarCampo(campo);
        }

        await this.repoPerfiles.guardar(perfil);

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
