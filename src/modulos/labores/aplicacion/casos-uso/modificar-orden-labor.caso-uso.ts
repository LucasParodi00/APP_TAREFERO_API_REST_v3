import { Inject, Injectable } from '@nestjs/common';
import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { TOKEN_ORDEN_LABOR_REPOSITORIO } from '../puertos/orden-labor-repositorio.puerto';
import type { OrdenLaborRepositorioPuerto } from '../puertos/orden-labor-repositorio.puerto';
import { TOKEN_PROVEEDOR_TERRITORIO } from '../puertos/proveedor-territorio.puerto';
import type { ProveedorTerritorioPuerto } from '../puertos/proveedor-territorio.puerto';
import { TOKEN_PROVEEDOR_PERSONAL } from '../puertos/proveedor-personal.puerto';
import type { ProveedorPersonalPuerto } from '../puertos/proveedor-personal.puerto';
import {
    RESOLVEDOR_EMPRESA_PUBLICO,
} from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import type {
    ResolvedorEmpresaPublico,
} from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import { SolicitudModificarOrdenLaborDto } from '../dtos/solicitud-orden-labor.dto';
import { RespuestaOrdenLaborDto } from '../dtos/respuesta-orden-labor.dto';
import { MapeadorOrdenLabor } from '../mapeadores/orden-labor.mapeador';
import { AsignacionOrden } from '../../dominio/entidades/asignacion-orden.entidad';
import { EvidenciaLabor } from '../../dominio/entidades/evidencia-labor.entidad';
import { AlcanceCuantificado } from '../../dominio/objetos-valor/alcance-cuantificado.vo';
import {
    ErrorAccesoDenegado,
    ErrorAlcanceTerritorialDenegado,
    ErrorAsignacionInvalida,
    ErrorLoteInactivo,
    ErrorOrdenNoEncontrada,
    ErrorTenantInvalido,
} from '../../dominio/errores/errores-labores';

@Injectable()
export class ModificarOrdenLaborCasoUso {
    constructor(
        @Inject(TOKEN_ORDEN_LABOR_REPOSITORIO)
        private readonly ordenRepo: OrdenLaborRepositorioPuerto,
        @Inject(TOKEN_PROVEEDOR_TERRITORIO)
        private readonly territorioProveedor: ProveedorTerritorioPuerto,
        @Inject(TOKEN_PROVEEDOR_PERSONAL)
        private readonly personalProveedor: ProveedorPersonalPuerto,
        @Inject(RESOLVEDOR_EMPRESA_PUBLICO)
        private readonly resolvedorEmpresa: ResolvedorEmpresaPublico,
    ) {}

    async ejecutar(
        id: string,
        comando: SolicitudModificarOrdenLaborDto,
        contexto: ContextoSolicitud,
    ): Promise<RespuestaOrdenLaborDto> {
        this.verificarPermiso(contexto);
        const empresaId = await this.verificarEmpresa(contexto);

        const orden = await this.ordenRepo.obtenerPorId(empresaId, id);
        if (!orden) {
            throw new ErrorOrdenNoEncontrada(`No se encontró la Orden de Labor con ID ${id}.`);
        }

        const chacraFinal = comando.chacraId !== undefined ? comando.chacraId : orden.chacraId;
        const esCapataz = contexto.roles?.includes('CAPATAZ') && !contexto.roles?.includes('ADMINISTRADOR');
        if (esCapataz && chacraFinal) {
            const tieneAcceso = await this.territorioProveedor.validarChacraAsignada(
                empresaId,
                chacraFinal,
                contexto.actorId,
                'CAPATAZ',
            );
            if (!tieneAcceso) {
                throw new ErrorAlcanceTerritorialDenegado(`El Capataz no tiene asignada la Chacra ${chacraFinal}.`);
            }
        }

        if (comando.loteId) {
            const loteActivo = await this.territorioProveedor.validarLoteActivo(empresaId, comando.loteId);
            if (!loteActivo) {
                throw new ErrorLoteInactivo(`El Lote ${comando.loteId} no se encuentra ACTIVO.`);
            }
        }

        let asignaciones: AsignacionOrden[] | undefined;
        if (comando.asignaciones !== undefined) {
            asignaciones = [];
            for (const asigDto of comando.asignaciones) {
                if (asigDto.empleadoId) {
                    const valido = await this.personalProveedor.validarEmpleadoActivo(empresaId, asigDto.empleadoId);
                    if (!valido) {
                        throw new ErrorAsignacionInvalida(`El empleado ${asigDto.empleadoId} no se encuentra activo.`);
                    }
                }
                if (asigDto.cuadrillaId) {
                    const valida = await this.personalProveedor.validarCuadrillaActiva(empresaId, asigDto.cuadrillaId);
                    if (!valida) {
                        throw new ErrorAsignacionInvalida(`La cuadrilla ${asigDto.cuadrillaId} no se encuentra activa.`);
                    }
                }
                asignaciones.push(
                    AsignacionOrden.crear({
                        empresaId,
                        ordenLaborId: orden.id,
                        tipoAsignacion: asigDto.tipoAsignacion,
                        empleadoId: asigDto.empleadoId,
                        cuadrillaId: asigDto.cuadrillaId,
                    }),
                );
            }
        }

        let evidencias: EvidenciaLabor[] | undefined;
        if (comando.evidencias !== undefined) {
            evidencias = comando.evidencias.map((evDto) =>
                EvidenciaLabor.crear({
                    empresaId,
                    ordenLaborId: orden.id,
                    archivoId: evDto.archivoId,
                    tipo: evDto.tipo,
                    descripcion: evDto.descripcion,
                }),
            );
        }

        let alcanceVo: AlcanceCuantificado | null | undefined = undefined;
        if (
            comando.superficieEstimadaHectareas !== undefined ||
            comando.cantidadEstimada !== undefined ||
            comando.unidadMedidaId !== undefined
        ) {
            alcanceVo = new AlcanceCuantificado({
                superficieEstimadaHectareas: comando.superficieEstimadaHectareas ?? undefined,
                cantidad: comando.cantidadEstimada ?? undefined,
                unidadId: comando.unidadMedidaId ?? undefined,
            });
        }

        orden.modificar({
            chacraId: comando.chacraId,
            loteId: comando.loteId,
            implantacionId: comando.implantacionId,
            cicloId: comando.cicloId,
            ubicacionOperativa: comando.ubicacionOperativa,
            inicioPrevisto: comando.inicioPrevisto ? new Date(comando.inicioPrevisto) : undefined,
            finPrevisto: comando.finPrevisto ? new Date(comando.finPrevisto) : comando.finPrevisto === null ? null : undefined,
            alcanceCuantificado: alcanceVo,
            notas: comando.notas,
            prioridad: comando.prioridad,
            motivoAjustePrioridad: comando.motivoAjustePrioridad,
            asignaciones,
            evidencias,
        });

        await this.ordenRepo.guardar(orden);

        return MapeadorOrdenLabor.aDto(orden);
    }

    private verificarPermiso(contexto: ContextoSolicitud): void {
        const tieneRol =
            contexto?.roles?.includes('ADMINISTRADOR') ||
            contexto?.roles?.includes('CAPATAZ') ||
            contexto?.permisos?.includes('LAB-UC-004');

        if (!tieneRol) {
            throw new ErrorAccesoDenegado('No posee permisos suficientes para modificar Órdenes de Labor (LAB-UC-004).');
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
