import { Inject, Injectable } from '@nestjs/common';
import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { TOKEN_TIPO_LABOR_REPOSITORIO } from '../puertos/tipo-labor-repositorio.puerto';
import type { TipoLaborRepositorioPuerto } from '../puertos/tipo-labor-repositorio.puerto';
import {
    RESOLVEDOR_EMPRESA_PUBLICO,
} from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import type {
    ResolvedorEmpresaPublico,
} from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import { FiltroListarTiposLaborDto } from '../dtos/filtro-listar-tipos-labor.dto';
import { RespuestaTipoLaborDto } from '../dtos/respuesta-tipo-labor.dto';
import { MapeadorTipoLabor } from '../mapeadores/tipo-labor.mapeador';
import { ErrorTenantInvalido } from '../../dominio/errores/errores-labores';

export interface ResultadoListarTiposLaborDto {
    elementos: RespuestaTipoLaborDto[];
    total: number;
    limite: number;
    desplazamiento: number;
}

@Injectable()
export class ListarTiposLaborCasoUso {
    constructor(
        @Inject(TOKEN_TIPO_LABOR_REPOSITORIO)
        private readonly repositorio: TipoLaborRepositorioPuerto,
        @Inject(RESOLVEDOR_EMPRESA_PUBLICO)
        private readonly resolvedorEmpresa: ResolvedorEmpresaPublico,
    ) {}

    async ejecutar(filtro: FiltroListarTiposLaborDto, contexto: ContextoSolicitud): Promise<ResultadoListarTiposLaborDto> {
        const empresaId = await this.verificarEmpresa(contexto);

        const limite = Math.min(Math.max(filtro?.limite ?? 20, 1), 100);
        const desplazamiento = Math.max(filtro?.desplazamiento ?? 0, 0);

        const resultado = await this.repositorio.listar(empresaId, {
            estado: filtro?.estado,
            limite,
            desplazamiento,
        });

        return {
            elementos: resultado.elementos.map((t) => MapeadorTipoLabor.aDto(t)),
            total: resultado.total,
            limite,
            desplazamiento,
        };
    }

    private async verificarEmpresa(contexto: ContextoSolicitud): Promise<string> {
        const empresaId = contexto?.empresaId;
        if (!empresaId) {
            throw new ErrorTenantInvalido('Se requiere contexto de Empresa para operar.');
        }

        const empresa = await this.resolvedorEmpresa.resolverPorId(empresaId);
        if (!empresa || empresa.estado !== 'ACTIVA') {
            throw new ErrorTenantInvalido('La Empresa no existe o no se encuentra activa.');
        }

        return empresaId;
    }
}
