/* eslint-disable @typescript-eslint/unbound-method */
import { VerificadorEmpleadoDesdeModuloPersonal } from '../../infraestructura/adaptadores/verificador-empleado-desde-modulo-personal';
import { VerificadorEmpleadoPublico } from '../../../personal/aplicacion/puertos/verificador-empleado-publico.puerto';

describe('Integración ACC — PER: VerificadorEmpleadoDesdeModuloPersonal', () => {
    let mockVerificadorPublico: jest.Mocked<VerificadorEmpleadoPublico>;
    let adaptador: VerificadorEmpleadoDesdeModuloPersonal;

    beforeEach(() => {
        mockVerificadorPublico = {
            verificarEmpleadoActivo: jest.fn(),
            obtenerEmpleadoPublico: jest.fn(),
        };
        adaptador = new VerificadorEmpleadoDesdeModuloPersonal(mockVerificadorPublico);
    });

    it('debe delegar verificarEmpleadoActivo al contrato público de Personal', async () => {
        mockVerificadorPublico.verificarEmpleadoActivo.mockResolvedValue(true);

        const res = await adaptador.verificarEmpleadoActivo('empresa-1', 'empleado-1');
        expect(res).toBe(true);
        expect(mockVerificadorPublico.verificarEmpleadoActivo).toHaveBeenCalledWith('empresa-1', 'empleado-1');
    });

    it('debe retornar false si el contrato público de Personal retorna false', async () => {
        mockVerificadorPublico.verificarEmpleadoActivo.mockResolvedValue(false);

        const res = await adaptador.verificarEmpleadoActivo('empresa-1', 'empleado-inactivo');
        expect(res).toBe(false);
    });
});
