import { IdentificadorUuid } from '../../../../../comun/dominio';
import { PerfilCultivo } from '../../../dominio/agregados/perfil-cultivo';
import { VersionPerfilCultivo } from '../../../dominio/entidades/version-perfil-cultivo';
import { CampoPerfil } from '../../../dominio/entidades/campo-perfil';
import {
    AlcancePerfil,
    EstadoVersionPerfil,
    DestinoCampoPerfil,
    TipoCampoPerfil,
} from '../../../dominio/enumeraciones';
import { CodigoCampoPerfil, ValidacionCampoPerfil } from '../../../dominio/objetos-valor';
import { PerfilCultivoTypeOrmEntity } from '../entidades/perfil-cultivo.typeorm-entity';
import { VersionPerfilCultivoTypeOrmEntity } from '../entidades/version-perfil-cultivo.typeorm-entity';
import { CampoPerfilTypeOrmEntity } from '../entidades/campo-perfil.typeorm-entity';

export class MapeadorPerfilCultivoTypeOrm {
    public static aDominio(
        perfilEntity: PerfilCultivoTypeOrmEntity,
        versionesEntities: VersionPerfilCultivoTypeOrmEntity[],
        camposEntities: CampoPerfilTypeOrmEntity[],
    ): PerfilCultivo {
        const camposPorVersion = new Map<string, CampoPerfil[]>();
        for (const ce of camposEntities) {
            const campo = CampoPerfil.reconstituir({
                id: new IdentificadorUuid(ce.id),
                versionPerfilId: new IdentificadorUuid(ce.versionPerfilId),
                codigo: CodigoCampoPerfil.crear(ce.codigo),
                nombre: ce.nombre,
                descripcion: ce.descripcion,
                destino: ce.destino as DestinoCampoPerfil,
                tipo: ce.tipo as TipoCampoPerfil,
                obligatorio: ce.obligatorio,
                orden: ce.orden,
                activo: ce.activo,
                unidadId: ce.unidadId ? new IdentificadorUuid(ce.unidadId) : null,
                validaciones: ce.validaciones ? ValidacionCampoPerfil.desdeObjeto(ce.validaciones) : null,
            });
            const lista = camposPorVersion.get(ce.versionPerfilId) ?? [];
            lista.push(campo);
            camposPorVersion.set(ce.versionPerfilId, lista);
        }

        const versiones: VersionPerfilCultivo[] = versionesEntities.map((ve) =>
            VersionPerfilCultivo.reconstituir({
                id: new IdentificadorUuid(ve.id),
                perfilId: new IdentificadorUuid(ve.perfilId),
                numero: ve.numero,
                versionPadreId: ve.versionPadreId ? new IdentificadorUuid(ve.versionPadreId) : null,
                estado: ve.estado as EstadoVersionPerfil,
                campos: camposPorVersion.get(ve.id) ?? [],
            }),
        );

        return PerfilCultivo.reconstituir({
            id: new IdentificadorUuid(perfilEntity.id),
            cultivoId: new IdentificadorUuid(perfilEntity.cultivoId),
            alcance: perfilEntity.alcance as AlcancePerfil,
            empresaId: perfilEntity.empresaId ? new IdentificadorUuid(perfilEntity.empresaId) : null,
            loteId: perfilEntity.loteId ? new IdentificadorUuid(perfilEntity.loteId) : null,
            nombre: perfilEntity.nombre,
            descripcion: perfilEntity.descripcion,
            versiones,
        });
    }

    public static aPersistenciaPerfil(dominio: PerfilCultivo): PerfilCultivoTypeOrmEntity {
        const entity = new PerfilCultivoTypeOrmEntity();
        entity.id = dominio.id.valor;
        entity.cultivoId = dominio.cultivoId.valor;
        entity.alcance = dominio.alcance;
        entity.empresaId = dominio.empresaId ? dominio.empresaId.valor : null;
        entity.loteId = dominio.loteId ? dominio.loteId.valor : null;
        entity.nombre = dominio.nombre;
        entity.descripcion = dominio.descripcion;
        return entity;
    }

    public static aPersistenciaVersiones(
        dominio: PerfilCultivo,
    ): { versiones: VersionPerfilCultivoTypeOrmEntity[]; campos: CampoPerfilTypeOrmEntity[] } {
        const versiones: VersionPerfilCultivoTypeOrmEntity[] = [];
        const campos: CampoPerfilTypeOrmEntity[] = [];

        for (const v of dominio.versiones) {
            const ve = new VersionPerfilCultivoTypeOrmEntity();
            ve.id = v.id.valor;
            ve.perfilId = dominio.id.valor;
            ve.numero = v.numero;
            ve.versionPadreId = v.versionPadreId ? v.versionPadreId.valor : null;
            ve.estado = v.estado;
            versiones.push(ve);

            for (const c of v.campos) {
                const ce = new CampoPerfilTypeOrmEntity();
                ce.id = c.id.valor;
                ce.versionPerfilId = v.id.valor;
                ce.codigo = c.codigo.valor;
                ce.nombre = c.nombre;
                ce.descripcion = c.descripcion;
                ce.destino = c.destino;
                ce.tipo = c.tipo;
                ce.obligatorio = c.obligatorio;
                ce.orden = c.orden;
                ce.activo = c.activo;
                ce.unidadId = c.unidadId ? c.unidadId.valor : null;
                ce.validaciones = c.validaciones ? (c.validaciones.obtenerConfiguracion() as Record<string, unknown>) : null;
                campos.push(ce);
            }
        }

        return { versiones, campos };
    }
}
