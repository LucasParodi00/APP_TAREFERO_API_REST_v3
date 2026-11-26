import { HechoProductivo } from '../../dominio/agregados/hecho-productivo';
import { CantidadProductiva } from '../../dominio/objetos-valor/cantidad-productiva.vo';
import { UnidadMedidaSnapshot } from '../../dominio/objetos-valor/unidad-medida-snapshot.vo';
import { MotivoModificacion } from '../../dominio/objetos-valor/motivo-modificacion.vo';
import { EstadoConfirmacionHecho } from '../../dominio/enumeraciones/estado-confirmacion-hecho.enum';
import { HechoProductivoTypeOrmMapeador } from '../../infraestructura/persistencia/mapeadores/hecho-productivo.typeorm-mapeador';

describe('T06 - Infraestructura Cosechas: Mapeador TypeORM', () => {
    const empresaId = '01a20d79-0001-7000-8000-000000000001';
    const empleadoId = '01a20d79-0002-7000-8000-000000000002';
    const origenId = '01a20d79-0003-7000-8000-000000000003';
    const actorCuentaId = '01a20d79-0004-7000-8000-000000000004';
    const fechaHora = new Date('2026-11-25T10:00:00Z');

    const unidadKg = new UnidadMedidaSnapshot('01a20d79-0203-7748-bc3e-c767c59929db', 'KILOGRAMO', 'kg', 'MASA');

    it('debe mapear bidireccionalmente un agregado completo preservando versiones y eventos', () => {
        const hecho = HechoProductivo.registrar({
            id: '01a20d79-0010-7000-8000-000000000010',
            empresaId,
            origenCosechaProduccionId: origenId,
            empleadoId,
            cantidad: new CantidadProductiva(120),
            unidad: unidadKg,
            creadoEn: fechaHora,
        });

        hecho.confirmar(actorCuentaId, fechaHora);
        hecho.corregir({
            nuevaVersionId: '01a20d79-0020-7000-8000-000000000020',
            eventoId: '01a20d79-0030-7000-8000-000000000030',
            nuevaCantidad: new CantidadProductiva(135.5),
            nuevaUnidad: unidadKg,
            actorCuentaId,
            motivo: new MotivoModificacion('Error de tara en báscula'),
            fecha: new Date('2026-11-25T11:00:00Z'),
        });

        const orm = HechoProductivoTypeOrmMapeador.aOrm(hecho);
        expect(orm.id).toBe(hecho.id);
        expect(orm.versiones.length).toBe(2);
        expect(orm.eventos.length).toBe(1);

        const reconstituido = HechoProductivoTypeOrmMapeador.aDominio(orm);
        expect(reconstituido.id).toBe(hecho.id);
        expect(reconstituido.empresaId).toBe(hecho.empresaId);
        expect(reconstituido.versionVigente.numero).toBe(2);
        expect(reconstituido.versionVigente.cantidad.valor).toBe(135.5);
        expect(reconstituido.versionVigente.estadoConfirmacion).toBe(EstadoConfirmacionHecho.CONFIRMADO);
        expect(reconstituido.eventos.length).toBe(1);
        expect(reconstituido.eventos[0].motivo.valor).toBe('Error de tara en báscula');
    });
});
