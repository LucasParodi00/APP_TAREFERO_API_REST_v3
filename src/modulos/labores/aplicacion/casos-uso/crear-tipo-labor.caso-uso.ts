import { Inject, Injectable } from '@nestjs/common';
import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { TOKEN_TIPO_LABOR_REPOSITORIO } from '../puertos/tipo-labor-repositorio.puerto';
import type { TipoLaborRepositorioPuerto } from '../puertos/tipo-labor-repositorio.puerto';
import { TOKEN_PROVEEDOR_UNIDADES } from '../puertos/proveedor-unidades.puerto';
import type { ProveedorUnidadesPuerto } from '../puertos/proveedor-unidades.puerto';
import {
    RESOLVEDOR_EMPRESA_PUBLICO,
} from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import type {
    ResolvedorEmpresaPublico,
} from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import { SolicitudCrearTipoLaborDto } from '../dtos/solicitud-crear-tipo-labor.dto';
import { RespuestaTipoLaborDto } from '../dtos/respuesta-tipo-labor.dto';
import { MapeadorTipoLabor } from '../mapeadores/tipo-labor.mapeador';
import { CodigoTipoLabor } from '../../dominio/objetos-valor/codigo-tipo-labor.vo';
import { NombreTipoLabor } from '../../dominio/objetos-valor/nombre-tipo-labor.vo';
import { MagnitudConfiguracion } from '../../dominio/entidades/magnitud-configuracion.entidad';
import { TipoLabor } from '../../dominio/entidades/tipo-labor.entidad';
import { TipoMagnitud } from '../../dominio/enumeraciones/tipo-magnitud.enum';
import {
    ErrorAccesoDenegado,
    ErrorTenantInvalido,
    ErrorTipoLaborInvalido,
    ErrorMagnitudRequerida,
} from '../../dominio/errores/errores-labores';

@Injectable()
export class CrearTipoLaborCasoUso {
    constructor(
        @Inject(TOKEN_TIPO_LABOR_REPOSITORIO)
        private readonly repositorio: TipoLaborRepositorioPuerto,
        @Inject(TOKEN_PROVEEDOR_UNIDADES)
        private readonly proveedorUnidades: ProveedorUnidadesPuerto,
        @Inject(RESOLVEDOR_EMPRESA_PUBLICO)
        private readonly resolvedorEmpresa: ResolvedorEmpresaPublico,
    ) {}

    async ejecutar(comando: SolicitudCrearTipoLaborDto, contexto: ContextoSolicitud): Promise<RespuestaTipoLaborDto> {
        this.verificarPermiso(contexto);
        const empresaId = await this.verificarEmpresa(contexto);

        const codigoVo = new CodigoTipoLabor(comando.codigo);
        const nombreVo = new NombreTipoLabor(comando.nombre);

        const existenteCodigo = await this.repositorio.buscarPorCodigo(empresaId, codigoVo.valor);
        if (existenteCodigo) {
            throw new ErrorTipoLaborInvalido(`Ya existe un Tipo de Labor con el código "${codigoVo.valor}" en esta Empresa.`);
        }

        const existenteNombre = await this.repositorio.buscarPorNombre(empresaId, nombreVo.valor);
        if (existenteNombre) {
            throw new ErrorTipoLaborInvalido(`Ya existe un Tipo de Labor con el nombre "${nombreVo.valor}" en esta Empresa.`);
        }

        const magnitudes: MagnitudConfiguracion[] = [];
        for (const magDto of comando.magnitudes || []) {
            if (magDto.tipoMagnitud === TipoMagnitud.SUPERFICIE || magDto.tipoMagnitud === TipoMagnitud.CANTIDAD) {
                if (!magDto.unidadId) {
                    throw new ErrorMagnitudRequerida(
                        `Las magnitudes de tipo ${magDto.tipoMagnitud} requieren una unidad canónica válida.`,
                    );
                }
                const infoUnidad = await this.proveedorUnidades.obtenerPorId(magDto.unidadId);
                if (!infoUnidad || !infoUnidad.activa) {
                    throw new ErrorMagnitudRequerida(
                        `La unidad canónica "${magDto.unidadId}" no existe o no se encuentra activa.`,
                    );
                }
                if (magDto.tipoMagnitud === TipoMagnitud.SUPERFICIE && infoUnidad.magnitud !== 'SUPERFICIE') {
                    throw new ErrorMagnitudRequerida(
                        `La unidad canónica "${infoUnidad.codigo}" tiene magnitud "${infoUnidad.magnitud}" y no es compatible con SUPERFICIE.`,
                    );
                }
            }

            magnitudes.push(
                MagnitudConfiguracion.crear({
                    tipoMagnitud: magDto.tipoMagnitud,
                    unidadId: magDto.unidadId,
                    requeridaParaConfirmar: magDto.requeridaParaConfirmar,
                    permiteAtribucionIndividual: magDto.permiteAtribucionIndividual,
                }),
            );
        }

        const tipoLabor = TipoLabor.crear({
            empresaId,
            codigo: codigoVo,
            nombre: nombreVo,
            descripcion: comando.descripcion,
            contextosRequeridos: comando.contextosRequeridos || [],
            magnitudes,
        });

        await this.repositorio.guardar(tipoLabor);

        return MapeadorTipoLabor.aDto(tipoLabor);
    }

    private verificarPermiso(contexto: ContextoSolicitud): void {
        const tienePermiso = contexto?.permisos?.includes('LAB-UC-001') || contexto?.roles?.includes('ADMINISTRADOR');

        if (!tienePermiso) {
            throw new ErrorAccesoDenegado('No posee permisos suficientes para administrar Tipos de Labor (LAB-UC-001).');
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
