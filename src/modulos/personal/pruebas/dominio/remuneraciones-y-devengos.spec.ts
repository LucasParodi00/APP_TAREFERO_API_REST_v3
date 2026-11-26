import { Dinero, FechaCivil, IdentificadorUuid } from '../../../../comun/dominio';
import { EstadoDevengo, ModalidadRemuneracion, TipoComponenteDevengo } from '../../dominio/enumeraciones';
import { OrigenVersionado, VigenciaTarifa } from '../../dominio/objetos-valor';
import { ConfiguracionRemuneracion, TarifaRemuneracion, DevengoBruto } from '../../dominio/agregados';
import { ComponenteDevengo } from '../../dominio/entidades/componente-devengo';
import {
    ErrorDevengoBrutoInvalido,
    ErrorModalidadRemuneracionInvalida,
    ErrorTarifaRemuneracionInvalida,
} from '../../dominio/errores';

describe('T03 — Dominio: Agregados ConfiguracionRemuneracion, TarifaRemuneracion y DevengoBruto', () => {
    const empresaId = new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa36501');
    const empleadoId = new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa36502');

    describe('ConfiguracionRemuneracion (PER-BR-021 a PER-BR-023)', () => {
        it('debe crear configuración para modalidad MENSUAL con monto base obligatorio', () => {
            const config = ConfiguracionRemuneracion.crear({
                id: new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa36510'),
                empresaId,
                empleadoId,
                modalidad: ModalidadRemuneracion.MENSUAL,
                montoBase: new Dinero('500000.00', 'ARS'),
            });

            expect(config.modalidad).toBe(ModalidadRemuneracion.MENSUAL);
            expect(config.montoBase?.monto).toBe('500000.00');
        });

        it('debe rechazar modalidad MENSUAL o JORNAL o POR_HORA sin monto base', () => {
            expect(() => {
                ConfiguracionRemuneracion.crear({
                    id: new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa36510'),
                    empresaId,
                    empleadoId,
                    modalidad: ModalidadRemuneracion.JORNAL,
                    montoBase: null,
                });
            }).toThrow(ErrorModalidadRemuneracionInvalida);
        });

        it('debe permitir modalidad POR_PRODUCCION o POR_LABOR sin monto base', () => {
            const config = ConfiguracionRemuneracion.crear({
                id: new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa36511'),
                empresaId,
                empleadoId,
                modalidad: ModalidadRemuneracion.POR_PRODUCCION,
                montoBase: null,
            });

            expect(config.modalidad).toBe(ModalidadRemuneracion.POR_PRODUCCION);
            expect(config.montoBase).toBeNull();
        });

        it('debe permitir actualizar la modalidad y el monto base', () => {
            const config = ConfiguracionRemuneracion.crear({
                id: new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa36512'),
                empresaId,
                empleadoId,
                modalidad: ModalidadRemuneracion.JORNAL,
                montoBase: new Dinero('25000.00', 'ARS'),
            });

            config.actualizar(ModalidadRemuneracion.POR_HORA, new Dinero('3500.00', 'ARS'));
            expect(config.modalidad).toBe(ModalidadRemuneracion.POR_HORA);
            expect(config.montoBase?.monto).toBe('3500.00');
        });
    });

    describe('TarifaRemuneracion (PER-BR-024, PER-BR-025)', () => {
        it('debe crear una tarifa variable activa con vigencia válida', () => {
            const tarifa = TarifaRemuneracion.crear({
                id: new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa36520'),
                empresaId,
                concepto: 'Cosecha Yerba Mate Canchada',
                tipoComponente: TipoComponenteDevengo.POR_PRODUCCION,
                valorUnitario: new Dinero('120.50', 'ARS'),
                unidadMedida: 'KG',
                vigencia: VigenciaTarifa.crear(new FechaCivil('2025-01-01')),
            });

            expect(tarifa.concepto).toBe('Cosecha Yerba Mate Canchada');
            expect(tarifa.activo).toBe(true);
            expect(tarifa.estaVigenteEn(new FechaCivil('2025-05-01'))).toBe(true);
        });

        it('debe permitir desactivar la tarifa', () => {
            const tarifa = TarifaRemuneracion.crear({
                id: new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa36521'),
                empresaId,
                concepto: 'Poda de rebaje',
                tipoComponente: TipoComponenteDevengo.POR_LABOR,
                valorUnitario: new Dinero('15000.00', 'ARS'),
                unidadMedida: 'HECTAREA',
                vigencia: VigenciaTarifa.crear(new FechaCivil('2025-01-01')),
            });

            tarifa.desactivar();
            expect(tarifa.activo).toBe(false);
            expect(tarifa.estaVigenteEn(new FechaCivil('2025-05-01'))).toBe(false);
        });

        it('debe rechazar concepto vacío o valor unitario no positivo', () => {
            expect(() => {
                TarifaRemuneracion.crear({
                    id: new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa36522'),
                    empresaId,
                    concepto: '   ',
                    tipoComponente: TipoComponenteDevengo.POR_PRODUCCION,
                    valorUnitario: new Dinero('100.00', 'ARS'),
                    unidadMedida: 'KG',
                    vigencia: VigenciaTarifa.crear(new FechaCivil('2025-01-01')),
                });
            }).toThrow(ErrorTarifaRemuneracionInvalida);
        });
    });

    describe('DevengoBruto y ComponenteDevengo (PER-BR-026 a PER-BR-036, PER-Q-048)', () => {
        it('debe calcular subtotal con redondeo bancario HALF_UP por componente y sumar total exacto', () => {
            const comp1 = ComponenteDevengo.crear({
                tipo: TipoComponenteDevengo.POR_HORA,
                descripcion: 'Horas trabajadas según asistencia',
                cantidad: 8.5,
                valorUnitario: new Dinero('3500.55', 'ARS'),
                origen: OrigenVersionado.crear({
                    modulo: 'PER',
                    tipoHecho: 'ASISTENCIA',
                    idHecho: '018f2d5c-9c76-7889-b88d-71b34fa36530',
                    versionHecho: 1,
                }),
            });
            // 8.5 * 3500.55 = 29754.675 -> HALF_UP -> 29754.68
            expect(comp1.subtotal.monto).toBe('29754.68');

            const comp2 = ComponenteDevengo.crear({
                tipo: TipoComponenteDevengo.POR_PRODUCCION,
                descripcion: 'Kilos cosechados según pesadas',
                cantidad: 150.25,
                valorUnitario: new Dinero('120.50', 'ARS'),
                origen: OrigenVersionado.crear({
                    modulo: 'COS',
                    tipoHecho: 'PESADA',
                    idHecho: '018f2d5c-9c76-7889-b88d-71b34fa36531',
                    versionHecho: 1,
                }),
            });
            // 150.25 * 120.50 = 18105.125 -> HALF_UP -> 18105.13
            expect(comp2.subtotal.monto).toBe('18105.13');

            const devengo = DevengoBruto.crear({
                id: new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa36532'),
                empresaId,
                empleadoId,
                periodo: '2025-05',
                fechaCalculo: new FechaCivil('2025-05-31'),
                componentes: [comp1, comp2],
            });

            expect(devengo.estado).toBe(EstadoDevengo.CONFIRMADO);
            // 29754.68 + 18105.13 = 47859.81
            expect(devengo.totalBruto.monto).toBe('47859.81');
            expect(devengo.totalBruto.moneda.valor).toBe('ARS');
        });

        it('debe rechazar devengo sin componentes', () => {
            expect(() => {
                DevengoBruto.crear({
                    id: new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa36533'),
                    empresaId,
                    empleadoId,
                    periodo: '2025-05',
                    fechaCalculo: new FechaCivil('2025-05-31'),
                    componentes: [],
                });
            }).toThrow(ErrorDevengoBrutoInvalido);
        });

        it('debe rechazar componentes con monedas heterogéneas', () => {
            const comp1 = ComponenteDevengo.crear({
                tipo: TipoComponenteDevengo.POR_HORA,
                descripcion: 'Horas ARS',
                cantidad: 8,
                valorUnitario: new Dinero('3000.00', 'ARS'),
                origen: OrigenVersionado.crear({
                    modulo: 'PER',
                    tipoHecho: 'ASISTENCIA',
                    idHecho: '018f2d5c-9c76-7889-b88d-71b34fa36530',
                    versionHecho: 1,
                }),
            });

            const comp2 = ComponenteDevengo.crear({
                tipo: TipoComponenteDevengo.POR_PRODUCCION,
                descripcion: 'Bono USD',
                cantidad: 1,
                valorUnitario: new Dinero('50.00', 'USD'),
                origen: OrigenVersionado.crear({
                    modulo: 'PER',
                    tipoHecho: 'BONO',
                    idHecho: '018f2d5c-9c76-7889-b88d-71b34fa36534',
                    versionHecho: 1,
                }),
            });

            expect(() => {
                DevengoBruto.crear({
                    id: new IdentificadorUuid('018f2d5c-9c76-7889-b88d-71b34fa36535'),
                    empresaId,
                    empleadoId,
                    periodo: '2025-05',
                    fechaCalculo: new FechaCivil('2025-05-31'),
                    componentes: [comp1, comp2],
                });
            }).toThrow(ErrorDevengoBrutoInvalido);
        });
    });
});
