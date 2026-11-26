import { Injectable } from '@nestjs/common';
import { HechoLaborDto, ServicioHechosLaboresPuerto } from '../../aplicacion/puertos/servicio-hechos-labores.puerto';

@Injectable()
export class AdaptadorServicioHechosLaboresSimulado implements ServicioHechosLaboresPuerto {
    private hechos: HechoLaborDto[] = [];

    public fijarHechos(hechos: HechoLaborDto[]): void {
        this.hechos = [...hechos];
    }

    obtenerHechosLaboresPorEmpleadoYPeriodo(_empresaId: string, _empleadoId: string, periodo: string): Promise<HechoLaborDto[]> {
        return Promise.resolve(this.hechos.filter((h) => h.fecha.startsWith(periodo)));
    }
}
