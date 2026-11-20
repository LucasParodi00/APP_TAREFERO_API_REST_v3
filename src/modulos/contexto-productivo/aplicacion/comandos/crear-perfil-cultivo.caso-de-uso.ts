import { ContextoSolicitud, GeneradorIdentificadores } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { AlcancePerfil, DestinoCampoPerfil, TipoCampoPerfil } from '../../dominio/enumeraciones';
import { PerfilCultivo } from '../../dominio/agregados/perfil-cultivo';
import { CampoPerfil } from '../../dominio/entidades/campo-perfil';
import { CodigoCampoPerfil, ValidacionCampoPerfil } from '../../dominio/objetos-valor';
import {
    ErrorAccesoDenegado,
    ErrorCultivoNoEncontrado,
    ErrorCultivoNoHabilitado,
    ErrorPerfilIncompatible,
} from '../../dominio/errores';
import { RepositorioCultivos } from '../../dominio/repositorios/repositorio-cultivos';
import { RepositorioHabilitacionesCultivo } from '../../dominio/repositorios/repositorio-habilitaciones-cultivo';
import { RepositorioPerfilesCultivo } from '../../dominio/repositorios/repositorio-perfiles-cultivo';
import { VerificadorEmpresa } from '../puertos/verificador-empresa.puerto';
import { VerificadorLote } from '../puertos/verificador-lote.puerto';
import { PerfilDetalleLectura } from '../modelos-lectura/perfil.lectura';

export interface CampoPerfilInput {
    codigo: string;
    nombre: string;
    descripcion?: string | null;
    destino: DestinoCampoPerfil;
    tipo: TipoCampoPerfil;
    requerido: boolean;
    activo?: boolean;
    orden: number;
    unidadId?: string | null;
    validaciones?: ValidacionCampoPerfil | null;
}

export interface ParametrosCrearPerfilCultivo {
    contexto: ContextoSolicitud;
    cultivoId: string;
    alcance: AlcancePerfil;
    nombre: string;
    descripcion?: string | null;
    empresaId?: string;
    loteId?: string;
    versionPadreId?: string | null;
    campos?: CampoPerfilInput[];
}

export class CrearPerfilCultivoCasoDeUso {
    constructor(
        private readonly repoCultivos: RepositorioCultivos,
        private readonly repoHabCultivos: RepositorioHabilitacionesCultivo,
        private readonly repoPerfiles: RepositorioPerfilesCultivo,
        private readonly verificadorEmpresa: VerificadorEmpresa,
        private readonly verificadorLote: VerificadorLote,
        private readonly generadorIdentificadores: GeneradorIdentificadores,
    ) {}

    public async ejecutar(params: ParametrosCrearPerfilCultivo): Promise<PerfilDetalleLectura> {
        const { contexto, cultivoId, alcance, nombre, descripcion, empresaId, loteId, versionPadreId, campos } = params;

        const esSuperAdmin = contexto?.roles?.includes('SUPER_ADMINISTRADOR');

        if (alcance === AlcancePerfil.BASE) {
            if (!esSuperAdmin && !contexto?.permisos?.includes('CUL-UC-001')) {
                throw new ErrorAccesoDenegado('El actor no posee permiso para crear perfiles de alcance BASE.');
            }
        } else {
            if (!esSuperAdmin && !contexto?.permisos?.includes('CUL-UC-002')) {
                throw new ErrorAccesoDenegado('El actor no posee permiso CUL-UC-002 para crear perfiles especializados.');
            }
            if (!esSuperAdmin && contexto?.empresaId !== empresaId) {
                throw new ErrorAccesoDenegado('No se permite crear perfiles para otra empresa.');
            }
        }

        const cultivoIdVo = new IdentificadorUuid(cultivoId);
        const cultivo = await this.repoCultivos.buscarPorId(cultivoIdVo);
        if (!cultivo || !cultivo.estaActivo()) {
            throw new ErrorCultivoNoEncontrado(`No se encontró el cultivo activo con id "${cultivoId}".`);
        }

        let empresaIdVo: IdentificadorUuid | undefined;
        let loteIdVo: IdentificadorUuid | undefined;

        if (alcance === AlcancePerfil.EMPRESA || alcance === AlcancePerfil.LOTE) {
            if (!empresaId) {
                throw new ErrorAccesoDenegado('Se requiere empresaId para alcance EMPRESA o LOTE.');
            }
            const empresaActiva = await this.verificadorEmpresa.verificarEmpresaActiva(empresaId);
            if (!empresaActiva) {
                throw new ErrorAccesoDenegado('La empresa no existe o se encuentra inactiva.');
            }
            empresaIdVo = new IdentificadorUuid(empresaId);

            const habCultivo = await this.repoHabCultivos.buscarPorEmpresaYCultivo(empresaIdVo, cultivoIdVo);
            if (!habCultivo || !habCultivo.estaHabilitada()) {
                throw new ErrorCultivoNoHabilitado(
                    `El cultivo "${cultivoId}" no está habilitado para la empresa "${empresaId}".`,
                );
            }
        }

        if (alcance === AlcancePerfil.LOTE) {
            if (!loteId || !empresaId) {
                throw new ErrorPerfilIncompatible('Se requieren empresaId y loteId para alcance LOTE.');
            }
            const loteValido = await this.verificadorLote.verificarLoteActivoDeEmpresa(loteId, empresaId);
            if (!loteValido) {
                throw new ErrorPerfilIncompatible(`No se encontró un lote activo con id "${loteId}" en la empresa.`);
            }
            loteIdVo = new IdentificadorUuid(loteId);
        }

        const perfilId = new IdentificadorUuid(this.generadorIdentificadores.generar());
        const perfil = PerfilCultivo.crear({
            id: perfilId,
            cultivoId: cultivoIdVo,
            alcance,
            empresaId: empresaIdVo,
            loteId: loteIdVo,
            nombre,
            descripcion,
        });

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
            id: perfil.id.valor,
            cultivoId: perfil.cultivoId.valor,
            alcance: perfil.alcance,
            empresaId: perfil.empresaId?.valor ?? null,
            loteId: perfil.loteId?.valor ?? null,
            nombre: perfil.nombre,
            descripcion: perfil.descripcion,
            versiones: perfil.versiones.map((v) => ({
                id: v.id.valor,
                perfilId: perfil.id.valor,
                numero: v.numero,
                estado: v.estado,
                versionPadreId: v.versionPadreId?.valor ?? null,
                campos: v.campos.map((c) => ({
                    id: c.id.valor,
                    versionPerfilId: v.id.valor,
                    codigo: c.codigo.valor,
                    nombre: c.nombre,
                    descripcion: c.descripcion,
                    destino: c.destino,
                    tipo: c.tipo,
                    obligatorio: c.obligatorio,
                    unidadId: c.unidadId?.valor ?? null,
                    validaciones: c.validaciones ? (c.validaciones.obtenerConfiguracion() as Record<string, unknown>) : null,
                })),
            })),
        };
    }
}
