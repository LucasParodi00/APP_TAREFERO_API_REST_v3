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
import { RespuestaTipoLaborDto } from '../dtos/respuesta-tipo-labor.dto';
import { MapeadorTipoLabor } from '../mapeadores/tipo-labor.mapeador';
import { ErrorAccesoDenegado, ErrorTenantInvalido, ErrorTipoLaborNoEncontrado } from '../../dominio/errores/errores-labores';

@Injectable()
export class InactivarTipoLaborCasoUso {
    constructor(
        @Inject(TOKEN_TIPO_LABOR_REPOSITORIO)
        private readonly repositorio: TipoLaborRepositorioPuerto,
        @Inject(RESOLVEDOR_EMPRESA_PUBLICO)
        private readonly resolvedorEmpresa: ResolvedorEmpresaPublico,
    ) {}

    async ejecutar(id: string, contexto: ContextoSolicitud): Promise<RespuestaTipoLaborDto> {
        this.verificarPermiso(contexto);
        const empresaId = await this.verificarEmpresa(contexto);

        const tipoLabor = await this.repositorio.obtenerPorId(empresaId, id);
        if (!tipoLabor) {
            throw new ErrorTipoLaborNoEncontrado(`El Tipo de Labor con id "${id}" no existe en esta Empresa.`);
        }

        tipoLabor.inactivar();
        await this.repositorio.guardar(tipoLabor);

        return MapeadorTipoLabor.aDto(tipoLabor);
    }

    private verificarPermiso(contexto: ContextoSolicitud): void {
        const tienePermiso = contexto?.permisos?.includes('LAB-UC-001') || contexto?.roles?.includes('ADMINISTRADOR');

        if (!tienePermiso) {
            throw new ErrorAccesoDenegado('No posee permisos suficientes para administrar Tipos de Labor (LAB-UC-001).');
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
