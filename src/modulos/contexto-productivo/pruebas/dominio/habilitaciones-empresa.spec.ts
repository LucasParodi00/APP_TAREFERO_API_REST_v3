import { randomUUID } from 'crypto';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { EstadoHabilitacion } from '../../dominio/enumeraciones';
import { ErrorVariedadNoHabilitada, ErrorHabilitacionHistoricaInalterable } from '../../dominio/errores';
import { HabilitacionCultivoEmpresa } from '../../dominio/agregados/habilitacion-cultivo-empresa';
import { HabilitacionVariedadEmpresa } from '../../dominio/agregados/habilitacion-variedad-empresa';

describe('T04 — Dominio: Habilitaciones por Empresa (CUL-ENT-009, CUL-ENT-010, CUL-BR-003, CUL-BR-023, CUL-BR-024)', () => {
    const generarId = () => new IdentificadorUuid(randomUUID());

    describe('HabilitacionCultivoEmpresa (CUL-ENT-009, CUL-BR-003, CUL-BR-024)', () => {
        it('crea una habilitación de cultivo para una empresa en estado HABILITADA', () => {
            const empresaId = generarId();
            const cultivoId = generarId();
            const hab = HabilitacionCultivoEmpresa.crear({
                id: generarId(),
                empresaId,
                cultivoId,
            });

            expect(hab.empresaId.valor).toBe(empresaId.valor);
            expect(hab.cultivoId.valor).toBe(cultivoId.valor);
            expect(hab.estado).toBe(EstadoHabilitacion.HABILITADA);
            expect(hab.estaHabilitada()).toBe(true);
        });

        it('permite inhabilitar y volver a habilitar (CUL-BR-024)', () => {
            const hab = HabilitacionCultivoEmpresa.crear({
                id: generarId(),
                empresaId: generarId(),
                cultivoId: generarId(),
            });

            hab.inhabilitar();
            expect(hab.estado).toBe(EstadoHabilitacion.INHABILITADA);
            expect(hab.estaHabilitada()).toBe(false);

            hab.habilitar();
            expect(hab.estado).toBe(EstadoHabilitacion.HABILITADA);
            expect(hab.estaHabilitada()).toBe(true);
        });

        it('rechaza alteración de referencias históricas al inhabilitar (CUL-BR-024)', () => {
            const hab = HabilitacionCultivoEmpresa.crear({
                id: generarId(),
                empresaId: generarId(),
                cultivoId: generarId(),
            });

            expect(() => hab.validarAlteracionHistorica(true)).toThrow(ErrorHabilitacionHistoricaInalterable);
            expect(() => hab.validarAlteracionHistorica(false)).not.toThrow();
        });
    });

    describe('HabilitacionVariedadEmpresa (CUL-ENT-010, CUL-BR-023, CUL-BR-024)', () => {
        it('crea una habilitación de variedad condicionada a que su cultivo esté habilitado (CUL-BR-023)', () => {
            const empresaId = generarId();
            const variedadId = generarId();
            const cultivoId = generarId();

            // Si el cultivo NO está habilitado, rechaza la habilitación de la variedad
            expect(() =>
                HabilitacionVariedadEmpresa.crear({
                    id: generarId(),
                    empresaId,
                    variedadId,
                    cultivoId,
                    cultivoEstaHabilitado: false,
                }),
            ).toThrow(ErrorVariedadNoHabilitada);

            // Si el cultivo SÍ está habilitado, se crea en estado HABILITADA
            const habVar = HabilitacionVariedadEmpresa.crear({
                id: generarId(),
                empresaId,
                variedadId,
                cultivoId,
                cultivoEstaHabilitado: true,
            });

            expect(habVar.estado).toBe(EstadoHabilitacion.HABILITADA);
            expect(habVar.estaHabilitada()).toBe(true);
        });

        it('validarUsoEnImplantacion: rechaza si la variedad está inhabilitada o si el cultivo está inhabilitado (CUL-BR-023)', () => {
            const habVar = HabilitacionVariedadEmpresa.crear({
                id: generarId(),
                empresaId: generarId(),
                variedadId: generarId(),
                cultivoId: generarId(),
                cultivoEstaHabilitado: true,
            });

            // Ambos habilitados -> válido
            expect(() => habVar.validarUsoEnImplantacion(true)).not.toThrow();

            // Variedad habilitada pero cultivo inhabilitado -> rechaza (CUL-BR-023)
            expect(() => habVar.validarUsoEnImplantacion(false)).toThrow(ErrorVariedadNoHabilitada);

            // Variedad inhabilitada -> rechaza
            habVar.inhabilitar();
            expect(() => habVar.validarUsoEnImplantacion(true)).toThrow(ErrorVariedadNoHabilitada);
        });
    });
});
