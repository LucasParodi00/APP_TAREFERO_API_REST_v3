import { Inject, Injectable } from '@nestjs/common';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import {
    TOKEN_EJECUCION_LABOR_REPOSITORIO,
} from '../puertos/ejecucion-labor-repositorio.puerto';
import type {
    EjecucionLaborRepositorioPuerto,
} from '../puertos/ejecucion-labor-repositorio.puerto';
import {
    RESOLVEDOR_EMPRESA_PUBLICO,
} from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import type {
    ResolvedorEmpresaPublico,
} from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import { FiltroListarEjecucionesLaborDto } from '../dtos/filtro-listar-ejecuciones-labor.dto';
import { RespuestaEjecucionLaborDto } from '../dtos/respuesta-ejecucion-labor.dto';
import { MapeadorEjecucionLabor } from '../mapeadores/ejecucion-labor.mapeador';
import { ErrorTenantInvalido } from '../../dominio/errores/errores-labores';

export interface ResultadoPaginadoEjecucionesLaborDto {
    elementos: RespuestaEjecucionLaborDto[];
    total: number;
    limite: number;
    desplazamiento: number;
}

@Injectable()
export class ListarEjecucionesLaborCasoUso {
    constructor(
        @Inject(TOKEN_EJECUCION_LABOR_REPOSITORIO)
        private readonly ejecucionRepo: EjecucionLaborRepositorioPuerto,
        @Inject(RESOLVEDOR_EMPRESA_PUBLICO)
        private readonly resolvedorEmpresa: ResolvedorEmpresaPublico,
    ) {}

    async ejecutar(
        filtro: FiltroListarEjecucionesLaborDto,
        contexto: ContextoSolicitud,
    ): Promise<ResultadoPaginadoEjecucionesLaborDto> {
        const empresaId = await this.verificarEmpresa(contexto);

        const resultado = await this.ejecucionRepo.listar(empresaId, filtro);

        return {
            elementos: resultado.elementos.map((e) => MapeadorEjecucionLabor.aRespuesta(e)),
            total: resultado.total,
            limite: resultado.limite,
            desplazamiento: resultado.desplazamiento,
        };
    }

    private async verificarEmpresa(contexto: ContextoSolicitud): Promise<string> {
        if (!contexto.empresaId) {
            throw new ErrorTenantInvalido('El contexto de la solicitud no especifica una empresa válida.');
        }
        const empresa = await this.resolvedorEmpresa.resolverPorId(contexto.empresaId);
        if (!empresa || empresa.estado !== 'ACTIVA') {
            throw new ErrorTenantInvalido('La empresa informada no existe o no se encuentra activa.');
        }
        return contexto.empresaId;
    }
}
