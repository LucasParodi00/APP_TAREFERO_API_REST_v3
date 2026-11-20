/* eslint-disable @typescript-eslint/unbound-method */
import type { DataSource } from 'typeorm';
import { AdaptadorConsultaLotesActivos } from '../../infraestructura/adaptadores/consulta-lotes-activos.adaptador';

describe('T12 - AdaptadorConsultaLotesActivos (TER-BR-023)', () => {
    let dataSourceMock: jest.Mocked<DataSource>;

    beforeEach(() => {
        dataSourceMock = {
            query: jest.fn(),
        } as unknown as jest.Mocked<DataSource>;
    });

    it('debe devolver true si la chacra tiene lotes activos', async () => {
        (dataSourceMock.query as jest.Mock).mockResolvedValueOnce([{ total: '2' }]);

        const adaptador = new AdaptadorConsultaLotesActivos(dataSourceMock);
        const tiene = await adaptador.tieneLotesActivos('cha-001');

        expect(tiene).toBe(true);
        expect(dataSourceMock.query).toHaveBeenCalledWith(expect.stringContaining("WHERE chacra_id = $1 AND estado = 'ACTIVO'"), [
            'cha-001',
        ]);
    });

    it('debe devolver false si la chacra no tiene lotes activos', async () => {
        (dataSourceMock.query as jest.Mock).mockResolvedValueOnce([{ total: '0' }]);

        const adaptador = new AdaptadorConsultaLotesActivos(dataSourceMock);
        const tiene = await adaptador.tieneLotesActivos('cha-001');

        expect(tiene).toBe(false);
    });
});
