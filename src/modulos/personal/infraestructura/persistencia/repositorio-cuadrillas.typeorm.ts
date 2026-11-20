import { Repository } from 'typeorm';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { CodigoCuadrilla } from '../../dominio/objetos-valor';
import { Cuadrilla } from '../../dominio/agregados/cuadrilla';
import { RepositorioCuadrillas } from '../../dominio/repositorios/repositorio-cuadrillas';
import { CuadrillaTypeOrmEntity } from './cuadrilla.typeorm-entity';
import { MapeadorCuadrillaTypeOrm } from './mapeador-cuadrilla.typeorm';

export class RepositorioCuadrillasTypeOrm implements RepositorioCuadrillas {
    constructor(private readonly repo: Repository<CuadrillaTypeOrmEntity>) {}

    async guardar(cuadrilla: Cuadrilla): Promise<void> {
        const entity = MapeadorCuadrillaTypeOrm.aPersistencia(cuadrilla);
        await this.repo.save(entity);
    }

    async buscarPorId(empresaId: IdentificadorUuid, id: IdentificadorUuid): Promise<Cuadrilla | null> {
        const entity = await this.repo.findOne({
            where: { id: id.valor, empresaId: empresaId.valor },
            relations: { responsabilidades: true, membresias: true, liderazgos: true },
        });

        if (!entity) {
            return null;
        }

        return MapeadorCuadrillaTypeOrm.aDominio(entity);
    }

    async buscarPorCodigo(empresaId: IdentificadorUuid, codigo: CodigoCuadrilla): Promise<Cuadrilla | null> {
        const entity = await this.repo.findOne({
            where: { codigo: codigo.valor, empresaId: empresaId.valor },
            relations: { responsabilidades: true, membresias: true, liderazgos: true },
        });

        if (!entity) {
            return null;
        }

        return MapeadorCuadrillaTypeOrm.aDominio(entity);
    }

    async obtenerUltimoOrdinal(empresaId: IdentificadorUuid): Promise<number> {
        const cuadrillas = await this.repo.find({
            where: { empresaId: empresaId.valor },
            select: { id: true, codigo: true },
        });

        if (!cuadrillas || cuadrillas.length === 0) {
            return 0;
        }

        let maxOrdinal = 0;
        for (const c of cuadrillas) {
            try {
                const codigoVo = CodigoCuadrilla.crear(c.codigo);
                const ord = codigoVo.aOrdinal();
                if (ord > maxOrdinal) {
                    maxOrdinal = ord;
                }
            } catch {
                // Si el formato de algún código no es parseable como ordinal, se ignora
            }
        }

        return maxOrdinal;
    }
}
