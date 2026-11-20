import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { ConsultaLotesActivosPorChacra } from '../../aplicacion/puertos';

interface FilaConteo {
    total?: string;
}

@Injectable()
export class AdaptadorConsultaLotesActivos implements ConsultaLotesActivosPorChacra {
    constructor(private readonly dataSource: DataSource) {}

    public async tieneLotesActivos(chacraId: string): Promise<boolean> {
        const resultado: FilaConteo[] = await this.dataSource.query<FilaConteo[]>(
            `
            SELECT COUNT(*)::text AS total
            FROM lotes
            WHERE chacra_id = $1 AND estado = 'ACTIVO'
            `,
            [chacraId],
        );

        const total = parseInt(resultado[0]?.total ?? '0', 10);
        return total > 0;
    }
}
