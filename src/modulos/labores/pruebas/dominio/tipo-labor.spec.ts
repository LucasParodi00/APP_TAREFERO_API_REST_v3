import { TipoLabor } from '../../dominio/entidades/tipo-labor.entidad';
import { MagnitudConfiguracion } from '../../dominio/entidades/magnitud-configuracion.entidad';
import { CodigoTipoLabor } from '../../dominio/objetos-valor/codigo-tipo-labor.vo';
import { NombreTipoLabor } from '../../dominio/objetos-valor/nombre-tipo-labor.vo';
import { EstadoTipoLabor, TipoContextoRequerido, TipoMagnitud } from '../../dominio/enumeraciones';
import {
    ErrorTenantInvalido,
    ErrorTipoLaborInvalido,
    ErrorMagnitudRequerida,
    ErrorContextoInvalido,
} from '../../dominio/errores/errores-labores';

describe('T02 - Agregado TipoLabor y Entidad MagnitudConfiguracion (Dominio)', () => {
    const empresaIdValida = '018f3a2b-8c6e-7000-8000-000000000001';
    const unidadSuperficieValida = '01a20d79-0207-729e-9f80-f4164702bb85'; // Hectárea
    const unidadCantidadValida = '01a20d79-0207-729e-9f81-07f37fbd54bd'; // Unidad

    describe('MagnitudConfiguracion', () => {
        it('debe crear una magnitud de TIEMPO con unidadId nula', () => {
            const mag = MagnitudConfiguracion.crear({
                tipoMagnitud: TipoMagnitud.TIEMPO,
                requeridaParaConfirmar: true,
                permiteAtribucionIndividual: true,
            });
            expect(mag.tipoMagnitud).toBe(TipoMagnitud.TIEMPO);
            expect(mag.unidadId).toBeNull();
            expect(mag.requeridaParaConfirmar).toBe(true);
            expect(mag.permiteAtribucionIndividual).toBe(true);
        });

        it('debe crear una magnitud de SUPERFICIE con unidadId válida', () => {
            const mag = MagnitudConfiguracion.crear({
                tipoMagnitud: TipoMagnitud.SUPERFICIE,
                unidadId: unidadSuperficieValida,
                requeridaParaConfirmar: true,
                permiteAtribucionIndividual: false,
            });
            expect(mag.tipoMagnitud).toBe(TipoMagnitud.SUPERFICIE);
            expect(mag.unidadId).toBe(unidadSuperficieValida);
        });

        it('debe rechazar SUPERFICIE o CANTIDAD si no se especifica unidadId con ErrorMagnitudRequerida', () => {
            expect(() =>
                MagnitudConfiguracion.crear({
                    tipoMagnitud: TipoMagnitud.SUPERFICIE,
                    unidadId: null,
                    requeridaParaConfirmar: true,
                    permiteAtribucionIndividual: false,
                }),
            ).toThrow(ErrorMagnitudRequerida);

            expect(() =>
                MagnitudConfiguracion.crear({
                    tipoMagnitud: TipoMagnitud.CANTIDAD,
                    requeridaParaConfirmar: false,
                    permiteAtribucionIndividual: false,
                }),
            ).toThrow(ErrorMagnitudRequerida);
        });
    });

    describe('TipoLabor (Agregado)', () => {
        it('debe crear un TipoLabor nuevo en estado ACTIVO y versión 1 (LAB-BR-002, LAB-BR-001)', () => {
            const mag = MagnitudConfiguracion.crear({
                tipoMagnitud: TipoMagnitud.SUPERFICIE,
                unidadId: unidadSuperficieValida,
                requeridaParaConfirmar: true,
                permiteAtribucionIndividual: false,
            });

            const tipo = TipoLabor.crear({
                empresaId: empresaIdValida,
                codigo: new CodigoTipoLabor('COSECHA_MECANIZADA'),
                nombre: new NombreTipoLabor('Cosecha de Yerba Mate'),
                descripcion: 'Labor de cosecha mecanizada',
                contextosRequeridos: [TipoContextoRequerido.LOTE, TipoContextoRequerido.IMPLANTACION],
                magnitudes: [mag],
            });

            expect(tipo.id).toBeDefined();
            expect(tipo.empresaId).toBe(empresaIdValida);
            expect(tipo.codigo.valor).toBe('COSECHA_MECANIZADA');
            expect(tipo.nombre.valor).toBe('Cosecha de Yerba Mate');
            expect(tipo.descripcion).toBe('Labor de cosecha mecanizada');
            expect(tipo.estado).toBe(EstadoTipoLabor.ACTIVO);
            expect(tipo.version).toBe(1);
            expect(tipo.contextosRequeridos).toHaveLength(2);
            expect(tipo.magnitudes).toHaveLength(1);
        });

        it('debe rechazar empresaId inválida con ErrorTenantInvalido (LAB-BR-001)', () => {
            expect(() =>
                TipoLabor.crear({
                    empresaId: '',
                    codigo: new CodigoTipoLabor('PODA'),
                    nombre: new NombreTipoLabor('Poda'),
                    contextosRequeridos: [],
                    magnitudes: [],
                }),
            ).toThrow(ErrorTenantInvalido);
        });

        it('debe rechazar descripción mayor a 1000 caracteres con ErrorTipoLaborInvalido', () => {
            expect(() =>
                TipoLabor.crear({
                    empresaId: empresaIdValida,
                    codigo: new CodigoTipoLabor('PODA'),
                    nombre: new NombreTipoLabor('Poda'),
                    descripcion: 'X'.repeat(1001),
                    contextosRequeridos: [],
                    magnitudes: [],
                }),
            ).toThrow(ErrorTipoLaborInvalido);
        });

        it('debe rechazar magnitudes duplicadas con ErrorMagnitudRequerida', () => {
            const mag1 = MagnitudConfiguracion.crear({
                tipoMagnitud: TipoMagnitud.TIEMPO,
                requeridaParaConfirmar: true,
                permiteAtribucionIndividual: false,
            });
            const mag2 = MagnitudConfiguracion.crear({
                tipoMagnitud: TipoMagnitud.TIEMPO,
                requeridaParaConfirmar: false,
                permiteAtribucionIndividual: true,
            });

            expect(() =>
                TipoLabor.crear({
                    empresaId: empresaIdValida,
                    codigo: new CodigoTipoLabor('PODA'),
                    nombre: new NombreTipoLabor('Poda'),
                    contextosRequeridos: [],
                    magnitudes: [mag1, mag2],
                }),
            ).toThrow(ErrorMagnitudRequerida);
        });

        it('debe permitir modificar nombre, descripción, contextos y magnitudes incrementando versión', () => {
            const tipo = TipoLabor.crear({
                empresaId: empresaIdValida,
                codigo: new CodigoTipoLabor('FERTILIZACION'),
                nombre: new NombreTipoLabor('Fertilización'),
                contextosRequeridos: [TipoContextoRequerido.LOTE],
                magnitudes: [],
            });

            const nuevaMag = MagnitudConfiguracion.crear({
                tipoMagnitud: TipoMagnitud.CANTIDAD,
                unidadId: unidadCantidadValida,
                requeridaParaConfirmar: true,
                permiteAtribucionIndividual: true,
            });

            tipo.modificar({
                nombre: new NombreTipoLabor('Fertilización Foliar'),
                descripcion: 'Aplicación foliar de nutrientes',
                contextosRequeridos: [TipoContextoRequerido.LOTE, TipoContextoRequerido.CICLO],
                magnitudes: [nuevaMag],
            });

            expect(tipo.codigo.valor).toBe('FERTILIZACION'); // Inmutable
            expect(tipo.nombre.valor).toBe('Fertilización Foliar');
            expect(tipo.descripcion).toBe('Aplicación foliar de nutrientes');
            expect(tipo.version).toBe(2);
            expect(tipo.contextosRequeridos).toContain(TipoContextoRequerido.CICLO);
            expect(tipo.magnitudes).toHaveLength(1);
        });

        it('debe inactivar y reactivar el TipoLabor preservando histórico (LAB-BR-002, LAB-BR-003)', () => {
            const tipo = TipoLabor.crear({
                empresaId: empresaIdValida,
                codigo: new CodigoTipoLabor('DESMALEZADO'),
                nombre: new NombreTipoLabor('Desmalezado Manual'),
                contextosRequeridos: [],
                magnitudes: [],
            });

            expect(tipo.estado).toBe(EstadoTipoLabor.ACTIVO);

            tipo.inactivar();
            expect(tipo.estado).toBe(EstadoTipoLabor.INACTIVO);
            expect(tipo.version).toBe(2);

            tipo.activar();
            expect(tipo.estado).toBe(EstadoTipoLabor.ACTIVO);
            expect(tipo.version).toBe(3);
        });

        it('debe rechazar eliminación física de un Tipo de Labor con ErrorTipoLaborInvalido (LAB-BR-002)', () => {
            const tipo = TipoLabor.crear({
                empresaId: empresaIdValida,
                codigo: new CodigoTipoLabor('RASTREADO'),
                nombre: new NombreTipoLabor('Rastreado'),
                contextosRequeridos: [],
                magnitudes: [],
            });

            expect(() => tipo.eliminar()).toThrow(ErrorTipoLaborInvalido);
        });
    });
});
