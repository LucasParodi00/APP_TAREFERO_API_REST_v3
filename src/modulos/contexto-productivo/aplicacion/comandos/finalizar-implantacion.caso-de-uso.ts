import { Inject, Injectable } from '@nestjs/common';
import { CasoDeUsoComando, ContextoSolicitud } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { ErrorImplantacionNoEncontrada, ErrorImplantacionInvalida } from '../../dominio/errores';
import { RepositorioImplantaciones, REPOSITORIO_IMPLANTACIONES } from '../../dominio/repositorios';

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

@Injectable()
export class FinalizarImplantacionCasoDeUso implements CasoDeUsoComando<
    FinalizarImplantacionComando,
    ImplantacionFinalizadaResultado
> {
    constructor(
        @Inject(REPOSITORIO_IMPLANTACIONES)
        private readonly repoImplantaciones: RepositorioImplantaciones,
    ) {}

    public async ejecutar(
        comando: FinalizarImplantacionComando,
        contexto: ContextoSolicitud,
    ): Promise<ImplantacionFinalizadaResultado> {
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
