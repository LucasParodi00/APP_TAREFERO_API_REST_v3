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
import {
    SolicitudPausarEjecucionDto,
    SolicitudFinalizarEjecucionDto,
    SolicitudCancelarEjecucionDto,
} from '../dtos/solicitud-ejecucion-labor.dto';
import { RespuestaEjecucionLaborDto } from '../dtos/respuesta-ejecucion-labor.dto';
import { MapeadorEjecucionLabor } from '../mapeadores/ejecucion-labor.mapeador';
import { MotivoCancelacion } from '../../dominio/objetos-valor/motivo-cancelacion.vo';
import {
    ErrorAccesoDenegado,
    ErrorAlcanceTerritorialDenegado,
    ErrorCancelacionInvalida,
    ErrorEjecucionNoEncontrada,
    ErrorTenantInvalido,
} from '../../dominio/errores/errores-labores';

@Injectable()
export class CambiarEstadoOperativoEjecucionCasoUso {
    constructor(
        @Inject(TOKEN_EJECUCION_LABOR_REPOSITORIO)
        private readonly ejecucionRepo: EjecucionLaborRepositorioPuerto,
        @Inject(TOKEN_PROVEEDOR_TERRITORIO)
        private readonly territorioProveedor: ProveedorTerritorioPuerto,
        @Inject(RESOLVEDOR_EMPRESA_PUBLICO)
        private readonly resolvedorEmpresa: ResolvedorEmpresaPublico,
    ) {}

    async pausar(id: string, dto: SolicitudPausarEjecucionDto, contexto: ContextoSolicitud): Promise<RespuestaEjecucionLaborDto> {
        this.verificarPermiso(contexto);
        const empresaId = await this.verificarEmpresa(contexto);
        const ejecucion = await this.obtenerEjecucion(empresaId, id);

        await this.validarAlcanceTerritorial(contexto, empresaId, ejecucion.versionActual.chacraId);

        ejecucion.pausar(contexto.actorId, dto?.motivo ?? null);
        await this.ejecucionRepo.guardar(ejecucion);

        return MapeadorEjecucionLabor.aRespuesta(ejecucion);
    }

    async reanudar(id: string, contexto: ContextoSolicitud): Promise<RespuestaEjecucionLaborDto> {
        this.verificarPermiso(contexto);
        const empresaId = await this.verificarEmpresa(contexto);
        const ejecucion = await this.obtenerEjecucion(empresaId, id);

        await this.validarAlcanceTerritorial(contexto, empresaId, ejecucion.versionActual.chacraId);

        ejecucion.reanudar(contexto.actorId);
        await this.ejecucionRepo.guardar(ejecucion);

        return MapeadorEjecucionLabor.aRespuesta(ejecucion);
    }

    async finalizar(
        id: string,
        dto: SolicitudFinalizarEjecucionDto,
        contexto: ContextoSolicitud,
    ): Promise<RespuestaEjecucionLaborDto> {
        this.verificarPermiso(contexto);
        const empresaId = await this.verificarEmpresa(contexto);
        const ejecucion = await this.obtenerEjecucion(empresaId, id);

        await this.validarAlcanceTerritorial(contexto, empresaId, ejecucion.versionActual.chacraId);

        const finReal = dto?.finReal ? new Date(dto.finReal) : new Date();
        ejecucion.finalizar(contexto.actorId, finReal);
        await this.ejecucionRepo.guardar(ejecucion);

        return MapeadorEjecucionLabor.aRespuesta(ejecucion);
    }

    async cancelar(
        id: string,
        dto: SolicitudCancelarEjecucionDto,
        contexto: ContextoSolicitud,
    ): Promise<RespuestaEjecucionLaborDto> {
        this.verificarPermiso(contexto);
        const empresaId = await this.verificarEmpresa(contexto);
        const ejecucion = await this.obtenerEjecucion(empresaId, id);

        await this.validarAlcanceTerritorial(contexto, empresaId, ejecucion.versionActual.chacraId);

        if (!dto?.motivoCancelacion || !dto.motivoCancelacion.trim()) {
            throw new ErrorCancelacionInvalida('El motivo de cancelación de la ejecución es obligatorio.');
        }

        const motivoVO = new MotivoCancelacion(dto.motivoCancelacion);
        ejecucion.cancelar(contexto.actorId, motivoVO);
        await this.ejecucionRepo.guardar(ejecucion);

        return MapeadorEjecucionLabor.aRespuesta(ejecucion);
    }

    private async obtenerEjecucion(empresaId: string, id: string) {
        const ejecucion = await this.ejecucionRepo.obtenerPorId(empresaId, id);
        if (!ejecucion) {
            throw new ErrorEjecucionNoEncontrada(`No se encontró la Ejecución de Labor con ID ${id}.`);
        }
        return ejecucion;
    }

    private verificarPermiso(contexto: ContextoSolicitud): void {
        const tienePermiso = contexto.permisos?.includes('LAB-UC-008');
        const rolesValidos = ['ADMINISTRADOR', 'RESPONSABLE_PRODUCCION', 'CAPATAZ', 'ENCARGADO'];
        const tieneRol = contexto.roles?.some((r) => rolesValidos.includes(r.toUpperCase()));

        if (!tienePermiso && !tieneRol) {
            throw new ErrorAccesoDenegado('No posee permisos suficientes para operar el estado de la Ejecución de Labor.');
        }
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
