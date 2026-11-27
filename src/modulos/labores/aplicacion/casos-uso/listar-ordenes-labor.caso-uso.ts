import { Inject, Injectable } from '@nestjs/common';
import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { TOKEN_ORDEN_LABOR_REPOSITORIO } from '../puertos/orden-labor-repositorio.puerto';
import type { OrdenLaborRepositorioPuerto } from '../puertos/orden-labor-repositorio.puerto';
import {
    RESOLVEDOR_EMPRESA_PUBLICO,
} from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import type {
    ResolvedorEmpresaPublico,
} from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import { FiltroListarOrdenesLaborDto } from '../dtos/filtro-listar-ordenes-labor.dto';
import { RespuestaOrdenLaborDto } from '../dtos/respuesta-orden-labor.dto';
import { MapeadorOrdenLabor } from '../mapeadores/orden-labor.mapeador';
import { ErrorAccesoDenegado, ErrorTenantInvalido } from '../../dominio/errores/errores-labores';

export interface ResultadoPaginadoOrdenesLaborDto {
    elementos: RespuestaOrdenLaborDto[];
    total: number;
    limite: number;
    desplazamiento: number;
}

@Injectable()
export class ListarOrdenesLaborCasoUso {
    constructor(
        @Inject(TOKEN_ORDEN_LABOR_REPOSITORIO)
        private readonly ordenRepo: OrdenLaborRepositorioPuerto,
        @Inject(RESOLVEDOR_EMPRESA_PUBLICO)
        private readonly resolvedorEmpresa: ResolvedorEmpresaPublico,
    ) {}

    async ejecutar(filtro: FiltroListarOrdenesLaborDto, contexto: ContextoSolicitud): Promise<ResultadoPaginadoOrdenesLaborDto> {
        this.verificarPermiso(contexto);
        const empresaId = await this.verificarEmpresa(contexto);

        const res = await this.ordenRepo.listar(empresaId, filtro);

        return {
            elementos: res.elementos.map((o) => MapeadorOrdenLabor.aDto(o)),
            total: res.total,
            limite: res.limite,
            desplazamiento: res.desplazamiento,
        };
    }

    private verificarPermiso(contexto: ContextoSolicitud): void {
        const tieneRol =
            contexto?.roles?.includes('ADMINISTRADOR') ||
            contexto?.roles?.includes('CAPATAZ') ||
            contexto?.permisos?.includes('LAB-UC-003') ||
            contexto?.permisos?.includes('LAB-UC-004');

        if (!tieneRol) {
            throw new ErrorAccesoDenegado('No posee permisos suficientes para listar Órdenes de Labor.');
        }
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
