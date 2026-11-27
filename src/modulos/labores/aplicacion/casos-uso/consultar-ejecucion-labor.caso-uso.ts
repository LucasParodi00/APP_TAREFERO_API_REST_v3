import { Inject, Injectable } from '@nestjs/common';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import {
    TOKEN_EJECUCION_LABOR_REPOSITORIO,
} from '../puertos/ejecucion-labor-repositorio.puerto';
import type {
    EjecucionLaborRepositorioPuerto,
} from '../puertos/ejecucion-labor-repositorio.puerto';
import { TOKEN_PROVEEDOR_TERRITORIO } from '../puertos/proveedor-territorio.puerto';
import type { ProveedorTerritorioPuerto } from '../puertos/proveedor-territorio.puerto';
import {
    RESOLVEDOR_EMPRESA_PUBLICO,
} from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import type {
    ResolvedorEmpresaPublico,
} from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import { RespuestaEjecucionLaborDto } from '../dtos/respuesta-ejecucion-labor.dto';
import { MapeadorEjecucionLabor } from '../mapeadores/ejecucion-labor.mapeador';
import {
    ErrorAlcanceTerritorialDenegado,
    ErrorEjecucionNoEncontrada,
    ErrorTenantInvalido,
} from '../../dominio/errores/errores-labores';

@Injectable()
export class ConsultarEjecucionLaborCasoUso {
    constructor(
        @Inject(TOKEN_EJECUCION_LABOR_REPOSITORIO)
        private readonly ejecucionRepo: EjecucionLaborRepositorioPuerto,
        @Inject(TOKEN_PROVEEDOR_TERRITORIO)
        private readonly territorioProveedor: ProveedorTerritorioPuerto,
        @Inject(RESOLVEDOR_EMPRESA_PUBLICO)
        private readonly resolvedorEmpresa: ResolvedorEmpresaPublico,
    ) {}

    async ejecutar(id: string, contexto: ContextoSolicitud): Promise<RespuestaEjecucionLaborDto> {
        const empresaId = await this.verificarEmpresa(contexto);
        const ejecucion = await this.ejecucionRepo.obtenerPorId(empresaId, id);
        if (!ejecucion) {
            throw new ErrorEjecucionNoEncontrada(`No se encontró la Ejecución de Labor con ID ${id}.`);
        }

        await this.validarAlcanceTerritorial(contexto, empresaId, ejecucion.versionActual.chacraId);

        return MapeadorEjecucionLabor.aRespuesta(ejecucion);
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

    private async validarAlcanceTerritorial(
        contexto: ContextoSolicitud,
        empresaId: string,
        chacraId?: string | null,
    ): Promise<void> {
        const esAdminOResp = contexto.roles?.some((r) => ['ADMINISTRADOR', 'RESPONSABLE_PRODUCCION'].includes(r.toUpperCase()));
        if (esAdminOResp) {
            return;
        }

        if (chacraId) {
            const tieneAsignacion = await this.territorioProveedor.validarChacraAsignada(
                empresaId,
                chacraId,
                contexto.actorId,
                'CAPATAZ',
            );
            if (!tieneAsignacion) {
                throw new ErrorAlcanceTerritorialDenegado(
                    `El usuario no tiene alcance territorial asignado para operar en la Chacra ${chacraId}.`,
                );
            }
        }
    }
}
