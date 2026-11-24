import { Inject, Injectable } from '@nestjs/common';
import { CasoDeUsoComando, ContextoSolicitud } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { ErrorCampanaInvalida, ErrorCampanaNoEncontrada } from '../../dominio/errores';
import {
    RepositorioCampanas,
    REPOSITORIO_CAMPANAS,
    RepositorioCiclosProductivos,
    REPOSITORIO_CICLOS_PRODUCTIVOS,
} from '../../dominio/repositorios';

export interface CerrarCampanaComando {
    campanaId: string;
    fechaCierre: string;
}

export interface CampanaCerradaResultado {
    id: string;
    empresaId: string;
    estado: string;
    fechaFinReal: string | null;
    version: number;
}

@Injectable()
export class CerrarCampanaCasoDeUso implements CasoDeUsoComando<CerrarCampanaComando, CampanaCerradaResultado> {
    constructor(
        @Inject(REPOSITORIO_CAMPANAS)
        private readonly repoCampanas: RepositorioCampanas,
        @Inject(REPOSITORIO_CICLOS_PRODUCTIVOS)
        private readonly repoCiclos: RepositorioCiclosProductivos,
    ) {}

    public async ejecutar(comando: CerrarCampanaComando, contexto: ContextoSolicitud): Promise<CampanaCerradaResultado> {
        const empresaId = contexto.empresaId;
        if (!empresaId) {
            throw new ErrorCampanaInvalida('El contexto de la solicitud no especifica empresaId.');
        }

        const campana = await this.repoCampanas.buscarPorIdYEmpresa(
            new IdentificadorUuid(comando.campanaId),
            new IdentificadorUuid(empresaId),
        );
        if (!campana) {
            throw new ErrorCampanaNoEncontrada('La campaña especificada no fue encontrada.');
        }

        campana.cerrar({ fechaCierre: comando.fechaCierre });

        // Actualizar los ciclos finalizados en el repositorio
        for (const ciclo of campana.ciclos) {
            await this.repoCiclos.guardar(ciclo);
        }

        await this.repoCampanas.guardar(campana);

        return {
            id: campana.id.valor,
            empresaId: campana.empresaId.valor,
            estado: campana.estado,
            fechaFinReal: campana.periodo.fechaFinReal,
            version: campana.version,
        };
    }
}
