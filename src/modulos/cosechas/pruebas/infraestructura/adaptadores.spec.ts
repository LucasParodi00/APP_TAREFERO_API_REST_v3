import { AdaptadorValidadorUnidadCanonica } from '../../infraestructura/adaptadores/adaptador-validador-unidad-canonica';
import { AdaptadorValidadorEmpleadoCosecha } from '../../infraestructura/adaptadores/adaptador-validador-empleado-cosecha';
import { AdaptadorServicioHechosCosechasReal } from '../../infraestructura/adaptadores/adaptador-servicio-hechos-cosechas-real';
import { VerificadorEmpleadoPublico } from '../../../personal/aplicacion/puertos/verificador-empleado-publico.puerto';
import { ProveedorHechosProductivosPublico } from '../../aplicacion/puertos/proveedor-hechos-productivos-publico.puerto';

describe('T07 - Infraestructura Cosechas: Adaptadores Colaboradores', () => {
    describe('AdaptadorValidadorUnidadCanonica', () => {
        it('debe cargar correctamente el catálogo de unidades desde disco o JSON', async () => {
            const adaptador = new AdaptadorValidadorUnidadCanonica();
            const kg = await adaptador.obtenerPorId('01a20d79-0203-7748-bc3e-c767c59929db');

            expect(kg).not.toBeNull();
            expect(kg?.codigo).toBe('KILOGRAMO');
            expect(kg?.simbolo).toBe('kg');
            expect(kg?.magnitud).toBe('MASA');
            expect(kg?.activa).toBe(true);

            const porCodigo = await adaptador.obtenerPorCodigo('KILOGRAMO');
            expect(porCodigo?.id).toBe('01a20d79-0203-7748-bc3e-c767c59929db');
        });

        it('debe devolver null para identificadores no existentes', async () => {
            const adaptador = new AdaptadorValidadorUnidadCanonica();
            const res = await adaptador.obtenerPorId('inexistente');
            expect(res).toBeNull();
        });
    });

    describe('AdaptadorValidadorEmpleadoCosecha', () => {
        it('debe delegar la verificación al puerto colaborador de Personal', async () => {
            const mockVerificador: VerificadorEmpleadoPublico = {
                verificarEmpleadoActivo: jest.fn().mockResolvedValue(true),
                obtenerEmpleadoPublico: jest.fn().mockResolvedValue(null),
            };

            const adaptador = new AdaptadorValidadorEmpleadoCosecha(mockVerificador);
            const esActivo = await adaptador.verificarEmpleadoActivo('emp-1', 'emp-2');

            expect(esActivo).toBe(true);
            expect(mockVerificador.verificarEmpleadoActivo).toHaveBeenCalledWith('emp-1', 'emp-2');
        });
    });

    describe('AdaptadorServicioHechosCosechasReal', () => {
        it('debe conectar Cosechas con el puerto consumidor de Personal sin entregar importes monetarios', async () => {
            const mockProveedor: ProveedorHechosProductivosPublico = {
                obtenerHechosConfirmadosParaLiquidacion: jest.fn().mockResolvedValue([
                    {
                        hechoProductivoId: 'hecho-1',
                        versionId: 'ver-1',
                        origenCosechaProduccionId: 'origen-1',
                        empleadoId: 'emp-1',
                        cantidad: 350.5,
                        unidadCodigo: 'KILOGRAMO',
                        unidadSimbolo: 'kg',
                        unidadMagnitud: 'MASA',
                        numeroVersion: 1,
                        confirmadoEn: new Date('2026-11-25T10:00:00Z'),
                    },
                ]),
            };

            const adaptador = new AdaptadorServicioHechosCosechasReal(mockProveedor);
            const hechosPersonal = await adaptador.obtenerHechosCosechasPorEmpleadoYPeriodo('empresa-1', 'emp-1', '2026-11');

            expect(hechosPersonal.length).toBe(1);
            expect(hechosPersonal[0].idHecho).toBe('hecho-1');
            expect(hechosPersonal[0].kilosNetos).toBe(350.5);
            expect(hechosPersonal[0].fecha).toBe('2026-11-25');
            expect((hechosPersonal[0] as any).monto).toBeUndefined();
        });
    });
});
