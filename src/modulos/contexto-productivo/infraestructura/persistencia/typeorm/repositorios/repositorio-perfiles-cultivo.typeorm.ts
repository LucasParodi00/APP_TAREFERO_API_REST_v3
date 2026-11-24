import { Repository, In } from 'typeorm';
import { IdentificadorUuid } from '../../../../../../comun/dominio';
import { PerfilCultivo } from '../../../../dominio/agregados/perfil-cultivo';
import { VersionPerfilCultivo } from '../../../../dominio/entidades/version-perfil-cultivo';
import { CampoPerfil } from '../../../../dominio/entidades/campo-perfil';
import { RepositorioPerfilesCultivo } from '../../../../dominio/repositorios/repositorio-perfiles-cultivo';
import { PerfilCultivoTypeOrmEntity, VersionPerfilCultivoTypeOrmEntity, CampoPerfilTypeOrmEntity } from '../entidades';
import { MapeadorPerfilCultivoTypeOrm } from '../mapeadores/mapeador-perfil-cultivo.typeorm';
import { DestinoCampoPerfil, TipoCampoPerfil, EstadoVersionPerfil } from '../../../../dominio/enumeraciones';
import { CodigoCampoPerfil, ValidacionCampoPerfil } from '../../../../dominio/objetos-valor';

export class RepositorioPerfilesCultivoTypeOrm implements RepositorioPerfilesCultivo {
    constructor(
        private readonly repoPerfil: Repository<PerfilCultivoTypeOrmEntity>,
        private readonly repoVersion: Repository<VersionPerfilCultivoTypeOrmEntity>,
        private readonly repoCampo: Repository<CampoPerfilTypeOrmEntity>,
    ) {}

    public async guardar(perfil: PerfilCultivo): Promise<void> {
        const perfilEntity = MapeadorPerfilCultivoTypeOrm.aPersistenciaPerfil(perfil);
        const { versiones, campos } = MapeadorPerfilCultivoTypeOrm.aPersistenciaVersiones(perfil);

        await this.repoPerfil.save(perfilEntity);
        if (versiones.length > 0) {
            await this.repoVersion.save(versiones);
        }
        if (campos.length > 0) {
            await this.repoCampo.save(campos);
        }
    }

    public async buscarPorId(id: IdentificadorUuid): Promise<PerfilCultivo | null> {
        const perfilEntity = await this.repoPerfil.findOne({ where: { id: id.valor } });
        if (!perfilEntity) {
            return null;
        }

        const versionesEntities = await this.repoVersion.find({
            where: { perfilId: id.valor },
            order: { numero: 'ASC' },
        });

        const versionIds = versionesEntities.map((v) => v.id);
        const camposEntities =
            versionIds.length > 0
                ? await this.repoCampo.find({
                      where: { versionPerfilId: In(versionIds) },
                      order: { orden: 'ASC' },
                  })
                : [];

        return MapeadorPerfilCultivoTypeOrm.aDominio(perfilEntity, versionesEntities, camposEntities);
    }

    public async buscarPorIdParaActualizar(id: IdentificadorUuid): Promise<PerfilCultivo | null> {
        const perfilEntity = await this.repoPerfil
            .createQueryBuilder('p')
            .setLock('pessimistic_write')
            .where('p.id = :id', { id: id.valor })
            .getOne();

        if (!perfilEntity) {
            return null;
        }

        const versionesEntities = await this.repoVersion.find({
            where: { perfilId: id.valor },
            order: { numero: 'ASC' },
        });

        const versionIds = versionesEntities.map((v) => v.id);
        const camposEntities =
            versionIds.length > 0
                ? await this.repoCampo.find({
                      where: { versionPerfilId: In(versionIds) },
                      order: { orden: 'ASC' },
                  })
                : [];

        return MapeadorPerfilCultivoTypeOrm.aDominio(perfilEntity, versionesEntities, camposEntities);
    }

    public async buscarVersion(versionId: IdentificadorUuid): Promise<VersionPerfilCultivo | null> {
        const versionEntity = await this.repoVersion.findOne({ where: { id: versionId.valor } });
        if (!versionEntity) {
            return null;
        }

        const camposEntities = await this.repoCampo.find({
            where: { versionPerfilId: versionId.valor },
            order: { orden: 'ASC' },
        });

        const campos: CampoPerfil[] = camposEntities.map((ce) =>
            CampoPerfil.reconstituir({
                id: new IdentificadorUuid(ce.id),
                versionPerfilId: new IdentificadorUuid(ce.versionPerfilId),
                codigo: CodigoCampoPerfil.crear(ce.codigo),
                nombre: ce.nombre,
                descripcion: ce.descripcion,
                destino: ce.destino as DestinoCampoPerfil,
                tipo: ce.tipo as TipoCampoPerfil,
                obligatorio: ce.obligatorio,
                unidadId: ce.unidadId ? new IdentificadorUuid(ce.unidadId) : null,
                validaciones: ce.validaciones ? ValidacionCampoPerfil.desdeObjeto(ce.validaciones) : null,
            }),
        );

        return VersionPerfilCultivo.reconstituir({
            id: new IdentificadorUuid(versionEntity.id),
            perfilId: new IdentificadorUuid(versionEntity.perfilId),
            numero: versionEntity.numero,
            versionPadreId: versionEntity.versionPadreId ? new IdentificadorUuid(versionEntity.versionPadreId) : null,
            estado: versionEntity.estado as EstadoVersionPerfil,
            campos,
        });
    }
}
