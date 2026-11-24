import { Repository, In } from 'typeorm';
import { CriteriosPaginacion, ResultadoPaginado } from '../../../../../../comun/aplicacion';
import { PaginadorTypeOrm } from '../../../../../../comun/infraestructura';
import { AlcancePerfil, EstadoVersionPerfil, DestinoCampoPerfil, TipoCampoPerfil } from '../../../../dominio/enumeraciones';
import { ConsultaPerfiles, FiltrosConsultaPerfiles } from '../../../../aplicacion/consultas/consulta-perfiles.puerto';
import {
    PerfilDetalleLectura,
    PerfilResumenLectura,
    VersionPerfilLectura,
    CampoPerfilLectura,
} from '../../../../aplicacion/modelos-lectura/perfil.lectura';
import { PerfilCultivoTypeOrmEntity, VersionPerfilCultivoTypeOrmEntity, CampoPerfilTypeOrmEntity } from '../entidades';

export class ConsultaPerfilesTypeOrm implements ConsultaPerfiles {
    constructor(
        private readonly repoPerfil: Repository<PerfilCultivoTypeOrmEntity>,
        private readonly repoVersion: Repository<VersionPerfilCultivoTypeOrmEntity>,
        private readonly repoCampo: Repository<CampoPerfilTypeOrmEntity>,
    ) {}

    public async listar(
        criterios: CriteriosPaginacion,
        filtros?: FiltrosConsultaPerfiles,
    ): Promise<ResultadoPaginado<PerfilResumenLectura>> {
        const qb = this.repoPerfil.createQueryBuilder('p');

        if (filtros?.cultivoId) {
            qb.andWhere('p.cultivo_id = :cultivoId', { cultivoId: filtros.cultivoId });
        }

        if (filtros?.alcance) {
            qb.andWhere('p.alcance = :alcance', { alcance: filtros.alcance });
        }

        if (filtros?.empresaId) {
            qb.andWhere('p.empresa_id = :empresaId', { empresaId: filtros.empresaId });
        }

        if (filtros?.loteId) {
            qb.andWhere('p.lote_id = :loteId', { loteId: filtros.loteId });
        }

        const paginado = await PaginadorTypeOrm.paginar<PerfilCultivoTypeOrmEntity>(qb, criterios, {
            orden: { 'p.nombre': 'ASC' },
            campoDesempate: 'p.id',
        });

        const perfilIds = paginado.datos.map((p) => p.id);
        const versionesPublicadas =
            perfilIds.length > 0
                ? await this.repoVersion.find({
                      where: {
                          perfilId: In(perfilIds),
                          estado: EstadoVersionPerfil.PUBLICADA,
                      },
                  })
                : [];

        const versionPubPorPerfil = new Map<string, number>();
        for (const vp of versionesPublicadas) {
            versionPubPorPerfil.set(vp.perfilId, vp.numero);
        }

        const items: PerfilResumenLectura[] = paginado.datos.map((entity) => ({
            id: entity.id,
            cultivoId: entity.cultivoId,
            alcance: entity.alcance as AlcancePerfil,
            empresaId: entity.empresaId,
            loteId: entity.loteId,
            nombre: entity.nombre,
            versionPublicadaNumero: versionPubPorPerfil.get(entity.id) ?? null,
        }));

        return ResultadoPaginado.crear(items, paginado.paginacion.total, criterios);
    }

    public async consultarPorId(id: string): Promise<PerfilDetalleLectura | null> {
        const perfil = await this.repoPerfil.findOne({ where: { id } });
        if (!perfil) {
            return null;
        }

        const versionesEntities = await this.repoVersion.find({
            where: { perfilId: id },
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

        const camposPorVersion = new Map<string, CampoPerfilLectura[]>();
        for (const ce of camposEntities) {
            const campoLectura: CampoPerfilLectura = {
                id: ce.id,
                versionPerfilId: ce.versionPerfilId,
                codigo: ce.codigo,
                nombre: ce.nombre,
                descripcion: ce.descripcion,
                destino: ce.destino as DestinoCampoPerfil,
                tipo: ce.tipo as TipoCampoPerfil,
                obligatorio: ce.obligatorio,
                unidadId: ce.unidadId,
                validaciones: ce.validaciones,
            };
            const list = camposPorVersion.get(ce.versionPerfilId) ?? [];
            list.push(campoLectura);
            camposPorVersion.set(ce.versionPerfilId, list);
        }

        const versiones: VersionPerfilLectura[] = versionesEntities.map((ve) => ({
            id: ve.id,
            perfilId: ve.perfilId,
            numero: ve.numero,
            versionPadreId: ve.versionPadreId,
            estado: ve.estado as EstadoVersionPerfil,
            campos: camposPorVersion.get(ve.id) ?? [],
        }));

        return {
            id: perfil.id,
            cultivoId: perfil.cultivoId,
            alcance: perfil.alcance as AlcancePerfil,
            empresaId: perfil.empresaId,
            loteId: perfil.loteId,
            nombre: perfil.nombre,
            descripcion: perfil.descripcion,
            versiones,
        };
    }

    public async consultarVersion(perfilId: string, versionId: string): Promise<VersionPerfilLectura | null> {
        const version = await this.repoVersion.findOne({
            where: { id: versionId, perfilId },
        });
        if (!version) {
            return null;
        }

        const camposEntities = await this.repoCampo.find({
            where: { versionPerfilId: versionId },
            order: { orden: 'ASC' },
        });

        const campos: CampoPerfilLectura[] = camposEntities.map((ce) => ({
            id: ce.id,
            versionPerfilId: ce.versionPerfilId,
            codigo: ce.codigo,
            nombre: ce.nombre,
            descripcion: ce.descripcion,
            destino: ce.destino as DestinoCampoPerfil,
            tipo: ce.tipo as TipoCampoPerfil,
            obligatorio: ce.obligatorio,
            unidadId: ce.unidadId,
            validaciones: ce.validaciones,
        }));

        return {
            id: version.id,
            perfilId: version.perfilId,
            numero: version.numero,
            versionPadreId: version.versionPadreId,
            estado: version.estado as EstadoVersionPerfil,
            campos,
        };
    }

    public async consultarVersionPorNumero(perfilId: string, numero: number): Promise<VersionPerfilLectura | null> {
        const version = await this.repoVersion.findOne({
            where: { perfilId, numero },
        });
        if (!version) {
            return null;
        }

        return this.consultarVersion(perfilId, version.id);
    }
}
