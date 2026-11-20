import { Injectable } from '@nestjs/common';
import type {
    VerificadorProcesosCultivo,
    VerificadorProcesosLabores,
} from '../../aplicacion/puertos/verificador-procesos-lote.puerto';

@Injectable()
export class AdaptadorVerificadorProcesosCultivoNulo implements VerificadorProcesosCultivo {
    public tieneImplantacionesActivas(_loteId: string, _empresaId: string): Promise<boolean> {
        void _loteId;
        void _empresaId;
        return Promise.resolve(false);
    }
}

@Injectable()
export class AdaptadorVerificadorProcesosLaboresNulo implements VerificadorProcesosLabores {
    public tieneOperacionesPendientes(_loteId: string, _empresaId: string): Promise<boolean> {
        void _loteId;
        void _empresaId;
        return Promise.resolve(false);
    }
}
