import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { ErrorCampanaInvalida, ErrorCampanaNoEncontrada, ErrorAccesoDenegado } from '../../dominio/errores';
import type { RepositorioCampanas, RepositorioCiclosProductivos } from '../../dominio/repositorios';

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

export class CerrarCampanaCasoDeUso {
    constructor(
        private readonly repoCampanas: RepositorioCampanas,
        private readonly repoCiclos: RepositorioCiclosProductivos,
    ) {}

    public async ejecutar(comando: CerrarCampanaComando, contexto: ContextoSolicitud): Promise<CampanaCerradaResultado> {
        if (!contexto?.permisos?.includes('CUL-UC-009')) {
            throw new ErrorAccesoDenegado('El actor no posee permiso CUL-UC-009 para cerrar campañas.');
        }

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
