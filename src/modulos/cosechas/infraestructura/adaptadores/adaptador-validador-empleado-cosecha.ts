import { Inject, Injectable } from '@nestjs/common';
import type { ValidadorEmpleadoCosechaPuerto } from '../../aplicacion/puertos/validador-empleado-cosecha.puerto';
import { VERIFICADOR_EMPLEADO_PUBLICO } from '../../../personal/aplicacion/puertos/verificador-empleado-publico.puerto';
import type { VerificadorEmpleadoPublico } from '../../../personal/aplicacion/puertos/verificador-empleado-publico.puerto';

@Injectable()
export class AdaptadorValidadorEmpleadoCosecha implements ValidadorEmpleadoCosechaPuerto {
    constructor(
        @Inject(VERIFICADOR_EMPLEADO_PUBLICO)
        private readonly verificadorEmpleado: VerificadorEmpleadoPublico,
    ) {}

    async verificarEmpleadoActivo(empresaId: string, empleadoId: string): Promise<boolean> {
        try {
            return await this.verificadorEmpleado.verificarEmpleadoActivo(empresaId, empleadoId);
        } catch {
            return false;
        }
    }
}
