import { QueryRunner } from 'typeorm';
import { CrearTablasContextoProductivo1732100000000 } from '../../../../../migraciones/contexto-productivo/1732100000000-CrearTablasContextoProductivo';
import {
    CultivoTypeOrmEntity,
    VariedadTypeOrmEntity,
    PerfilCultivoTypeOrmEntity,
    VersionPerfilCultivoTypeOrmEntity,
    CampoPerfilTypeOrmEntity,
    HabilitacionCultivoEmpresaTypeOrmEntity,
    HabilitacionVariedadEmpresaTypeOrmEntity,
    EstadoFenologicoTypeOrmEntity,
} from '../../infraestructura/persistencia/typeorm/entidades';

describe('T13 — Infraestructura: Entidades TypeORM y migración de tablas (CUL-ENT-001..004, 009..012)', () => {
    it('Instancia y define propiedades de las 8 entidades TypeORM', () => {
        const cultivo = new CultivoTypeOrmEntity();
        cultivo.id = 'c1';
        cultivo.codigo = 'YERBA';
        cultivo.nombre = 'Yerba';
        cultivo.nombreNormalizado = 'yerba';
        cultivo.estado = 'ACTIVO';
        expect(cultivo.codigo).toBe('YERBA');

        const variedad = new VariedadTypeOrmEntity();
        variedad.id = 'v1';
        variedad.cultivoId = 'c1';
        variedad.codigo = 'VAR1';
        variedad.nombre = 'Var 1';
        variedad.nombreNormalizado = 'var 1';
        variedad.estado = 'ACTIVA';
        expect(variedad.cultivoId).toBe('c1');

        const perfil = new PerfilCultivoTypeOrmEntity();
        perfil.id = 'p1';
        perfil.cultivoId = 'c1';
        perfil.alcance = 'BASE';
        perfil.nombre = 'Perfil Base';
        expect(perfil.alcance).toBe('BASE');

        const version = new VersionPerfilCultivoTypeOrmEntity();
        version.id = 'ver1';
        version.perfilId = 'p1';
        version.numero = 1;
        version.estado = 'BORRADOR';
        expect(version.numero).toBe(1);

        const campo = new CampoPerfilTypeOrmEntity();
        campo.id = 'cp1';
        campo.versionPerfilId = 'ver1';
        campo.codigo = 'CAMPO1';
        campo.nombre = 'Campo 1';
        campo.destino = 'COSECHA';
        campo.tipo = 'TEXTO';
        campo.obligatorio = true;
        campo.orden = 1;
        expect(campo.codigo).toBe('CAMPO1');

        const habCultivo = new HabilitacionCultivoEmpresaTypeOrmEntity();
        habCultivo.id = 'hc1';
        habCultivo.empresaId = 'e1';
        habCultivo.cultivoId = 'c1';
        habCultivo.estado = 'HABILITADA';
        expect(habCultivo.estado).toBe('HABILITADA');

        const habVar = new HabilitacionVariedadEmpresaTypeOrmEntity();
        habVar.id = 'hv1';
        habVar.empresaId = 'e1';
        habVar.variedadId = 'v1';
        habVar.cultivoId = 'c1';
        habVar.estado = 'HABILITADA';
        expect(habVar.variedadId).toBe('v1');

        const estadoFeno = new EstadoFenologicoTypeOrmEntity();
        estadoFeno.id = 'ef1';
        estadoFeno.empresaId = 'e1';
        estadoFeno.cultivoId = 'c1';
        estadoFeno.codigo = 'BROTACION';
        estadoFeno.nombre = 'Brotación';
        estadoFeno.orden = 1;
        estadoFeno.estado = 'ACTIVO';
        expect(estadoFeno.codigo).toBe('BROTACION');
    });

    it('La migración ejecuta up y down sobre el queryRunner', async () => {
        const tablasCreadas: string[] = [];
        const queriesEjecutadas: string[] = [];
        const tablasEliminadas: string[] = [];

        const queryRunnerMock = {
            createTable: jest.fn().mockImplementation((table: { name: string }) => {
                tablasCreadas.push(table.name);
                return Promise.resolve();
            }),
            query: jest.fn().mockImplementation((q: string) => {
                queriesEjecutadas.push(q);
                return Promise.resolve();
            }),
            dropTable: jest.fn().mockImplementation((tableName: string) => {
                tablasEliminadas.push(tableName);
                return Promise.resolve();
            }),
        } as unknown as QueryRunner;

        const migracion = new CrearTablasContextoProductivo1732100000000();

        // Ejecutar UP
        await migracion.up(queryRunnerMock);

        expect(tablasCreadas).toHaveLength(8);
        expect(tablasCreadas).toContain('cultivos');
        expect(tablasCreadas).toContain('variedades');
        expect(tablasCreadas).toContain('perfiles_cultivo');
        expect(tablasCreadas).toContain('versiones_perfil_cultivo');
        expect(tablasCreadas).toContain('campos_perfil');
        expect(tablasCreadas).toContain('habilitaciones_cultivo_empresa');
        expect(tablasCreadas).toContain('habilitaciones_variedad_empresa');
        expect(tablasCreadas).toContain('estados_fenologicos');
        expect(queriesEjecutadas.some((q) => q.includes('uq_version_perfil_publicada'))).toBe(true);

        // Ejecutar DOWN
        await migracion.down(queryRunnerMock);

        expect(tablasEliminadas).toHaveLength(8);
        expect(tablasEliminadas[0]).toBe('estados_fenologicos');
        expect(tablasEliminadas[tablasEliminadas.length - 1]).toBe('cultivos');
    });
});
