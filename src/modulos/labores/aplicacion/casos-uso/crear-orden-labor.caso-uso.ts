import { Inject, Injectable } from '@nestjs/common';
import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { TOKEN_ORDEN_LABOR_REPOSITORIO } from '../puertos/orden-labor-repositorio.puerto';
import type { OrdenLaborRepositorioPuerto } from '../puertos/orden-labor-repositorio.puerto';
import { TOKEN_TIPO_LABOR_REPOSITORIO } from '../puertos/tipo-labor-repositorio.puerto';
import type { TipoLaborRepositorioPuerto } from '../puertos/tipo-labor-repositorio.puerto';
import { TOKEN_PROVEEDOR_CAMPANIAS } from '../puertos/proveedor-campanias.puerto';
import type { ProveedorCampaniasPuerto } from '../puertos/proveedor-campanias.puerto';
import { TOKEN_PROVEEDOR_TERRITORIO } from '../puertos/proveedor-territorio.puerto';
import type { ProveedorTerritorioPuerto } from '../puertos/proveedor-territorio.puerto';
import { TOKEN_PROVEEDOR_PERSONAL } from '../puertos/proveedor-personal.puerto';
import type { ProveedorPersonalPuerto } from '../puertos/proveedor-personal.puerto';
import { TOKEN_PROVEEDOR_OBSERVACIONES } from '../puertos/proveedor-observaciones.puerto';
import type { ProveedorObservacionesPuerto } from '../puertos/proveedor-observaciones.puerto';
import {
    RESOLVEDOR_EMPRESA_PUBLICO,
} from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import type {
    ResolvedorEmpresaPublico,
} from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import { ResolvedorCampaniaLabor } from '../../dominio/servicios/resolvedor-campania-labor.servicio';
import { SolicitudCrearOrdenLaborDto } from '../dtos/solicitud-orden-labor.dto';
import { RespuestaOrdenLaborDto } from '../dtos/respuesta-orden-labor.dto';
import { MapeadorOrdenLabor } from '../mapeadores/orden-labor.mapeador';
import { OrdenLabor } from '../../dominio/entidades/orden-labor.entidad';
import { AsignacionOrden } from '../../dominio/entidades/asignacion-orden.entidad';
import { EvidenciaLabor } from '../../dominio/entidades/evidencia-labor.entidad';
import { AlcanceCuantificado } from '../../dominio/objetos-valor/alcance-cuantificado.vo';
import { PrioridadOrdenLabor } from '../../dominio/enumeraciones/prioridad-orden-labor.enum';
import { EstadoTipoLabor } from '../../dominio/enumeraciones/estado-tipo-labor.enum';
import {
    ErrorAccesoDenegado,
    ErrorAlcanceTerritorialDenegado,
    ErrorCampaniaInvalida,
    ErrorContextoInvalido,
    ErrorLoteInactivo,
    ErrorTenantInvalido,
    ErrorTipoLaborInvalido,
    ErrorTipoLaborNoEncontrado,
    ErrorAsignacionInvalida,
} from '../../dominio/errores/errores-labores';

@Injectable()
export class CrearOrdenLaborCasoUso {
    constructor(
        @Inject(TOKEN_ORDEN_LABOR_REPOSITORIO)
        private readonly ordenRepo: OrdenLaborRepositorioPuerto,
        @Inject(TOKEN_TIPO_LABOR_REPOSITORIO)
        private readonly tipoLaborRepo: TipoLaborRepositorioPuerto,
        @Inject(TOKEN_PROVEEDOR_CAMPANIAS)
        private readonly campaniasProveedor: ProveedorCampaniasPuerto,
        @Inject(TOKEN_PROVEEDOR_TERRITORIO)
        private readonly territorioProveedor: ProveedorTerritorioPuerto,
        @Inject(TOKEN_PROVEEDOR_PERSONAL)
        private readonly personalProveedor: ProveedorPersonalPuerto,
        @Inject(TOKEN_PROVEEDOR_OBSERVACIONES)
        private readonly observacionesProveedor: ProveedorObservacionesPuerto,
        @Inject(RESOLVEDOR_EMPRESA_PUBLICO)
        private readonly resolvedorEmpresa: ResolvedorEmpresaPublico,
        private readonly resolvedorCampania: ResolvedorCampaniaLabor,
    ) {}

