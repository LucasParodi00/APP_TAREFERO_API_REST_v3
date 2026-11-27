import { Inject, Injectable } from '@nestjs/common';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import {
    TOKEN_EJECUCION_LABOR_REPOSITORIO,
} from '../puertos/ejecucion-labor-repositorio.puerto';
import type {
    EjecucionLaborRepositorioPuerto,
} from '../puertos/ejecucion-labor-repositorio.puerto';
import { TOKEN_PROVEEDOR_INVENTARIO } from '../puertos/proveedor-inventario.puerto';
import type { ProveedorInventarioPuerto } from '../puertos/proveedor-inventario.puerto';
import {
    RESOLVEDOR_EMPRESA_PUBLICO,
} from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import type {
    ResolvedorEmpresaPublico,
} from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import { RespuestaEjecucionLaborDto } from '../dtos/respuesta-ejecucion-labor.dto';
import { MapeadorEjecucionLabor } from '../mapeadores/ejecucion-labor.mapeador';
import {
    ErrorAccesoDenegado,
    ErrorEjecucionNoEncontrada,
    ErrorTenantInvalido,
    ErrorVersionNoEncontrada,
} from '../../dominio/errores/errores-labores';

@Injectable()
export class ConfirmarCorreccionEjecucionCasoUso {
    constructor(
        @Inject(TOKEN_EJECUCION_LABOR_REPOSITORIO)
        private readonly ejecucionRepo: EjecucionLaborRepositorioPuerto,
        @Inject(TOKEN_PROVEEDOR_INVENTARIO)
        private readonly inventarioProveedor: ProveedorInventarioPuerto,
        @Inject(RESOLVEDOR_EMPRESA_PUBLICO)
        private readonly resolvedorEmpresa: ResolvedorEmpresaPublico,
    ) {}

    async ejecutar(id: string, contexto: ContextoSolicitud): Promise<RespuestaEjecucionLaborDto> {
        this.verificarPermiso(contexto);
        const empresaId = await this.verificarEmpresa(contexto);

        const ejecucion = await this.ejecucionRepo.obtenerPorId(empresaId, id);
        if (!ejecucion) {
            throw new ErrorEjecucionNoEncontrada(`No se encontró la Ejecución de Labor con ID ${id}.`);
        }

        const versionEnPrep = ejecucion.versionEnPreparacion;
        if (!versionEnPrep) {
            throw new ErrorVersionNoEncontrada('No existe una versión en preparación para confirmar en esta Ejecución.');
        }

        const consumos = versionEnPrep.consumos;
        if (consumos.length > 0) {
            const resultados = await this.inventarioProveedor.confirmarConsumos(
                empresaId,
                ejecucion.id,
                consumos.map((c) => ({
                    consumoId: c.id,
                    articuloId: c.articuloId,
                    almacenId: c.almacenId,
                    partidaId: c.partidaId,
                    cantidad: c.cantidad,
                    unidadId: c.unidadId,
                })),
            );

            for (const res of resultados) {
                const c = consumos.find((item) => item.id === res.consumoId);
                if (c) {
                    if (res.aprobado) {
                        c.marcarConfirmado();
                    } else {
                        c.marcarRechazado(res.motivoRechazo ?? 'Rechazado por Inventario');
                    }
                }
            }
        }

        ejecucion.confirmarCorreccion(contexto.actorId);
        await this.ejecucionRepo.guardar(ejecucion);

        return MapeadorEjecucionLabor.aRespuesta(ejecucion);
    }

    private verificarPermiso(contexto: ContextoSolicitud): void {
        const tienePermiso = contexto.permisos?.includes('LAB-UC-010');
        const rolesValidos = ['ADMINISTRADOR'];
        const tieneRol = contexto.roles?.some((r) => rolesValidos.includes(r.toUpperCase()));

        if (!tienePermiso && !tieneRol) {
            throw new ErrorAccesoDenegado('No posee permisos suficientes para confirmar la corrección (requiere Administrador).');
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
}
