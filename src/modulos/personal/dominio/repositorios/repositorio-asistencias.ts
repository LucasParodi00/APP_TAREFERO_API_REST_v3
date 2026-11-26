import { FechaCivil, IdentificadorUuid } from '../../../../comun/dominio';
import { Asistencia } from '../agregados/asistencia';

export const REPOSITORIO_ASISTENCIAS = Symbol('REPOSITORIO_ASISTENCIAS');

export interface RepositorioAsistencias {
    guardar(asistencia: Asistencia): Promise<void>;
    buscarPorId(empresaId: IdentificadorUuid, id: IdentificadorUuid): Promise<Asistencia | null>;
    buscarPorEmpleadoYFecha(
        empresaId: IdentificadorUuid,
        empleadoId: IdentificadorUuid,
        fecha: FechaCivil,
    ): Promise<Asistencia | null>;
}
