import { IdentificadorUuid, FechaCivil, FechaHoraUtc } from '../../../../comun/dominio';
import { EstadoCuadrilla } from '../../dominio/enumeraciones';
import { CodigoCuadrilla, NombreCuadrilla } from '../../dominio/objetos-valor';
import { Cuadrilla } from '../../dominio/agregados/cuadrilla';
import { MapeadorCuadrillaTypeOrm } from '../../infraestructura/persistencia/mapeador-cuadrilla.typeorm';
import { CrearTablasCuadrillas1732000000000 } from '../../../../../migraciones/personal/1732000000000-CrearTablasCuadrillas';

describe('T11 — Infraestructura: Entidades TypeORM, Mapeador y Migración de Cuadrillas', () => {
    const empresaId = '018f2d5c-9c76-7889-b88d-71b34fa365ba';
    const cuadrillaId = '018f2d5c-9c76-7889-b88d-71b34fa36501';
    const capataz1Id = '018f2d5c-9c76-7889-b88d-71b34fa365bb';
    const capataz2Id = '018f2d5c-9c76-7889-b88d-71b34fa365bc';
    const empleado1Id = '018f2d5c-9c76-7889-b88d-71b34fa365c1';
    const empleado2Id = '018f2d5c-9c76-7889-b88d-71b34fa365c2';

    it('MapeadorCuadrillaTypeOrm: round-trip dominio -> persistencia -> dominio conserva todos los datos', () => {
        const ahora = new FechaHoraUtc('2025-01-01T08:00:00.000Z');
        const cuadrilla = Cuadrilla.crearNueva({
            id: new IdentificadorUuid(cuadrillaId),
            empresaId: new IdentificadorUuid(empresaId),
            codigo: CodigoCuadrilla.crear('B12'),
            nombre: NombreCuadrilla.crear('Cuadrilla Los Ceibos'),
            creadorEmpleadoId: new IdentificadorUuid(capataz1Id),
            ahora,
        });

        // Agregamos integrantes
        cuadrilla.incorporarIntegrante(new IdentificadorUuid(empleado1Id), new FechaCivil('2025-01-02'));
        cuadrilla.incorporarIntegrante(new IdentificadorUuid(empleado2Id), new FechaCivil('2025-01-02'));

        // Designamos líder
        cuadrilla.designarLider(new IdentificadorUuid(empleado1Id), new FechaCivil('2025-01-03'));

        // Reasignamos capataz
        cuadrilla.reasignarResponsable(
            new IdentificadorUuid(capataz2Id),
            new IdentificadorUuid(capataz1Id),
            new FechaHoraUtc('2025-01-04T10:00:00.000Z'),
        );

        // Convertir a persistencia
        const entidadTypeOrm = MapeadorCuadrillaTypeOrm.aPersistencia(cuadrilla);

        expect(entidadTypeOrm.id).toBe(cuadrillaId);
        expect(entidadTypeOrm.empresaId).toBe(empresaId);
        expect(entidadTypeOrm.codigo).toBe('B12');
        expect(entidadTypeOrm.nombre).toBe('Cuadrilla Los Ceibos');
        expect(entidadTypeOrm.estado).toBe(EstadoCuadrilla.ACTIVA);
        expect(entidadTypeOrm.creadorEmpleadoId).toBe(capataz1Id);
        expect(entidadTypeOrm.responsabilidades).toHaveLength(2);
        expect(entidadTypeOrm.membresias).toHaveLength(2);
        expect(entidadTypeOrm.liderazgos).toHaveLength(1);

        // Reconstituir a dominio
        const reconstruida = MapeadorCuadrillaTypeOrm.aDominio(entidadTypeOrm);

        expect(reconstruida.id.valor).toBe(cuadrilla.id.valor);
        expect(reconstruida.empresaId.valor).toBe(cuadrilla.empresaId.valor);
        expect(reconstruida.codigo.valor).toBe('B12');
        expect(reconstruida.nombre.valor).toBe('Cuadrilla Los Ceibos');
        expect(reconstruida.estado).toBe(EstadoCuadrilla.ACTIVA);
        expect(reconstruida.creadorEmpleadoId.valor).toBe(capataz1Id);
        expect(reconstruida.responsabilidades).toHaveLength(2);
        expect(reconstruida.responsableVigente()?.capatazEmpleadoId.valor).toBe(capataz2Id);
        expect(reconstruida.membresias).toHaveLength(2);
        expect(reconstruida.integrantesVigentes()).toHaveLength(2);
        expect(reconstruida.liderazgos).toHaveLength(1);
        expect(reconstruida.liderVigente()?.empleadoId.valor).toBe(empleado1Id);
    });

    it('migración 1732000000000-CrearTablasCuadrillas debe definir métodos up y down', () => {
        const migracion = new CrearTablasCuadrillas1732000000000();
        expect(typeof migracion.up).toBe('function');
        expect(typeof migracion.down).toBe('function');
    });
});
