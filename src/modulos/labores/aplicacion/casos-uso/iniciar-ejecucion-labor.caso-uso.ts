import { Inject, Injectable } from '@nestjs/common';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import {
    TOKEN_EJECUCION_LABOR_REPOSITORIO,
} from '../puertos/ejecucion-labor-repositorio.puerto';
import type {
    EjecucionLaborRepositorioPuerto,
} from '../puertos/ejecucion-labor-repositorio.puerto';
import { TOKEN_ORDEN_LABOR_REPOSITORIO } from '../puertos/orden-labor-repositorio.puerto';
import type { OrdenLaborRepositorioPuerto } from '../puertos/orden-labor-repositorio.puerto';
import { TOKEN_TIPO_LABOR_REPOSITORIO } from '../puertos/tipo-labor-repositorio.puerto';
import type { TipoLaborRepositorioPuerto } from '../puertos/tipo-labor-repositorio.puerto';
import { TOKEN_PROVEEDOR_CAMPANIAS } from '../puertos/proveedor-campanias.puerto';
import type { ProveedorCampaniasPuerto } from '../puertos/proveedor-campanias.puerto';
import { TOKEN_PROVEEDOR_TERRITORIO } from '../puertos/proveedor-territorio.puerto';
import type { ProveedorTerritorioPuerto } from '../puertos/proveedor-territorio.puerto';
import {
    RESOLVEDOR_EMPRESA_PUBLICO,
} from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import type {
    ResolvedorEmpresaPublico,
} from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import { ResolvedorCampaniaLabor } from '../../dominio/servicios/resolvedor-campania-labor.servicio';
import { SolicitudCrearEjecucionLaborDto } from '../dtos/solicitud-ejecucion-labor.dto';
import { RespuestaEjecucionLaborDto } from '../dtos/respuesta-ejecucion-labor.dto';
import { MapeadorEjecucionLabor } from '../mapeadores/ejecucion-labor.mapeador';
import { EjecucionLabor } from '../../dominio/entidades/ejecucion-labor.entidad';
import { OrdenLabor } from '../../dominio/entidades/orden-labor.entidad';
import { EvidenciaLabor } from '../../dominio/entidades/evidencia-labor.entidad';
import { EstadoOrdenLabor, EstadoTipoLabor } from '../../dominio/enumeraciones';
import {
    ErrorAccesoDenegado,
    ErrorAlcanceTerritorialDenegado,
    ErrorCampaniaInvalida,
    ErrorContextoInvalido,
    ErrorLoteInactivo,
    ErrorOrdenNoEncontrada,
    ErrorTenantInvalido,
    ErrorTipoLaborInvalido,
    ErrorTipoLaborNoEncontrado,
    ErrorTransicionEjecucionInvalida,
} from '../../dominio/errores/errores-labores';

@Injectable()
export class IniciarEjecucionLaborCasoUso {
    constructor(
        @Inject(TOKEN_EJECUCION_LABOR_REPOSITORIO)
        private readonly ejecucionRepo: EjecucionLaborRepositorioPuerto,
        @Inject(TOKEN_ORDEN_LABOR_REPOSITORIO)
        private readonly ordenRepo: OrdenLaborRepositorioPuerto,
        @Inject(TOKEN_TIPO_LABOR_REPOSITORIO)
        private readonly tipoLaborRepo: TipoLaborRepositorioPuerto,
        @Inject(TOKEN_PROVEEDOR_CAMPANIAS)
        private readonly campaniasProveedor: ProveedorCampaniasPuerto,
        @Inject(TOKEN_PROVEEDOR_TERRITORIO)
        private readonly territorioProveedor: ProveedorTerritorioPuerto,
        @Inject(RESOLVEDOR_EMPRESA_PUBLICO)
        private readonly resolvedorEmpresa: ResolvedorEmpresaPublico,
        private readonly resolvedorCampania: ResolvedorCampaniaLabor,
    ) {}

