import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { ErrorCicloNoEncontrado, ErrorCicloProductivoInvalido, ErrorAccesoDenegado } from '../../dominio/errores';
import type { RepositorioCampanas, RepositorioCiclosProductivos } from '../../dominio/repositorios';

export interface FinalizarCicloProductivoComando {
    cicloId: string;
    fechaFin: string;
    motivo?: string | null;
}

export interface CicloProductivoFinalizadoResultado {
    id: string;
    campanaId: string;
    estado: string;
    fechaFin: string | null;
    motivoFinalizacion: string | null;
}

export class FinalizarCicloProductivoCasoDeUso {
    constructor(
        private readonly repoCampanas: RepositorioCampanas,
        private readonly repoCiclos: RepositorioCiclosProductivos,
    ) {}

    public async ejecutar(
        comando: FinalizarCicloProductivoComando,
        contexto: ContextoSolicitud,
    ): Promise<CicloProductivoFinalizadoResultado> {
        if (!contexto?.permisos?.includes('CUL-UC-008')) {
            throw new ErrorAccesoDenegado('El actor no posee permiso CUL-UC-008 para finalizar ciclos productivos.');
        }

        const empresaId = contexto.empresaId;
        if (!empresaId) {
            throw new ErrorCicloProductivoInvalido('El contexto de la solicitud no especifica empresaId.');
        }

        const ciclo = await this.repoCiclos.buscarPorId(new IdentificadorUuid(comando.cicloId));
        if (!ciclo) {
            throw new ErrorCicloNoEncontrado('El ciclo productivo especificado no fue encontrado.');
        }

        const campana = await this.repoCampanas.buscarPorIdYEmpresa(ciclo.campanaId, new IdentificadorUuid(empresaId));
        if (!campana) {
            throw new ErrorCicloNoEncontrado('La campaña asociada al ciclo productivo no fue encontrada.');
        }

        if (campana.estaCerrada()) {
            throw new ErrorCicloProductivoInvalido(
                'No se puede finalizar un ciclo individual en una campaña que se encuentra cerrada.',
            );
        }

        campana.finalizarCiclo({
            cicloId: ciclo.id,
            fechaFin: comando.fechaFin,
            motivo: comando.motivo,
        });

        // Buscar el ciclo modificado dentro de la campaña para persistirlo en repoCiclos
        const cicloModificado = campana.ciclos.find((c) => c.id.valor === ciclo.id.valor);
        if (cicloModificado) {
            await this.repoCiclos.guardar(cicloModificado);
        }

        await this.repoCampanas.guardar(campana);

        return {
            id: cicloModificado?.id.valor ?? ciclo.id.valor,
            campanaId: campana.id.valor,
            estado: cicloModificado?.estado ?? ciclo.estado,
            fechaFin: cicloModificado?.fechaFin ?? null,
            motivoFinalizacion: cicloModificado?.motivoFinalizacion ?? null,
        };
    }
}
