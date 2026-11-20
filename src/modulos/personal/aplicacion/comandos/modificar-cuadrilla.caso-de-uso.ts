import { ContextoSolicitud, Reloj } from '../../../../comun/aplicacion';
import { IdentificadorUuid, FechaHoraUtc } from '../../../../comun/dominio';
import { NombreCuadrilla } from '../../dominio/objetos-valor';
import { RepositorioCuadrillas } from '../../dominio/repositorios/repositorio-cuadrillas';
import {
    ErrorAccesoDenegado,
    ErrorTenantInvalido,
    ErrorCuadrillaNoEncontrada,
    ErrorCapatazNoResponsable,
    ErrorVersionConflicto,
} from '../../dominio/errores';
import { CuadrillaResumenLectura } from '../modelos-lectura/cuadrilla-lectura';

export interface ModificarCuadrillaComando {
    id: string;
    nombre: string;
    versionEsperada?: number;
}

export class ModificarCuadrillaCasoDeUso {
    constructor(
        private readonly repositorio: RepositorioCuadrillas,
        private readonly reloj: Reloj,
    ) {}

    async ejecutar(comando: ModificarCuadrillaComando, contexto: ContextoSolicitud): Promise<CuadrillaResumenLectura> {
        if (!contexto?.permisos?.includes('PER-UC-005') && !contexto?.roles?.includes('ADMIN')) {
            throw new ErrorAccesoDenegado('No posee permiso PER-UC-005 para modificar Cuadrillas.');
        }

        if (!contexto?.empresaId) {
            throw new ErrorTenantInvalido('Contexto inválido: empresa no identificada.');
        }

        const empresaUuid = new IdentificadorUuid(contexto.empresaId);
        const cuadrillaUuid = new IdentificadorUuid(comando.id);

        const cuadrilla = await this.repositorio.buscarPorId(empresaUuid, cuadrillaUuid);
        if (!cuadrilla) {
            throw new ErrorCuadrillaNoEncontrada(comando.id);
        }

        // PER-BR-011: Capataz debe ser responsable vigente a menos que sea ADMIN
        if (!contexto?.roles?.includes('ADMIN')) {
            const capatazId = contexto.empleadoId || contexto.actorId;
            if (!capatazId || !cuadrilla.esResponsableVigente(new IdentificadorUuid(capatazId))) {
                throw new ErrorCapatazNoResponsable();
            }
        }

        if (comando.versionEsperada !== undefined && cuadrilla.version !== comando.versionEsperada) {
            throw new ErrorVersionConflicto();
        }

        const ahora = FechaHoraUtc.desdeDate(this.reloj.ahora());
        cuadrilla.cambiarNombre(NombreCuadrilla.crear(comando.nombre), ahora);

        await this.repositorio.guardar(cuadrilla);

        const resp = cuadrilla.responsableVigente();
        return {
            id: cuadrilla.id.valor,
            empresaId: cuadrilla.empresaId.valor,
            codigo: cuadrilla.codigo.valor,
            nombre: cuadrilla.nombre.valor,
            estado: cuadrilla.estado,
            creadorEmpleadoId: cuadrilla.creadorEmpleadoId.valor,
            capatazResponsableId: resp?.capatazEmpleadoId.valor ?? cuadrilla.creadorEmpleadoId.valor,
            liderActualId: cuadrilla.liderVigente()?.empleadoId.valor,
            cantidadIntegrantesActivos: cuadrilla.integrantesVigentes().length,
            version: cuadrilla.version,
            creadoEn: cuadrilla.creadoEn.valor,
            actualizadoEn: cuadrilla.actualizadoEn.valor,
        };
    }
}