    async ejecutar(comando: SolicitudCrearEjecucionLaborDto, contexto: ContextoSolicitud): Promise<RespuestaEjecucionLaborDto> {
        this.verificarPermiso(contexto);
        const empresaId = await this.verificarEmpresa(contexto);

        let campaniaId: string;
        let tipoLaborId: string;
        let chacraId: string | null = null;
        let loteId: string | null = null;
        let implantacionId: string | null = null;
        let cicloId: string | null = null;
        let ubicacionOperativa: string | null = null;
        let ordenVinculada: OrdenLabor | null = null;

        const inicioReal = new Date(comando.inicioReal);

        if (comando.ordenLaborId) {
            ordenVinculada = await this.ordenRepo.obtenerPorId(empresaId, comando.ordenLaborId);
            if (!ordenVinculada) {
                throw new ErrorOrdenNoEncontrada(`No se encontró la Orden de Labor con ID ${comando.ordenLaborId}.`);
            }

            if (ordenVinculada.estado !== EstadoOrdenLabor.PLANIFICADA) {
                throw new ErrorTransicionEjecucionInvalida(
                    `Solo se puede iniciar una ejecución a partir de una Orden en estado PLANIFICADA. Estado actual: ${ordenVinculada.estado}.`,
                );
            }

            campaniaId = ordenVinculada.campaniaId;
            tipoLaborId = ordenVinculada.tipoLaborId;
            chacraId = ordenVinculada.chacraId;
            loteId = ordenVinculada.loteId;
            implantacionId = ordenVinculada.implantacionId;
            cicloId = ordenVinculada.cicloId;
            ubicacionOperativa = ordenVinculada.ubicacionOperativa;

            // Transicionar la orden a EN_EJECUCION (D-02, LAB-UC-005 paso 5)
            ordenVinculada.iniciarEjecucion();
        } else {
            // Ejecución directa
            if (!comando.tipoLaborId) {
                throw new ErrorContextoInvalido('Para una ejecución directa, debe especificarse el tipoLaborId.');
            }
            tipoLaborId = comando.tipoLaborId;

            const tipoLabor = await this.tipoLaborRepo.obtenerPorId(empresaId, tipoLaborId);
            if (!tipoLabor) {
                throw new ErrorTipoLaborNoEncontrado(`El Tipo de Labor ${tipoLaborId} no existe.`);
            }
            if (tipoLabor.estado !== EstadoTipoLabor.ACTIVO) {
                throw new ErrorTipoLaborInvalido('El Tipo de Labor debe encontrarse ACTIVO para operar.');
            }

            chacraId = comando.chacraId ?? null;
            loteId = comando.loteId ?? null;
            implantacionId = comando.implantacionId ?? null;
            cicloId = comando.cicloId ?? null;
            ubicacionOperativa = comando.ubicacionOperativa ?? null;

            if (comando.campaniaId) {
                campaniaId = comando.campaniaId.trim().toLowerCase();
                const campania = await this.campaniasProveedor.obtenerCampaniaPorId(empresaId, campaniaId);
                if (!campania) {
                    throw new ErrorCampaniaInvalida(`La Campaña ${campaniaId} no existe o no pertenece a la Empresa.`);
                }
            } else {
                const campaniasActivas = await this.campaniasProveedor.obtenerCampaniasActivas(empresaId, inicioReal);
                campaniaId = this.resolvedorCampania.resolver({
                    campaniasCompatibles: campaniasActivas.map((c) => ({
                        id: c.id,
                        nombre: c.nombre,
                        estado: 'ACTIVA',
                    })),
                    campaniaIdExcepcional: null,
                });
            }
        }

        // Validar alcance territorial del Capataz (LAB-BR-030)
        const esCapataz = contexto.roles?.includes('CAPATAZ') && !contexto.roles?.includes('ADMINISTRADOR');
        if (esCapataz && chacraId) {
            const tieneAcceso = await this.territorioProveedor.validarChacraAsignada(
                empresaId,
                chacraId,
                contexto.actorId,
                'CAPATAZ',
            );
            if (!tieneAcceso) {
                throw new ErrorAlcanceTerritorialDenegado(`El Capataz no tiene asignada la Chacra ${chacraId}.`);
            }
        }

        // Validar Lote ACTIVO (LAB-BR-031)
        if (loteId) {
            const loteActivo = await this.territorioProveedor.validarLoteActivo(empresaId, loteId);
            if (!loteActivo) {
                throw new ErrorLoteInactivo(`El Lote ${loteId} no se encuentra ACTIVO.`);
            }
        }

        const evidencias: EvidenciaLabor[] = (comando.evidencias ?? []).map((evDto) =>
            EvidenciaLabor.crear({
                empresaId,
                archivoId: evDto.archivoId,
                tipo: evDto.tipo,
                descripcion: evDto.descripcion,
            }),
        );

        const ejecucion = EjecucionLabor.crear({
            empresaId,
            campaniaId,
            tipoLaborId,
            ordenLaborId: comando.ordenLaborId ?? null,
            chacraId,
            loteId,
            implantacionId,
            cicloId,
            ubicacionOperativa,
            inicioReal,
            superficieReal: comando.superficieReal,
            unidadSuperficieId: comando.unidadSuperficieId,
            cantidadReal: comando.cantidadReal,
            unidadCantidadId: comando.unidadCantidadId,
            notas: comando.notas,
            cosechaId: comando.cosechaId,
            creadaPorCuentaId: contexto.actorId,
            evidencias,
        });

        if (ordenVinculada) {
            await this.ordenRepo.guardar(ordenVinculada);
        }
        await this.ejecucionRepo.guardar(ejecucion);

        return MapeadorEjecucionLabor.aDto(ejecucion);
    }

    private verificarPermiso(contexto: ContextoSolicitud): void {
        const tienePermiso =
            contexto?.roles?.includes('ADMINISTRADOR') ||
            contexto?.roles?.includes('CAPATAZ') ||
            contexto?.permisos?.includes('LAB-UC-005');

        if (!tienePermiso) {
            throw new ErrorAccesoDenegado('No posee permisos suficientes para iniciar ejecuciones de Labor (LAB-UC-005).');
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
