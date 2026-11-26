import { Injectable } from '@nestjs/common';
import { HechoCosechaDto, ServicioHechosCosechasPuerto } from '../../aplicacion/puertos/servicio-hechos-cosechas.puerto';

@Injectable()
export class AdaptadorServicioHechosCosechasSimulado implements ServicioHechosCosechasPuerto {
    private hechos: HechoCosechaDto[] = [];

    public fijarHechos(hechos: HechoCosechaDto[]): void {
        this.hechos = [...hechos];
    }

    obtenerHechosCosechasPorEmpleadoYPeriodo(
        _empresaId: string,
        _empleadoId: string,
        periodo: string,
    ): Promise<HechoCosechaDto[]> {
        return Promise.resolve(this.hechos.filter((h) => h.fecha.startsWith(periodo)));
    }
}
