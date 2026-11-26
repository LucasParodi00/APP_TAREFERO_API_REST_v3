/* eslint-disable @typescript-eslint/unbound-method */
import { randomUUID } from 'crypto';
import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { Dinero, FechaCivil, IdentificadorUuid } from '../../../../comun/dominio';
import { TipoComponenteDevengo } from '../../dominio/enumeraciones';
import { TarifaRemuneracion } from '../../dominio/agregados';
import { VigenciaTarifa } from '../../dominio/objetos-valor';
import { RepositorioRemuneraciones } from '../../dominio/repositorios/repositorio-remuneraciones';
import { ConfigurarTarifaVariableCasoDeUso } from '../../aplicacion/comandos/configurar-tarifa-variable.caso-de-uso';
import { ErrorTarifaRemuneracionNoEncontrada } from '../../dominio/errores';

describe('T10 — Aplicación: ConfigurarTarifaVariableCasoDeUso (PER-UC-013)', () => {
    const empresaId = '018f2d5c-9c76-7889-b88d-71b34fa36501';

    const contextoAdmin: ContextoSolicitud = {
        solicitudId: 'sol-1',
        actorId: 'usr-admin-1',
        roles: ['ADMINISTRADOR'],
        permisos: ['PER-UC-013'],
        empresaId,
    };

    let repoRemuneraciones: jest.Mocked<RepositorioRemuneraciones>;
    let generadorId: { generar: jest.Mock };
    let casoDeUso: ConfigurarTarifaVariableCasoDeUso;

    beforeEach(() => {
        repoRemuneraciones = {
            guardarConfiguracion: jest.fn().mockResolvedValue(undefined),
            buscarConfiguracionPorEmpleado: jest.fn().mockResolvedValue(null),
            guardarTarifa: jest.fn().mockResolvedValue(undefined),
            buscarTarifaPorId: jest.fn().mockResolvedValue(null),
            listarTarifasActivas: jest.fn().mockResolvedValue([]),
        };

        generadorId = {
            generar: jest.fn().mockReturnValue(randomUUID()),
        };

        casoDeUso = new ConfigurarTarifaVariableCasoDeUso(repoRemuneraciones, generadorId);
    });

    it('@PER-UC-013: debe crear una tarifa variable activa para producción de yerba', async () => {
        const res = await casoDeUso.ejecutar(
            {
                concepto: 'Cosecha Yerba Mate Canchada',
                tipoComponente: TipoComponenteDevengo.POR_PRODUCCION,
                valorUnitario: { monto: '120.50', moneda: 'ARS' },
                unidadMedida: 'KG',
                vigenteDesde: '2025-01-01',
            },
            contextoAdmin,
        );

        expect(res.id).toBeDefined();
        expect(res.concepto).toBe('Cosecha Yerba Mate Canchada');
        expect(res.activo).toBe(true);
        expect(res.valorUnitario).toEqual({ monto: '120.50', moneda: 'ARS' });
        expect(repoRemuneraciones.guardarTarifa).toHaveBeenCalledTimes(1);
    });

    it('debe permitir desactivar una tarifa existente', async () => {
        const tarifaId = randomUUID();
        const tarifaExistente = TarifaRemuneracion.crear({
            id: new IdentificadorUuid(tarifaId),
            empresaId: new IdentificadorUuid(empresaId),
            concepto: 'Poda antigua',
            tipoComponente: TipoComponenteDevengo.POR_LABOR,
            valorUnitario: new Dinero('10000.00', 'ARS'),
            unidadMedida: 'HECTAREA',
            vigencia: VigenciaTarifa.crear(new FechaCivil('2024-01-01')),
        });
        repoRemuneraciones.buscarTarifaPorId.mockResolvedValue(tarifaExistente);

        const res = await casoDeUso.ejecutar(
            {
                tarifaId,
                desactivar: true,
            },
            contextoAdmin,
        );

        expect(res.id).toBe(tarifaId);
        expect(res.activo).toBe(false);
        expect(repoRemuneraciones.guardarTarifa).toHaveBeenCalledTimes(1);
    });

    it('debe lanzar ErrorTarifaRemuneracionNoEncontrada si la tarifa a desactivar no existe', async () => {
        repoRemuneraciones.buscarTarifaPorId.mockResolvedValue(null);

        await expect(
            casoDeUso.ejecutar(
                {
                    tarifaId: randomUUID(),
                    desactivar: true,
                },
                contextoAdmin,
            ),
        ).rejects.toThrow(ErrorTarifaRemuneracionNoEncontrada);
    });
});
