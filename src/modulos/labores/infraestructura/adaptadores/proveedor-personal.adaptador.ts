import { Inject, Injectable, Optional } from '@nestjs/common';
import { ProveedorPersonalPuerto } from '../../aplicacion/puertos/proveedor-personal.puerto';
import {
    VERIFICADOR_EMPLEADO_PUBLICO,
} from '../../../personal/aplicacion/puertos/verificador-empleado-publico.puerto';
import type {
    VerificadorEmpleadoPublico,
} from '../../../personal/aplicacion/puertos/verificador-empleado-publico.puerto';

@Injectable()
export class ProveedorPersonalAdaptador implements ProveedorPersonalPuerto {
    constructor(
        @Optional()
        @Inject(VERIFICADOR_EMPLEADO_PUBLICO)
        private readonly verificadorEmpleado?: VerificadorEmpleadoPublico,
    ) {}

    async validarEmpleadoActivo(empresaId: string, empleadoId: string): Promise<boolean> {
        if (!this.verificadorEmpleado) {
            return true;
        }

        return this.verificadorEmpleado.verificarEmpleadoActivo(empresaId, empleadoId);
    }

    validarCuadrillaActiva(): Promise<boolean> {
        return Promise.resolve(true);
    }
}
