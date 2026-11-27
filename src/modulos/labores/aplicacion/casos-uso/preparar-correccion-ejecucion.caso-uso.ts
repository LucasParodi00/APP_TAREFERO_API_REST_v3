import { Inject, Injectable } from '@nestjs/common';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import {
    TOKEN_EJECUCION_LABOR_REPOSITORIO,
} from '../puertos/ejecucion-labor-repositorio.puerto';
import type {
    EjecucionLaborRepositorioPuerto,
} from '../puertos/ejecucion-labor-repositorio.puerto';
import {
    RESOLVEDOR_EMPRESA_PUBLICO,
} from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import type {
    ResolvedorEmpresaPublico,
} from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import { SolicitudPrepararCorreccionDto } from '../dtos/solicitud-ejecucion-labor.dto';
import { RespuestaEjecucionLaborDto } from '../dtos/respuesta-ejecucion-labor.dto';
import { MapeadorEjecucionLabor } from '../mapeadores/ejecucion-labor.mapeador';
import { MotivoCorreccion } from '../../dominio/objetos-valor/motivo-correccion.vo';
import {
    ErrorAccesoDenegado,
    ErrorCorreccionInvalida,
    ErrorEjecucionNoEncontrada,
    ErrorTenantInvalido,
} from '../../dominio/errores/errores-labores';

@Injectable()
export class PrepararCorreccionEjecucionCasoUso {
    constructor(
        @Inject(TOKEN_EJECUCION_LABOR_REPOSITORIO)
        private readonly ejecucionRepo: EjecucionLaborRepositorioPuerto,
        @Inject(RESOLVEDOR_EMPRESA_PUBLICO)
        private readonly resolvedorEmpresa: ResolvedorEmpresaPublico,
    ) {}

    async ejecutar(
        id: string,
        dto: SolicitudPrepararCorreccionDto,
        contexto: ContextoSolicitud,
    ): Promise<RespuestaEjecucionLaborDto> {
        this.verificarPermiso(contexto);
        const empresaId = await this.verificarEmpresa(contexto);

        const ejecucion = await this.ejecucionRepo.obtenerPorId(empresaId, id);
        if (!ejecucion) {
            throw new ErrorEjecucionNoEncontrada(`No se encontró la Ejecución de Labor con ID ${id}.`);
        }

        if (!dto || !dto.motivo) {
            throw new ErrorCorreccionInvalida('El motivo de corrección es obligatorio (LAB-BR-025).');
        }

        const motivoVo = new MotivoCorreccion(dto.motivo);
        ejecucion.prepararCorreccion(contexto.actorId, motivoVo);

        await this.ejecucionRepo.guardar(ejecucion);
        return MapeadorEjecucionLabor.aRespuesta(ejecucion);
    }

    private verificarPermiso(contexto: ContextoSolicitud): void {
        const tienePermiso = contexto.permisos?.includes('LAB-UC-010');
        const rolesValidos = ['ADMINISTRADOR'];
        const tieneRol = contexto.roles?.some((r) => rolesValidos.includes(r.toUpperCase()));

        if (!tienePermiso && !tieneRol) {
            throw new ErrorAccesoDenegado(
                'No posee permisos suficientes para corregir la Ejecución de Labor (requiere Administrador).',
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
