import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { HechoProductivo } from '../../../dominio/agregados/hecho-productivo';
import { RepositorioHechoProductivoPuerto } from '../../../aplicacion/puertos/repositorio-hecho-productivo.puerto';
import { HechoProductivoTypeOrmEntity } from '../entidades/hecho-productivo.typeorm-entity';
import { VersionHechoProductivoTypeOrmEntity } from '../entidades/version-hecho-productivo.typeorm-entity';
import { EventoHechoProductivoTypeOrmEntity } from '../entidades/evento-hecho-productivo.typeorm-entity';
import { HechoProductivoTypeOrmMapeador } from '../mapeadores/hecho-productivo.typeorm-mapeador';
import { FiltrosHechosConfirmadosLiquidacion } from '../../../aplicacion/puertos/proveedor-hechos-productivos-publico.puerto';
import { HechoConfirmadoLiquidacionLectura } from '../../../aplicacion/modelos-lectura/hecho-productivo.modelos-lectura';
import { EstadoConfirmacionHecho } from '../../../dominio/enumeraciones/estado-confirmacion-hecho.enum';

@Injectable()
export class RepositorioHechoProductivoTypeOrm implements RepositorioHechoProductivoPuerto {
    private readonly repo: Repository<HechoProductivoTypeOrmEntity>;
    private readonly versionRepo: Repository<VersionHechoProductivoTypeOrmEntity>;
    private readonly eventoRepo: Repository<EventoHechoProductivoTypeOrmEntity>;

    constructor(private readonly dataSource: DataSource) {
        this.repo = this.dataSource.getRepository(HechoProductivoTypeOrmEntity);
        this.versionRepo = this.dataSource.getRepository(VersionHechoProductivoTypeOrmEntity);
        this.eventoRepo = this.dataSource.getRepository(EventoHechoProductivoTypeOrmEntity);
    }

    async guardar(hecho: HechoProductivo): Promise<void> {
        const orm = HechoProductivoTypeOrmMapeador.aOrm(hecho);
        await this.repo.save(orm);
        if (orm.versiones && orm.versiones.length > 0) {
            await this.versionRepo.save(orm.versiones);
        }
        if (orm.eventos && orm.eventos.length > 0) {
            await this.eventoRepo.save(orm.eventos);
        }
    }

    async buscarPorId(id: string): Promise<HechoProductivo | null> {
        const entidad = await this.repo.findOne({
            where: { id },
            relations: { versiones: true, eventos: true },
        });
        if (!entidad) return null;
        return HechoProductivoTypeOrmMapeador.aDominio(entidad);
    }

    async buscarPorIdYEmpresa(id: string, empresaId: string): Promise<HechoProductivo | null> {
        const entidad = await this.repo.findOne({
            where: { id, empresaId },
            relations: { versiones: true, eventos: true },
        });
        if (!entidad) return null;
        return HechoProductivoTypeOrmMapeador.aDominio(entidad);
    }

    async buscarConfirmadosParaLiquidacion(
        filtros: FiltrosHechosConfirmadosLiquidacion,
    ): Promise<HechoConfirmadoLiquidacionLectura[]> {
        const query = this.repo
            .createQueryBuilder('h')
            .innerJoinAndSelect('h.versiones', 'v')
            .where('h.empresa_id = :empresaId', { empresaId: filtros.empresaId })
            .andWhere('v.estado_confirmacion = :estado', { estado: EstadoConfirmacionHecho.CONFIRMADO });

        if (filtros.empleadoId) {
            query.andWhere('h.empleado_id = :empleadoId', { empleadoId: filtros.empleadoId });
        }

        if (filtros.origenCosechaProduccionId) {
            query.andWhere('h.origen_cosecha_produccion_id = :origenId', {
                origenId: filtros.origenCosechaProduccionId,
            });
        }

        const hechos = await query.getMany();
        const resultados: HechoConfirmadoLiquidacionLectura[] = [];

        for (const h of hechos) {
            const dominio = HechoProductivoTypeOrmMapeador.aDominio(h);
            const vig = dominio.versionVigente;

            if (vig.estadoConfirmacion !== EstadoConfirmacionHecho.CONFIRMADO) {
                continue;
            }

            if (filtros.periodo) {
                const fechaIso = (dominio.actualizadoEn || dominio.creadoEn).toISOString();
                if (!fechaIso.startsWith(filtros.periodo)) {
                    continue;
                }
            }

            resultados.push({
                hechoProductivoId: dominio.id,
                versionId: vig.id,
                origenCosechaProduccionId: dominio.origenCosechaProduccionId,
                empleadoId: dominio.empleadoId,
                cantidad: vig.cantidad.valor,
                unidadCodigo: vig.unidad.codigo,
                unidadSimbolo: vig.unidad.simbolo,
                unidadMagnitud: vig.unidad.magnitud,
                numeroVersion: vig.numero,
                confirmadoEn: dominio.actualizadoEn,
            });
        }

        return resultados;
    }
}
