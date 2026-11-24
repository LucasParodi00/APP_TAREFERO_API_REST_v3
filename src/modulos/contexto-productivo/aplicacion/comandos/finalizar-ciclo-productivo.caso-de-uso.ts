import { Inject, Injectable } from '@nestjs/common';
import { CasoDeUsoComando, ContextoSolicitud } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { ErrorCicloNoEncontrado, ErrorCicloProductivoInvalido } from '../../dominio/errores';
import {
    RepositorioCampanas,
    REPOSITORIO_CAMPANAS,
    RepositorioCiclosProductivos,
    REPOSITORIO_CICLOS_PRODUCTIVOS,
} from '../../dominio/repositorios';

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

@Injectable()
export class FinalizarCicloProductivoCasoDeUso implements CasoDeUsoComando<
    FinalizarCicloProductivoComando,
    CicloProductivoFinalizadoResultado
> {
    constructor(
        @Inject(REPOSITORIO_CAMPANAS)
        private readonly repoCampanas: RepositorioCampanas,
        @Inject(REPOSITORIO_CICLOS_PRODUCTIVOS)
        private readonly repoCiclos: RepositorioCiclosProductivos,
    ) {}

    public async ejecutar(
        comando: FinalizarCicloProductivoComando,
        contexto: ContextoSolicitud,
    ): Promise<CicloProductivoFinalizadoResultado> {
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
