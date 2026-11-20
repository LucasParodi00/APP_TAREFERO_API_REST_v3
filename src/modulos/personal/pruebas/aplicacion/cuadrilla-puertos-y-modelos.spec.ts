/* eslint-disable @typescript-eslint/unbound-method */
import { REPOSITORIO_CUADRILLAS, RepositorioCuadrillas } from '../../dominio/repositorios/repositorio-cuadrillas';
import { CONSULTA_CUADRILLAS, ConsultaCuadrillas } from '../../aplicacion/puertos/consulta-cuadrillas.puerto';
import {
    CuadrillaResumenLectura,
    CuadrillaDetalleLectura,
    ComposicionCuadrillaLectura,
    IntegranteCuadrillaLectura,
} from '../../aplicacion/modelos-lectura/cuadrilla-lectura';

describe('T03 — Dominio / Aplicación: Puertos y Modelos de Lectura de Cuadrilla (PER-UC-004..007)', () => {
    it('debe definir los símbolos de inyección para repositorios y consultas de Cuadrilla', () => {
        expect(typeof REPOSITORIO_CUADRILLAS).toBe('symbol');
        expect(typeof CONSULTA_CUADRILLAS).toBe('symbol');
    });

    it('debe permitir instanciar e implementar los contratos de lectura', () => {
        const integrante: IntegranteCuadrillaLectura = {
            id: 'mem-1',
            empleadoId: 'emp-1',
            nombre: 'Juan',
            apellido: 'Pérez',
            documento: 'DNI 30123456',
            telefono: '+54 376 4112233',
            inicio: '2026-02-01',
            esLider: true,
            activo: true,
        };

        const resumen: CuadrillaResumenLectura = {
            id: 'cuad-1',
            empresaId: 'empresa-1',
            codigo: 'A01',
            nombre: 'Cuadrilla Norte',
            estado: 'ACTIVA',
            creadorEmpleadoId: 'cap-1',
            capatazResponsableId: 'cap-1',
            liderActualId: 'emp-1',
            cantidadIntegrantesActivos: 1,
            version: 1,
            creadoEn: '2026-02-01T10:00:00.000Z',
            actualizadoEn: '2026-02-01T10:00:00.000Z',
        };

        const detalle: CuadrillaDetalleLectura = {
            ...resumen,
            integrantes: [integrante],
            responsabilidades: [
                {
                    id: 'resp-1',
                    capatazEmpleadoId: 'cap-1',
                    inicio: '2026-02-01T10:00:00.000Z',
                    asignadaPorCuentaId: 'usr-1',
                    esVigente: true,
                },
            ],
        };

        const composicion: ComposicionCuadrillaLectura = {
            cuadrillaId: 'cuad-1',
            codigo: 'A01',
            nombre: 'Cuadrilla Norte',
            capatazResponsableId: 'cap-1',
            liderActualId: 'emp-1',
            integrantes: [integrante],
        };

        expect(resumen.codigo).toBe('A01');
        expect(detalle.integrantes).toHaveLength(1);
        expect(composicion.integrantes[0].esLider).toBe(true);
    });

    it('debe verificar la interfaz de mock de RepositorioCuadrillas y ConsultaCuadrillas', () => {
        const mockRepo: RepositorioCuadrillas = {
            guardar: jest.fn(),
            buscarPorId: jest.fn(),
            buscarPorCodigo: jest.fn(),
            obtenerUltimoOrdinal: jest.fn(),
        };

        const mockConsulta: ConsultaCuadrillas = {
            listar: jest.fn(),
            buscarDetallePorId: jest.fn(),
            obtenerComposicion: jest.fn(),
            listarHistoriaResponsables: jest.fn(),
        };

        expect(mockRepo.guardar).toBeDefined();
        expect(mockConsulta.listar).toBeDefined();
    });
});
