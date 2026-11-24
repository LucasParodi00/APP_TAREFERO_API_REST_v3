import { Inject, Injectable } from '@nestjs/common';
import { CasoDeUsoComando, ContextoSolicitud } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { ErrorCampanaInvalida, ErrorCampanaNoEncontrada } from '../../dominio/errores';
import { RepositorioCampanas, REPOSITORIO_CAMPANAS } from '../../dominio/repositorios';

export interface ReabrirCampanaComando {
    campanaId: string;
    motivo: string;
}

export interface CampanaReabiertaResultado {
    id: string;
    empresaId: string;
    estado: string;
    fechaFinReal: string | null;
    version: number;
}

@Injectable()
export class ReabrirCampanaCasoDeUso implements CasoDeUsoComando<ReabrirCampanaComando, CampanaReabiertaResultado> {
    constructor(
        @Inject(REPOSITORIO_CAMPANAS)
        private readonly repoCampanas: RepositorioCampanas,
    ) {}

    public async ejecutar(comando: ReabrirCampanaComando, contexto: ContextoSolicitud): Promise<CampanaReabiertaResultado> {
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

        campana.reabrir({ motivo: comando.motivo });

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
