import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { ErrorCampanaInvalida, ErrorCampanaNoEncontrada, ErrorAccesoDenegado } from '../../dominio/errores';
import type { RepositorioCampanas, RepositorioCiclosProductivos } from '../../dominio/repositorios';

export interface ActivarCampanaComando {
    campanaId: string;
}

export interface CampanaActivadaResultado {
    id: string;
    empresaId: string;
    estado: string;
    ciclosMaterializados: number;
    version: number;
}

export class ActivarCampanaCasoDeUso {
    constructor(
        private readonly repoCampanas: RepositorioCampanas,
        private readonly repoCiclos: RepositorioCiclosProductivos,
    ) {}

    public async ejecutar(comando: ActivarCampanaComando, contexto: ContextoSolicitud): Promise<CampanaActivadaResultado> {
        if (!contexto?.permisos?.includes('CUL-UC-006')) {
            throw new ErrorAccesoDenegado('El actor no posee permiso CUL-UC-006 para activar campañas.');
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
            throw new ErrorCampanaNoEncontrada('La campaña especificada no fue encontrada para la empresa.');
        }

        // CUL-BR-016: Verificar que ninguna implantación del alcance tenga ya un ciclo activo
        for (const alcance of campana.alcances) {
            if (alcance.implantacionId) {
                const cicloActivo = await this.repoCiclos.buscarActivoPorImplantacion(alcance.implantacionId);
                if (cicloActivo) {
                    throw new ErrorCampanaInvalida(
                        `La implantación ${alcance.implantacionId.valor} ya posee un ciclo productivo activo.`,
                    );
                }
            }
        }

        campana.activar();

        // Persistir los ciclos productivos generados
        for (const ciclo of campana.ciclos) {
            await this.repoCiclos.guardar(ciclo);
        }

        await this.repoCampanas.guardar(campana);

        return {
            id: campana.id.valor,
            empresaId: campana.empresaId.valor,
            estado: campana.estado,
            ciclosMaterializados: campana.ciclos.length,
            version: campana.version,
        };
    }
}
