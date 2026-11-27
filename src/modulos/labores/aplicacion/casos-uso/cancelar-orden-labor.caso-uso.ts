import { Inject, Injectable } from '@nestjs/common';
import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { TOKEN_ORDEN_LABOR_REPOSITORIO } from '../puertos/orden-labor-repositorio.puerto';
import type { OrdenLaborRepositorioPuerto } from '../puertos/orden-labor-repositorio.puerto';
import { TOKEN_PROVEEDOR_TERRITORIO } from '../puertos/proveedor-territorio.puerto';
import type { ProveedorTerritorioPuerto } from '../puertos/proveedor-territorio.puerto';
import {
    RESOLVEDOR_EMPRESA_PUBLICO,
} from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import type {
    ResolvedorEmpresaPublico,
} from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import { SolicitudCancelarOrdenLaborDto } from '../dtos/solicitud-orden-labor.dto';
import { RespuestaOrdenLaborDto } from '../dtos/respuesta-orden-labor.dto';
import { MapeadorOrdenLabor } from '../mapeadores/orden-labor.mapeador';
import { MotivoCancelacion } from '../../dominio/objetos-valor/motivo-cancelacion.vo';
import {
    ErrorAccesoDenegado,
    ErrorAlcanceTerritorialDenegado,
    ErrorCancelacionInvalida,
    ErrorOrdenNoEncontrada,
    ErrorTenantInvalido,
} from '../../dominio/errores/errores-labores';

@Injectable()
export class CancelarOrdenLaborCasoUso {
    constructor(
        @Inject(TOKEN_ORDEN_LABOR_REPOSITORIO)
        private readonly ordenRepo: OrdenLaborRepositorioPuerto,
        @Inject(TOKEN_PROVEEDOR_TERRITORIO)
        private readonly territorioProveedor: ProveedorTerritorioPuerto,
        @Inject(RESOLVEDOR_EMPRESA_PUBLICO)
        private readonly resolvedorEmpresa: ResolvedorEmpresaPublico,
    ) {}

    async ejecutar(
        id: string,
        comando: SolicitudCancelarOrdenLaborDto,
        contexto: ContextoSolicitud,
    ): Promise<RespuestaOrdenLaborDto> {
        this.verificarPermiso(contexto);
        const empresaId = await this.verificarEmpresa(contexto);

        if (!comando.motivoCancelacion || !comando.motivoCancelacion.trim()) {
            throw new ErrorCancelacionInvalida('El motivo de cancelación es obligatorio.');
        }

        const orden = await this.ordenRepo.obtenerPorId(empresaId, id);
        if (!orden) {
            throw new ErrorOrdenNoEncontrada(`No se encontró la Orden de Labor con ID ${id}.`);
        }

        const esCapataz = contexto.roles?.includes('CAPATAZ') && !contexto.roles?.includes('ADMINISTRADOR');
        if (esCapataz && orden.chacraId) {
            const tieneAcceso = await this.territorioProveedor.validarChacraAsignada(
                empresaId,
                orden.chacraId,
                contexto.actorId,
                'CAPATAZ',
            );
            if (!tieneAcceso) {
                throw new ErrorAlcanceTerritorialDenegado(`El Capataz no tiene asignada la Chacra ${orden.chacraId}.`);
            }
        }

        const motivoVo = new MotivoCancelacion(comando.motivoCancelacion);
        orden.cancelar(motivoVo);

        await this.ordenRepo.guardar(orden);

        return MapeadorOrdenLabor.aDto(orden);
    }

    private verificarPermiso(contexto: ContextoSolicitud): void {
        const tieneRol =
            contexto?.roles?.includes('ADMINISTRADOR') ||
            contexto?.roles?.includes('CAPATAZ') ||
            contexto?.permisos?.includes('LAB-UC-004');

        if (!tieneRol) {
            throw new ErrorAccesoDenegado('No posee permisos suficientes para cancelar Órdenes de Labor (LAB-UC-004).');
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
