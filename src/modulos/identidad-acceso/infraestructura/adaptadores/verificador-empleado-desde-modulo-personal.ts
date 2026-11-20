import { VerificadorEmpleado } from '../../aplicacion/puertos/verificador-empleado.puerto';
import { VerificadorEmpleadoPublico } from '../../../personal/aplicacion/puertos/verificador-empleado-publico.puerto';

export class VerificadorEmpleadoDesdeModuloPersonal implements VerificadorEmpleado {
    constructor(private readonly verificadorPublico: VerificadorEmpleadoPublico) {}

    async verificarEmpleadoActivo(empresaId: string, empleadoId: string): Promise<boolean> {
        return this.verificadorPublico.verificarEmpleadoActivo(empresaId, empleadoId);
    }
}
