import { Asistencia } from '../../dominio/agregados/asistencia';
import { AsistenciaLectura } from '../modelos-lectura';

export class AsistenciaMapeador {
    public static aLectura(asistencia: Asistencia): AsistenciaLectura {
        return {
            id: asistencia.id.valor,
            empresaId: asistencia.empresaId.valor,
            empleadoId: asistencia.empleadoId.valor,
            fecha: asistencia.fecha.valor,
            estado: asistencia.estado,
            resultado: asistencia.resultado,
            horasTotales: asistencia.horasTotales(),
            minutosTotales: asistencia.minutosTotales(),
            intervalos: asistencia.intervalos.map((i) => ({
                id: i.id,
                ingreso: i.ingreso,
                egreso: i.egreso,
                duracionMinutos: i.duracionMinutos(),
                duracionHoras: i.duracionHoras(),
            })),
            versiones: asistencia.versiones.map((v) => ({
                id: v.id,
                numeroVersion: v.numeroVersion,
                resultado: v.resultado,
                intervalos: v.intervalos.map((vi) => ({
                    id: vi.id,
                    ingreso: vi.ingreso,
                    egreso: vi.egreso,
                    duracionMinutos: vi.duracionMinutos(),
                    duracionHoras: vi.duracionHoras(),
                })),
                motivoCorreccion: v.motivoCorreccion ? v.motivoCorreccion.valor : null,
                modificadoPorCuentaId: v.modificadoPorCuentaId,
                fechaHoraUtc: v.fechaHoraUtc.valor,
            })),
        };
    }
}
