import { randomUUID } from 'crypto';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { EstadoCultivo, EstadoVariedad } from '../../dominio/enumeraciones';
import { CodigoCultivo, NombreCultivo, CodigoVariedad, NombreVariedad } from '../../dominio/objetos-valor';
import { ErrorCultivoDuplicado, ErrorVariedadInvalida, ErrorRegistroHistoricoEnUso } from '../../dominio/errores';
import { Cultivo } from '../../dominio/agregados/cultivo';
import { Variedad } from '../../dominio/agregados/variedad';

describe('T02 — Dominio: Raíces Cultivo y Variedad (CUL-ENT-001, CUL-ENT-002, CUL-BR-001, CUL-BR-002, CUL-BR-022)', () => {
    const generarId = () => new IdentificadorUuid(randomUUID());

    describe('Agregado Cultivo', () => {
        it('crea un cultivo válido en estado ACTIVO por defecto (CUL-BR-001)', () => {
            const id = generarId();
            const cultivo = Cultivo.crear({
                id,
                codigo: CodigoCultivo.crear('YERBA_MATE'),
                nombre: NombreCultivo.crear('Yerba Mate'),
                descripcion: 'Cultivo tradicional',
            });

            expect(cultivo.id.valor).toBe(id.valor);
            expect(cultivo.codigo.valor).toBe('YERBA_MATE');
            expect(cultivo.nombre.valor).toBe('Yerba Mate');
            expect(cultivo.descripcion).toBe('Cultivo tradicional');
            expect(cultivo.estado).toBe(EstadoCultivo.ACTIVO);
            expect(cultivo.estaActivo()).toBe(true);
        });

        it('permite modificar nombre y descripción respetando límites y normalización', () => {
            const cultivo = Cultivo.crear({
                id: generarId(),
                codigo: CodigoCultivo.crear('TE_NEGRO'),
                nombre: NombreCultivo.crear('Té'),
            });

            cultivo.modificar({
                nombre: NombreCultivo.crear('Té Negro Especial'),
                descripcion: 'Nueva descripción',
            });

            expect(cultivo.nombre.valor).toBe('Té Negro Especial');
            expect(cultivo.descripcion).toBe('Nueva descripción');

            expect(() =>
                cultivo.modificar({
                    nombre: NombreCultivo.crear('Té Negro Especial'),
                    descripcion: 'X'.repeat(1001),
                }),
            ).toThrow(ErrorCultivoDuplicado);
        });

        it('inactiva y reactiva el cultivo sin borrar historia (CUL-BR-001, CUL-BR-022)', () => {
            const cultivo = Cultivo.crear({
                id: generarId(),
                codigo: CodigoCultivo.crear('TABACO'),
                nombre: NombreCultivo.crear('Tabaco Virginia'),
            });

            cultivo.inactivar();
            expect(cultivo.estado).toBe(EstadoCultivo.INACTIVO);
            expect(cultivo.estaActivo()).toBe(false);

            cultivo.reactivar();
            expect(cultivo.estado).toBe(EstadoCultivo.ACTIVO);
            expect(cultivo.estaActivo()).toBe(true);
        });

        it('impide el borrado si posee referencias históricas (CUL-BR-022)', () => {
            const cultivo = Cultivo.crear({
                id: generarId(),
                codigo: CodigoCultivo.crear('YERBA'),
                nombre: NombreCultivo.crear('Yerba Mate'),
            });

            expect(() => cultivo.validarEliminacion(true)).toThrow(ErrorRegistroHistoricoEnUso);
            expect(() => cultivo.validarEliminacion(false)).not.toThrow();
        });
    });

    describe('Agregado Variedad', () => {
        it('crea una variedad asociada a un cultivo en estado ACTIVA (CUL-BR-002)', () => {
            const cultivoId = generarId();
            const variedadId = generarId();

            const variedad = Variedad.crear({
                id: variedadId,
                cultivoId,
                codigo: CodigoVariedad.crear('CRIOLLA'),
                nombre: NombreVariedad.crear('Criolla Tradicional'),
                descripcion: 'Variedad nativa',
            });

            expect(variedad.id.valor).toBe(variedadId.valor);
            expect(variedad.cultivoId.valor).toBe(cultivoId.valor);
            expect(variedad.codigo.valor).toBe('CRIOLLA');
            expect(variedad.nombre.valor).toBe('Criolla Tradicional');
            expect(variedad.estado).toBe(EstadoVariedad.ACTIVA);
            expect(variedad.estaActiva()).toBe(true);
        });

        it('pertenece al cultivo indicado y valida pertenencia (CUL-BR-002)', () => {
            const cultivoId = generarId();
            const otroCultivoId = generarId();

            const variedad = Variedad.crear({
                id: generarId(),
                cultivoId,
                codigo: CodigoVariedad.crear('VAR_01'),
                nombre: NombreVariedad.crear('Variedad 1'),
            });

            expect(variedad.perteneceACultivo(cultivoId)).toBe(true);
            expect(variedad.perteneceACultivo(otroCultivoId)).toBe(false);
        });

        it('inactiva y reactiva la variedad sin borrar historia (CUL-BR-022)', () => {
            const variedad = Variedad.crear({
                id: generarId(),
                cultivoId: generarId(),
                codigo: CodigoVariedad.crear('VAR_02'),
                nombre: NombreVariedad.crear('Variedad 2'),
            });

            variedad.inactivar();
            expect(variedad.estado).toBe(EstadoVariedad.INACTIVA);
            expect(variedad.estaActiva()).toBe(false);

            variedad.reactivar();
            expect(variedad.estado).toBe(EstadoVariedad.ACTIVA);
            expect(variedad.estaActiva()).toBe(true);

            expect(() =>
                variedad.modificar({
                    nombre: NombreVariedad.crear('Variedad 2'),
                    descripcion: 'X'.repeat(1001),
                }),
            ).toThrow(ErrorVariedadInvalida);
        });

        it('impide el borrado de variedad si posee referencias históricas (CUL-BR-022)', () => {
            const variedad = Variedad.crear({
                id: generarId(),
                cultivoId: generarId(),
                codigo: CodigoVariedad.crear('VAR_03'),
                nombre: NombreVariedad.crear('Variedad 3'),
            });

            expect(() => variedad.validarEliminacion(true)).toThrow(ErrorRegistroHistoricoEnUso);
            expect(() => variedad.validarEliminacion(false)).not.toThrow();
        });
    });
});
