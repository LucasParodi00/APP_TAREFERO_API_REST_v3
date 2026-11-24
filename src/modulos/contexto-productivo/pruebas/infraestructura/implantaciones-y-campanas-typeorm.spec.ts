import { QueryRunner } from 'typeorm';
import { CrearTablasImplantacionesYCampanas1732140000000 } from '../../../../../migraciones/contexto-productivo/1732140000000-CrearTablasImplantacionesYCampanas';
import {
    ImplantacionTypeOrmEntity,
    CampanaTypeOrmEntity,
    AlcanceCampanaTypeOrmEntity,
    CicloProductivoTypeOrmEntity,
} from '../../infraestructura/persistencia/typeorm/entidades';

describe('T10 — Infraestructura: Entidades TypeORM y migración de tablas para Implantaciones y Campañas (CUL-ENT-005..008)', () => {
    it('instancia y define propiedades de las 4 entidades TypeORM', () => {
        const imp = new ImplantacionTypeOrmEntity();
        imp.id = 'imp-1';
        imp.empresaId = 'emp-1';
        imp.loteId = 'lote-1';
        imp.cultivoId = 'cul-1';
        imp.variedadId = 'var-1';
        imp.superficieHectareas = 15.5;
        imp.sector = 'Sector A';
        imp.sectorNormalizado = 'sector a';
        imp.fechaImplantacion = '2026-01-01';
        imp.estado = 'ACTIVA';
        imp.fechaFinalizacion = null;
        imp.motivoFinalizacion = null;
        imp.version = 1;
        expect(imp.superficieHectareas).toBe(15.5);
        expect(imp.estado).toBe('ACTIVA');

        const camp = new CampanaTypeOrmEntity();
        camp.id = 'camp-1';
        camp.empresaId = 'emp-1';
        camp.nombre = 'Campaña 2026';
        camp.nombreNormalizado = 'campana 2026';
        camp.fechaInicio = '2026-01-01';
        camp.fechaFinTentativa = '2026-12-31';
        camp.fechaFinReal = null;
        camp.estado = 'BORRADOR';
        camp.version = 1;
        camp.alcances = [];
        camp.ciclos = [];
        expect(camp.nombre).toBe('Campaña 2026');
        expect(camp.estado).toBe('BORRADOR');

        const alc = new AlcanceCampanaTypeOrmEntity();
        alc.id = 'alc-1';
        alc.campanaId = 'camp-1';
        alc.loteId = 'lote-1';
        alc.implantacionId = 'imp-1';
        alc.origen = 'INICIAL';
        expect(alc.origen).toBe('INICIAL');

        const ciclo = new CicloProductivoTypeOrmEntity();
        ciclo.id = 'ciclo-1';
        ciclo.campanaId = 'camp-1';
        ciclo.implantacionId = 'imp-1';
        ciclo.loteId = 'lote-1';
        ciclo.estado = 'ACTIVO';
        ciclo.fechaInicio = '2026-01-01';
        ciclo.fechaFin = null;
        ciclo.motivoFinalizacion = null;
        expect(ciclo.estado).toBe('ACTIVO');
    });

    it('ejecuta los métodos up y down de la migración en un mock de QueryRunner', async () => {
        const tablasCreadas: string[] = [];
        const fksCreadas: string[] = [];
        const tablasBorradas: string[] = [];

        const mockQueryRunner = {
            createTable: jest.fn().mockImplementation((table: any) => {
                tablasCreadas.push(table.name);
                return Promise.resolve();
            }),
            createForeignKey: jest.fn().mockImplementation((table: string, fk: any) => {
                fksCreadas.push(`${table}->${fk.name}`);
                return Promise.resolve();
            }),
            dropTable: jest.fn().mockImplementation((tableName: string) => {
                tablasBorradas.push(tableName);
                return Promise.resolve();
            }),
        } as unknown as QueryRunner;

        const migracion = new CrearTablasImplantacionesYCampanas1732140000000();

        await migracion.up(mockQueryRunner);
        expect(tablasCreadas).toEqual(['implantaciones', 'campanas', 'alcances_campana', 'ciclos_productivos']);
        expect(fksCreadas).toContain('alcances_campana->fk_alcance_campana_campana');
        expect(fksCreadas).toContain('ciclos_productivos->fk_ciclos_productivos_campana');

        await migracion.down(mockQueryRunner);
        expect(tablasBorradas).toEqual(['ciclos_productivos', 'alcances_campana', 'campanas', 'implantaciones']);
    });
});