    async ejecutar(comando: SolicitudCrearOrdenLaborDto, contexto: ContextoSolicitud): Promise<RespuestaOrdenLaborDto> {
        this.verificarPermiso(contexto);
        const empresaId = await this.verificarEmpresa(contexto);

        // 1. Validar Tipo de Labor
        const tipoLabor = await this.tipoLaborRepo.obtenerPorId(empresaId, comando.tipoLaborId);
        if (!tipoLabor) {
            throw new ErrorTipoLaborNoEncontrado(`El Tipo de Labor ${comando.tipoLaborId} no existe.`);
        }
        if (tipoLabor.estado !== EstadoTipoLabor.ACTIVO) {
            throw new ErrorTipoLaborInvalido('El Tipo de Labor debe encontrarse ACTIVO para planificar.');
        }

        // 2. Validar Alcance territorial del Capataz (LAB-BR-030)
        const esCapataz = contexto.roles?.includes('CAPATAZ') && !contexto.roles?.includes('ADMINISTRADOR');
        if (esCapataz && comando.chacraId) {
            const tieneAcceso = await this.territorioProveedor.validarChacraAsignada(
                empresaId,
                comando.chacraId,
                contexto.actorId,
                'CAPATAZ',
            );
            if (!tieneAcceso) {
                throw new ErrorAlcanceTerritorialDenegado(`El Capataz no tiene asignada la Chacra ${comando.chacraId}.`);
            }
        }

        // 3. Validar Lote activo (LAB-BR-031) y correspondencia con Chacra
        if (comando.loteId) {
            const loteActivo = await this.territorioProveedor.validarLoteActivo(empresaId, comando.loteId);
            if (!loteActivo) {
                throw new ErrorLoteInactivo(`El Lote ${comando.loteId} no se encuentra ACTIVO.`);
            }
        }

        // 4. Resolver Campaña (LAB-BR-028)
        let campaniaId = comando.campaniaId?.trim().toLowerCase();
        const inicioPrevisto = new Date(comando.inicioPrevisto);

        if (!campaniaId) {
            const campaniasActivas = await this.campaniasProveedor.obtenerCampaniasActivas(empresaId, inicioPrevisto);
            campaniaId = this.resolvedorCampania.resolver({
                campaniasCompatibles: campaniasActivas.map((c) => ({
                    id: c.id,
                    nombre: c.nombre,
                    estado: 'ACTIVA',
                })),
                campaniaIdExcepcional: null,
            });
        } else {
            const campania = await this.campaniasProveedor.obtenerCampaniaPorId(empresaId, campaniaId);
            if (!campania) {
                throw new ErrorCampaniaInvalida(`La Campaña ${campaniaId} no existe o no pertenece a la Empresa.`);
            }
        }

        // 5. Validar Observación de procedencia (LAB-BR-033)
        let prioridad = comando.prioridad;
        if (comando.observacionOrigenId) {
            const obs = await this.observacionesProveedor.obtenerObservacion(empresaId, comando.observacionOrigenId);
            if (!obs) {
                throw new ErrorContextoInvalido('La Observación de procedencia informada no existe en la Empresa.');
            }
            if (!prioridad) {
                prioridad = obs.urgencia as PrioridadOrdenLabor;
            }
        }

        // 6. Validar Asignaciones anticipadas (PER)
        const asignaciones: AsignacionOrden[] = [];
        for (const asigDto of comando.asignaciones ?? []) {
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
                    tipoAsignacion: asigDto.tipoAsignacion,
                    empleadoId: asigDto.empleadoId,
                    cuadrillaId: asigDto.cuadrillaId,
                }),
            );
        }

        // 7. Evidencias
        const evidencias: EvidenciaLabor[] = (comando.evidencias ?? []).map((evDto) =>
            EvidenciaLabor.crear({
                empresaId,
                archivoId: evDto.archivoId,
                tipo: evDto.tipo,
                descripcion: evDto.descripcion,
            }),
        );

        // 8. Alcance cuantificado
        let alcanceVo: AlcanceCuantificado | null = null;
        if (
            comando.superficieEstimadaHectareas !== undefined ||
            comando.cantidadEstimada !== undefined ||
            comando.unidadMedidaId
        ) {
            alcanceVo = new AlcanceCuantificado({
                superficieEstimadaHectareas: comando.superficieEstimadaHectareas ?? undefined,
                cantidad: comando.cantidadEstimada ?? undefined,
                unidadId: comando.unidadMedidaId ?? undefined,
            });
        }

        // 9. Construir la Orden de Labor
        const orden = OrdenLabor.crear({
            empresaId,
            campaniaId,
            tipoLaborId: comando.tipoLaborId,
            chacraId: comando.chacraId,
            loteId: comando.loteId,
            implantacionId: comando.implantacionId,
            cicloId: comando.cicloId,
            ubicacionOperativa: comando.ubicacionOperativa,
            inicioPrevisto,
            finPrevisto: comando.finPrevisto ? new Date(comando.finPrevisto) : null,
            alcanceCuantificado: alcanceVo,
            notas: comando.notas,
            observacionOrigenId: comando.observacionOrigenId,
            prioridad,
            motivoAjustePrioridad: comando.motivoAjustePrioridad,
            creadaPorCuentaId: contexto.actorId,
            asignaciones,
            evidencias,
        });

        // 10. Si solicita planificar inmediatamente
        if (comando.planificarInmediatamente) {
            orden.planificar();
        }

        await this.ordenRepo.guardar(orden);

        return MapeadorOrdenLabor.aDto(orden);
    }

    private verificarPermiso(contexto: ContextoSolicitud): void {
        const tieneRol =
            contexto?.roles?.includes('ADMINISTRADOR') ||
            contexto?.roles?.includes('CAPATAZ') ||
            contexto?.permisos?.includes('LAB-UC-003');

        if (!tieneRol) {
            throw new ErrorAccesoDenegado('No posee permisos suficientes para crear o planificar Órdenes de Labor (LAB-UC-003).');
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
