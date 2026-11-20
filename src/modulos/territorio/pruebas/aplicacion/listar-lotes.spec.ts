/* eslint-disable @typescript-eslint/unbound-method */
import { ListarLotesCasoDeUso } from '../../aplicacion/consultas/listar-lotes.caso-de-uso';
import type { ConsultaLotes } from '../../aplicacion/consultas/consulta-lotes.puerto';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { EstadoLote, CondicionGeometricaLote } from '../../dominio/enumeraciones';
import { ErrorConsultaInvalida } from '../../dominio/errores';
import type { LoteResumenLectura } from '../../aplicacion/modelos-lectura';

describe('T09 - ListarLotesCasoDeUso (TER-UC-008)', () => {
    let consultaLotesMock: jest.Mocked<ConsultaLotes>;
    let casoDeUso: ListarLotesCasoDeUso;

    const contextoAdmin: ContextoSolicitud = {
        solicitudId: 'sol-001',
        actorId: 'usr-admin',
        empresaId: 'emp-001',
        roles: ['ADMINISTRADOR'],
        permisos: ['territorio:lotes:leer'],
    };

    const contextoCapataz: ContextoSolicitud = {
        solicitudId: 'sol-002',
        actorId: 'usr-capataz',
        empresaId: 'emp-001',
        roles: ['CAPATAZ'],
        permisos: ['territorio:lotes:leer'],
        alcance: { chacras: ['cha-001', 'cha-002'] },
    };

    const lotesEjemplo: LoteResumenLectura[] = [
        {
            id: 'lot-001',
            empresaId: 'emp-001',
            chacraId: 'cha-001',
            codigo: 'L-01',
            nombre: 'Lote 1',
            estado: EstadoLote.ACTIVO,
            condicionGeometrica: CondicionGeometricaLote.DELIMITADO,
            superficieOficialHectareas: 12.5,
            version: 1,
        },
    ];

    beforeEach(() => {
        consultaLotesMock = {
            obtenerPorId: jest.fn(),
            listar: jest.fn().mockResolvedValue({
                datos: lotesEjemplo,
                paginacion: { total: 1, limite: 10, desplazamiento: 0 },
            }),
            obtenerVersionesGeometricas: jest.fn(),
            contarLotesActivosPorChacra: jest.fn(),
            resolverPublicoPorId: jest.fn().mockResolvedValue(null),
        };

        casoDeUso = new ListarLotesCasoDeUso(consultaLotesMock);
    });

    it('debe listar lotes para Administrador con paginación por defecto', async () => {
        const resultado = await casoDeUso.ejecutar({
            contexto: contextoAdmin,
        });

        expect(resultado.datos).toHaveLength(1);
        expect(resultado.paginacion.total).toBe(1);
        expect(consultaLotesMock.listar).toHaveBeenCalledWith(
            expect.objectContaining({
                empresaId: 'emp-001',
            }),
            expect.any(Object),
        );
    });

    it('debe filtrar por alcance autorizado cuando el actor es Capataz (TER-BR-022)', async () => {
        await casoDeUso.ejecutar({
            contexto: contextoCapataz,
        });

        expect(consultaLotesMock.listar).toHaveBeenCalledWith(
            expect.objectContaining({
                empresaId: 'emp-001',
                chacraIdsPermitidas: ['cha-001', 'cha-002'],
            }),
            expect.any(Object),
        );
    });

    it('debe retornar lista vacía directamente si el Capataz filtra por una Chacra fuera de su alcance', async () => {
        const resultado = await casoDeUso.ejecutar({
            contexto: contextoCapataz,
            chacraId: 'cha-999',
        });

        expect(resultado.datos).toHaveLength(0);
        expect(resultado.paginacion.total).toBe(0);
        expect(consultaLotesMock.listar).not.toHaveBeenCalled();
    });

    it('debe rechazar filtros de estado inválidos', async () => {
        await expect(
            casoDeUso.ejecutar({
                contexto: contextoAdmin,
                estado: 'ESTADO_INVALIDO',
            }),
        ).rejects.toThrow(ErrorConsultaInvalida);
    });

    it('debe rechazar filtros de condición geométrica inválidos', async () => {
        await expect(
            casoDeUso.ejecutar({
                contexto: contextoAdmin,
                condicionGeometrica: 'INVENTADA',
            }),
        ).rejects.toThrow(ErrorConsultaInvalida);
    });
});
