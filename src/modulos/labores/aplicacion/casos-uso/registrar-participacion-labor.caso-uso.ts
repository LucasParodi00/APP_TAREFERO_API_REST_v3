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
import { TOKEN_PROVEEDOR_TERRITORIO } from '../puertos/proveedor-territorio.puerto';
import type { ProveedorTerritorioPuerto } from '../puertos/proveedor-territorio.puerto';
import {
    RESOLVEDOR_EMPRESA_PUBLICO,
} from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import type {
    ResolvedorEmpresaPublico,
} from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import { SolicitudRegistrarParticipacionDto } from '../dtos/solicitud-ejecucion-labor.dto';
import { RespuestaEjecucionLaborDto } from '../dtos/respuesta-ejecucion-labor.dto';
import { MapeadorEjecucionLabor } from '../mapeadores/ejecucion-labor.mapeador';
import { ParticipacionLabor } from '../../dominio/entidades/participacion-labor.entidad';
import { IntervaloParticipacion } from '../../dominio/entidades/intervalo-participacion.entidad';
import { IntervaloTiempo } from '../../dominio/objetos-valor/intervalo-tiempo.vo';
import { PorcentajeOperativo } from '../../dominio/objetos-valor/porcentaje-operativo.vo';
import { CantidadIndividual } from '../../dominio/objetos-valor/cantidad-individual.vo';
import {
    ErrorAccesoDenegado,
    ErrorAlcanceTerritorialDenegado,
    ErrorAsignacionInvalida,
    ErrorEjecucionNoEncontrada,
    ErrorRemuneracionFueraDeModulo,
    ErrorTenantInvalido,
    ErrorTransicionEjecucionInvalida,
} from '../../dominio/errores/errores-labores';
import { EstadoEjecucionLabor } from '../../dominio/enumeraciones';

@Injectable()
export class RegistrarParticipacionLaborCasoUso {
    constructor(
        @Inject(TOKEN_EJECUCION_LABOR_REPOSITORIO)
        private readonly ejecucionRepo: EjecucionLaborRepositorioPuerto,
        @Inject(TOKEN_PROVEEDOR_PERSONAL)
        private readonly personalProveedor: ProveedorPersonalPuerto,
        @Inject(TOKEN_PROVEEDOR_TERRITORIO)
        private readonly territorioProveedor: ProveedorTerritorioPuerto,
        @Inject(RESOLVEDOR_EMPRESA_PUBLICO)
        private readonly resolvedorEmpresa: ResolvedorEmpresaPublico,
    ) {}

    async ejecutar(
        id: string,
        dto: SolicitudRegistrarParticipacionDto,
        contexto: ContextoSolicitud,
    ): Promise<RespuestaEjecucionLaborDto> {
        this.verificarPermiso(contexto);
        const empresaId = await this.verificarEmpresa(contexto);

        const ejecucion = await this.ejecucionRepo.obtenerPorId(empresaId, id);
        if (!ejecucion) {
            throw new ErrorEjecucionNoEncontrada(`No se encontró la Ejecución de Labor con ID ${id}.`);
        }

        if (ejecucion.estado === EstadoEjecucionLabor.CANCELADA) {
            throw new ErrorTransicionEjecucionInvalida('No se pueden registrar participaciones en una ejecución cancelada.');
        }

        await this.validarAlcanceTerritorial(contexto, empresaId, ejecucion.versionActual.chacraId);

        const participacionesEntidades: ParticipacionLabor[] = [];

        for (const item of dto.participaciones) {
            // Regla LAB-BR-016 y LAB-BR-017: Prohibición de remuneración en Labores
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
                versionEjecucionId: ejecucion.versionActual.id,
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

        ejecucion.agregarParticipaciones(participacionesEntidades);
        await this.ejecucionRepo.guardar(ejecucion);

        return MapeadorEjecucionLabor.aRespuesta(ejecucion);
    }

    private verificarPermiso(contexto: ContextoSolicitud): void {
        const tienePermiso = contexto.permisos?.includes('LAB-UC-006');
        const rolesValidos = ['ADMINISTRADOR', 'RESPONSABLE_PRODUCCION', 'CAPATAZ', 'ENCARGADO'];
        const tieneRol = contexto.roles?.some((r) => rolesValidos.includes(r.toUpperCase()));

        if (!tienePermiso && !tieneRol) {
            throw new ErrorAccesoDenegado('No posee permisos suficientes para registrar participaciones en la Ejecución.');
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
