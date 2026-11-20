import { randomUUID } from 'crypto';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { EstadoFenologicoEntidad } from '../../dominio/enumeraciones';
import { CodigoEstadoFenologico, OrdenEstadoFenologico } from '../../dominio/objetos-valor';
import {
    ErrorEstadoFenologicoInvalido,
    ErrorCodigoEstadoFenologicoInalterable,
    ErrorEstadoFenologicoInactivo,
    ErrorBorradoEstadoFenologicoNoPermitido,
} from '../../dominio/errores';
import { EstadoFenologico } from '../../dominio/agregados/estado-fenologico';

describe('T05 — Dominio: EstadoFenologico (CUL-ENT-012, CUL-BR-027..031, D-09)', () => {
    const generarId = () => new IdentificadorUuid(randomUUID());

    it('crea un EstadoFenologico válido en estado ACTIVO y orden positivo (CUL-BR-027, CUL-BR-029)', () => {
        const empresaId = generarId();
        const cultivoId = generarId();
        const id = generarId();

        const estado = EstadoFenologico.crear({
            id,
            empresaId,
            cultivoId,
            codigo: CodigoEstadoFenologico.crear('BROTACION'),
            nombre: 'Brotación Temprana',
            descripcion: 'Aparición de brotes nuevos',
            orden: OrdenEstadoFenologico.crear(1),
        });

        expect(estado.id.valor).toBe(id.valor);
        expect(estado.empresaId.valor).toBe(empresaId.valor);
        expect(estado.cultivoId.valor).toBe(cultivoId.valor);
        expect(estado.codigo.valor).toBe('BROTACION');
        expect(estado.nombre).toBe('Brotación Temprana');
        expect(estado.descripcion).toBe('Aparición de brotes nuevos');
        expect(estado.orden.valor).toBe(1);
        expect(estado.estado).toBe(EstadoFenologicoEntidad.ACTIVO);
        expect(estado.estaActivo()).toBe(true);
    });

    it('valida pertenencia estricta por Empresa y Cultivo (CUL-BR-027)', () => {
        const empresaId = generarId();
        const cultivoId = generarId();
        const otraEmpresaId = generarId();
        const otroCultivoId = generarId();

        const estado = EstadoFenologico.crear({
            id: generarId(),
            empresaId,
            cultivoId,
            codigo: CodigoEstadoFenologico.crear('FLORACION'),
            nombre: 'Floración',
            orden: OrdenEstadoFenologico.crear(2),
        });

        expect(() => estado.validarPertenencia(empresaId, cultivoId)).not.toThrow();
        expect(() => estado.validarPertenencia(otraEmpresaId, cultivoId)).toThrow(ErrorEstadoFenologicoInvalido);
        expect(() => estado.validarPertenencia(empresaId, otroCultivoId)).toThrow(ErrorEstadoFenologicoInvalido);
    });

    it('permite modificar nombre y descripción pero conserva el código inalterable (CUL-BR-028)', () => {
        const estado = EstadoFenologico.crear({
            id: generarId(),
            empresaId: generarId(),
            cultivoId: generarId(),
            codigo: CodigoEstadoFenologico.crear('CUAJADO'),
            nombre: 'Cuajado Inicial',
            orden: OrdenEstadoFenologico.crear(3),
        });

        estado.modificarDatos({
            nombre: 'Cuajado de Fruto',
            descripcion: 'Nueva descripción fenológica',
        });

        expect(estado.nombre).toBe('Cuajado de Fruto');
        expect(estado.descripcion).toBe('Nueva descripción fenológica');
        expect(estado.codigo.valor).toBe('CUAJADO');

        // Intento de reemplazar código existente es rechazado
        expect(() => estado.intentarModificarCodigo(CodigoEstadoFenologico.crear('NUEVO_CODIGO'))).toThrow(
            ErrorCodigoEstadoFenologicoInalterable,
        );
    });

    it('permite reordenar el estado conservando código y pertenencia (CUL-BR-029)', () => {
        const estado = EstadoFenologico.crear({
            id: generarId(),
            empresaId: generarId(),
            cultivoId: generarId(),
            codigo: CodigoEstadoFenologico.crear('MADURACION'),
            nombre: 'Maduración',
            orden: OrdenEstadoFenologico.crear(4),
        });

        estado.cambiarOrden(OrdenEstadoFenologico.crear(5));
        expect(estado.orden.valor).toBe(5);
    });

    it('inactiva el estado y rechaza nuevos usos cuando está INACTIVO (CUL-BR-030)', () => {
        const estado = EstadoFenologico.crear({
            id: generarId(),
            empresaId: generarId(),
            cultivoId: generarId(),
            codigo: CodigoEstadoFenologico.crear('SENESCENCIA'),
            nombre: 'Senescencia',
            orden: OrdenEstadoFenologico.crear(6),
        });

        estado.inactivar();
        expect(estado.estado).toBe(EstadoFenologicoEntidad.INACTIVO);
        expect(estado.estaActivo()).toBe(false);

        // Rechaza selección en registros nuevos
        expect(() => estado.validarUsoNuevo()).toThrow(ErrorEstadoFenologicoInactivo);

        estado.reactivar();
        expect(estado.estaActivo()).toBe(true);
        expect(() => estado.validarUsoNuevo()).not.toThrow();
    });

    it('rechaza todo borrado: solo se permite inactivación (CUL-BR-031, D-09)', () => {
        const estado = EstadoFenologico.crear({
            id: generarId(),
            empresaId: generarId(),
            cultivoId: generarId(),
            codigo: CodigoEstadoFenologico.crear('COSECHA_FIN'),
            nombre: 'Fin de Cosecha',
            orden: OrdenEstadoFenologico.crear(7),
        });

        expect(() => estado.rechazarBorrado()).toThrow(ErrorBorradoEstadoFenologicoNoPermitido);
    });
});
