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
import { SolicitudDeclararConsumosDto } from '../dtos/solicitud-ejecucion-labor.dto';
import { RespuestaEjecucionLaborDto } from '../dtos/respuesta-ejecucion-labor.dto';
import { MapeadorEjecucionLabor } from '../mapeadores/ejecucion-labor.mapeador';
import { ConsumoLabor } from '../../dominio/entidades/consumo-labor.entidad';
import { EvidenciaLabor } from '../../dominio/entidades/evidencia-labor.entidad';
import {
    ErrorAccesoDenegado,
    ErrorAlcanceTerritorialDenegado,
    ErrorEjecucionNoEncontrada,
    ErrorTenantInvalido,
    ErrorTransicionEjecucionInvalida,
} from '../../dominio/errores/errores-labores';
import { EstadoEjecucionLabor } from '../../dominio/enumeraciones';

@Injectable()
export class DeclararConsumosYEvidenciasCasoUso {
    constructor(
        @Inject(TOKEN_EJECUCION_LABOR_REPOSITORIO)
        private readonly ejecucionRepo: EjecucionLaborRepositorioPuerto,
        @Inject(TOKEN_PROVEEDOR_TERRITORIO)
        private readonly territorioProveedor: ProveedorTerritorioPuerto,
        @Inject(RESOLVEDOR_EMPRESA_PUBLICO)
        private readonly resolvedorEmpresa: ResolvedorEmpresaPublico,
    ) {}

    async ejecutar(
        id: string,
        dto: SolicitudDeclararConsumosDto,
        contexto: ContextoSolicitud,
    ): Promise<RespuestaEjecucionLaborDto> {
        this.verificarPermiso(contexto);
        const empresaId = await this.verificarEmpresa(contexto);

        const ejecucion = await this.ejecucionRepo.obtenerPorId(empresaId, id);
        if (!ejecucion) {
            throw new ErrorEjecucionNoEncontrada(`No se encontró la Ejecución de Labor con ID ${id}.`);
        }

        if (ejecucion.estado === EstadoEjecucionLabor.CANCELADA) {
            throw new ErrorTransicionEjecucionInvalida('No se pueden declarar consumos en una ejecución cancelada.');
        }

        await this.validarAlcanceTerritorial(contexto, empresaId, ejecucion.versionActual.chacraId);

        if (dto.consumos && dto.consumos.length > 0) {
            const consumosEntidades = dto.consumos.map((item) =>
                ConsumoLabor.crear({
                    empresaId,
                    versionEjecucionId: ejecucion.versionActual.id,
                    articuloId: item.articuloId,
                    almacenId: item.almacenId,
                    partidaId: item.partidaId ?? null,
                    cantidad: item.cantidad,
                    unidadId: item.unidadId,
                }),
            );
            ejecucion.agregarConsumos(consumosEntidades);
        }

        if (dto.evidencias && dto.evidencias.length > 0) {
            const evidenciasEntidades = dto.evidencias.map((ev) =>
                EvidenciaLabor.crear({
                    empresaId,
                    ejecucionLaborId: ejecucion.id,
                    archivoId: ev.archivoId,
                    tipo: ev.tipo,
                    descripcion: ev.descripcion ?? null,
                }),
            );
            ejecucion.agregarEvidencias(evidenciasEntidades);
        }

        await this.ejecucionRepo.guardar(ejecucion);

        return MapeadorEjecucionLabor.aRespuesta(ejecucion);
    }

    private verificarPermiso(contexto: ContextoSolicitud): void {
        const tienePermiso = contexto.permisos?.includes('LAB-UC-007');
        const rolesValidos = ['ADMINISTRADOR', 'RESPONSABLE_PRODUCCION', 'CAPATAZ', 'ENCARGADO'];
        const tieneRol = contexto.roles?.some((r) => rolesValidos.includes(r.toUpperCase()));

        if (!tienePermiso && !tieneRol) {
            throw new ErrorAccesoDenegado('No posee permisos suficientes para declarar consumos en la Ejecución.');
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
