import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { ErrorImplantacionNoEncontrada, ErrorImplantacionInvalida, ErrorAccesoDenegado } from '../../dominio/errores';
import type { RepositorioImplantaciones } from '../../dominio/repositorios';

export interface FinalizarImplantacionComando {
    id: string;
    fechaFinalizacion: string;
    motivo?: string | null;
}

export interface ImplantacionFinalizadaResultado {
    id: string;
    empresaId: string;
    estado: string;
    fechaFinalizacion: string | null;
    motivoFinalizacion: string | null;
    version: number;
}

export class FinalizarImplantacionCasoDeUso {
    constructor(private readonly repoImplantaciones: RepositorioImplantaciones) {}

    public async ejecutar(
        comando: FinalizarImplantacionComando,
        contexto: ContextoSolicitud,
    ): Promise<ImplantacionFinalizadaResultado> {
        if (!contexto?.permisos?.includes('CUL-UC-004')) {
            throw new ErrorAccesoDenegado('El actor no posee permiso CUL-UC-004 para finalizar implantaciones.');
        }

        const empresaId = contexto.empresaId;
        if (!empresaId) {
            throw new ErrorImplantacionInvalida('El contexto de la solicitud no especifica empresaId.');
        }

        const implantacion = await this.repoImplantaciones.buscarPorIdYEmpresa(
            new IdentificadorUuid(comando.id),
            new IdentificadorUuid(empresaId),
        );

        if (!implantacion) {
            throw new ErrorImplantacionNoEncontrada('La implantación indicada no existe para la empresa.');
        }

        implantacion.finalizar({
            fechaFinalizacion: comando.fechaFinalizacion,
            motivo: comando.motivo,
        });

        await this.repoImplantaciones.guardar(implantacion);

        return {
            id: implantacion.id.valor,
            empresaId: implantacion.empresaId.valor,
            estado: implantacion.estado,
            fechaFinalizacion: implantacion.fechaFinalizacion,
            motivoFinalizacion: implantacion.motivoFinalizacion,
            version: implantacion.version,
        };
    }
}
