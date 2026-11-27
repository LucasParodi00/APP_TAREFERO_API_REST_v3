import { Inject, Injectable } from '@nestjs/common';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import {
    TOKEN_EJECUCION_LABOR_REPOSITORIO,
} from '../puertos/ejecucion-labor-repositorio.puerto';
import type {
    EjecucionLaborRepositorioPuerto,
} from '../puertos/ejecucion-labor-repositorio.puerto';
import { TOKEN_PROVEEDOR_PERSONAL } from '../puertos/proveedor-personal.puerto';
import type { ProveedorPersonalPuerto } from '../puertos/proveedor-personal.puerto';
import {
    RESOLVEDOR_EMPRESA_PUBLICO,
} from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import type {
    ResolvedorEmpresaPublico,
} from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import { SolicitudModificarVersionDto } from '../dtos/solicitud-ejecucion-labor.dto';
import { RespuestaEjecucionLaborDto } from '../dtos/respuesta-ejecucion-labor.dto';
import { MapeadorEjecucionLabor } from '../mapeadores/ejecucion-labor.mapeador';
import { ParticipacionLabor } from '../../dominio/entidades/participacion-labor.entidad';
import { ConsumoLabor } from '../../dominio/entidades/consumo-labor.entidad';
import { IntervaloParticipacion } from '../../dominio/entidades/intervalo-participacion.entidad';
import { IntervaloTiempo } from '../../dominio/objetos-valor/intervalo-tiempo.vo';
import { PorcentajeOperativo } from '../../dominio/objetos-valor/porcentaje-operativo.vo';
import { CantidadIndividual } from '../../dominio/objetos-valor/cantidad-individual.vo';
import {
    ErrorAccesoDenegado,
    ErrorAsignacionInvalida,
    ErrorEjecucionNoEncontrada,
    ErrorRemuneracionFueraDeModulo,
    ErrorTenantInvalido,
    ErrorVersionNoEncontrada,
} from '../../dominio/errores/errores-labores';

@Injectable()
export class ModificarVersionEnPreparacionCasoUso {
    constructor(
        @Inject(TOKEN_EJECUCION_LABOR_REPOSITORIO)
        private readonly ejecucionRepo: EjecucionLaborRepositorioPuerto,
        @Inject(TOKEN_PROVEEDOR_PERSONAL)
        private readonly personalProveedor: ProveedorPersonalPuerto,
        @Inject(RESOLVEDOR_EMPRESA_PUBLICO)
        private readonly resolvedorEmpresa: ResolvedorEmpresaPublico,
    ) {}

    async ejecutar(
        id: string,
        dto: SolicitudModificarVersionDto,
        contexto: ContextoSolicitud,
    ): Promise<RespuestaEjecucionLaborDto> {
        this.verificarPermiso(contexto);
        const empresaId = await this.verificarEmpresa(contexto);

        const ejecucion = await this.ejecucionRepo.obtenerPorId(empresaId, id);
        if (!ejecucion) {
            throw new ErrorEjecucionNoEncontrada(`No se encontró la Ejecución de Labor con ID ${id}.`);
        }

        const versionEnPrep = ejecucion.versionEnPreparacion;
        if (!versionEnPrep) {
            throw new ErrorVersionNoEncontrada('No existe una versión en preparación para esta Ejecución de Labor.');
        }

        if (
            dto.notas !== undefined ||
            dto.superficieReal !== undefined ||
            dto.unidadSuperficieId !== undefined ||
            dto.cantidadReal !== undefined ||
            dto.unidadCantidadId !== undefined
        ) {
            versionEnPrep.actualizarDatosOperativos({
                notas: dto.notas,
                superficieReal: dto.superficieReal,
                unidadSuperficieId: dto.unidadSuperficieId,
                cantidadReal: dto.cantidadReal,
                unidadCantidadId: dto.unidadCantidadId,
            });
        }

        if (dto.participaciones !== undefined) {
            const participacionesEntidades: ParticipacionLabor[] = [];

            for (const item of dto.participaciones) {
                // LAB-BR-016 y LAB-BR-017: Prohibición de remuneraciones en Labores
                if ('tarifa' in item || 'remuneracion' in item || 'monto' in item || 'precio' in item || 'costo' in item) {
                    throw new ErrorRemuneracionFueraDeModulo();
                }

                if (item.cuadrillaId) {
                    const cuadrillaActiva = await this.personalProveedor.validarCuadrillaActiva(empresaId, item.cuadrillaId);
                    if (!cuadrillaActiva) {
                        throw new ErrorAsignacionInvalida(
                            `La cuadrilla ${item.cuadrillaId} no existe o no se encuentra activa en la Empresa.`,
                        );
                    }
                }

                const empleadoActivo = await this.personalProveedor.validarEmpleadoActivo(empresaId, item.empleadoId);
                if (!empleadoActivo) {
                    throw new ErrorAsignacionInvalida(
                        `El empleado ${item.empleadoId} no existe o no se encuentra activo en la Empresa.`,
                    );
                }

                const intervalosEntidades = (item.intervalos ?? []).map(
                    (inv) =>
                        new IntervaloParticipacion({
                            intervalo: new IntervaloTiempo(new Date(inv.inicio), inv.fin ? new Date(inv.fin) : null),
                        }),
                );

                const participacion = ParticipacionLabor.crear({
                    empresaId,
                    versionEjecucionId: versionEnPrep.id,
                    empleadoId: item.empleadoId,
                    cuadrillaId: item.cuadrillaId ?? null,
                    porcentajeOperativo:
                        item.porcentajeOperativo !== undefined && item.porcentajeOperativo !== null
                            ? new PorcentajeOperativo(item.porcentajeOperativo)
                            : null,
                    cantidadIndividual:
                        item.cantidadIndividual !== undefined && item.cantidadIndividual !== null
                            ? new CantidadIndividual(item.cantidadIndividual)
                            : null,
                    intervalos: intervalosEntidades,
                });

                participacionesEntidades.push(participacion);
            }

            versionEnPrep.reemplazarParticipaciones(participacionesEntidades);
        }

        if (dto.consumos !== undefined) {
            const consumosEntidades = dto.consumos.map((item) =>
                ConsumoLabor.crear({
                    empresaId,
                    versionEjecucionId: versionEnPrep.id,
                    articuloId: item.articuloId,
                    almacenId: item.almacenId,
                    partidaId: item.partidaId ?? null,
                    cantidad: item.cantidad,
                    unidadId: item.unidadId,
                }),
            );
            versionEnPrep.reemplazarConsumos(consumosEntidades);
        }

        await this.ejecucionRepo.guardar(ejecucion);
        return MapeadorEjecucionLabor.aRespuesta(ejecucion);
    }

    private verificarPermiso(contexto: ContextoSolicitud): void {
        const tienePermiso = contexto.permisos?.includes('LAB-UC-010');
        const rolesValidos = ['ADMINISTRADOR'];
        const tieneRol = contexto.roles?.some((r) => rolesValidos.includes(r.toUpperCase()));

        if (!tienePermiso && !tieneRol) {
            throw new ErrorAccesoDenegado(
                'No posee permisos suficientes para modificar la versión en preparación (requiere Administrador).',
            );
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
