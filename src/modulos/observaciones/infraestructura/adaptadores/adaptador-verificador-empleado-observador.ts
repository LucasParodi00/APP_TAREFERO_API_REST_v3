import { Inject, Injectable, Optional } from '@nestjs/common';
import type { VerificadorEmpleadoObservadorPuerto } from '../../aplicacion/puertos';
import type { VerificadorEmpleadoPublico } from '../../../personal/aplicacion/puertos';
import { VERIFICADOR_EMPLEADO_PUBLICO } from '../../../personal/aplicacion/puertos';

@Injectable()
export class AdaptadorVerificadorEmpleadoObservador implements VerificadorEmpleadoObservadorPuerto {
    constructor(
        @Optional()
        @Inject(VERIFICADOR_EMPLEADO_PUBLICO)
        private readonly verificadorEmpleado?: VerificadorEmpleadoPublico,
    ) {}

    async verificarEmpleadoActivo(empresaId: string, empleadoId: string): Promise<boolean> {
        if (!this.verificadorEmpleado) {
            return true;
        }
        return this.verificadorEmpleado.verificarEmpleadoActivo(empresaId, empleadoId);
    }
}
