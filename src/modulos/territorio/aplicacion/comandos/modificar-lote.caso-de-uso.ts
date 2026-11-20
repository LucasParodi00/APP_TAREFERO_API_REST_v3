import { Inject, Injectable } from '@nestjs/common';
import { RELOJ, type ContextoSolicitud, type Reloj } from '../../../../comun/aplicacion';
import {
    NombreLote,
    validarTipoSuelo,
    validarSistemaRiego,
    type EstadoLote,
    type CondicionGeometricaLote,
    type TipoSuelo,
    type SistemaRiegoPrincipal,
    ErrorAccesoDenegado,
    ErrorLoteNoEncontrado,
    ErrorVersionConflicto,
    TOKEN_REPOSITORIO_LOTES,
    type RepositorioLotes,
} from '../../dominio';

export interface ComandoModificarLote {
    contexto: ContextoSolicitud;
    loteId: string;
    versionEsperada: number;
    nombre: string;
    tipoSuelo?: string | null;
    sistemaRiego?: string | null;
    notas?: string | null;
}

export interface ResultadoModificarLote {
    id: string;
    empresaId: string;
    chacraId: string;
    codigo: string;
    nombre: string;
    estado: EstadoLote;
    condicionGeometrica: CondicionGeometricaLote;
    superficieOficialHectareas: number | null;
    tipoSuelo: TipoSuelo | null;
    sistemaRiego: SistemaRiegoPrincipal | null;
    notas: string | null;
    version: number;
}

@Injectable()
export class ModificarLoteCasoDeUso {
    constructor(
        @Inject(TOKEN_REPOSITORIO_LOTES)
        private readonly _repositorioLotes: RepositorioLotes,
        @Inject(RELOJ)
        private readonly _reloj: Reloj,
    ) {}

    public async ejecutar(comando: ComandoModificarLote): Promise<ResultadoModificarLote> {
        const { contexto, loteId, versionEsperada, nombre, tipoSuelo, sistemaRiego, notas } = comando;
        this._validarAutorizacion(contexto);

        const empresaId = contexto.empresaId;
        if (!empresaId) {
            throw new ErrorAccesoDenegado('Contexto inválido: empresa no identificada.');
        }
        const lote = await this._repositorioLotes.buscarPorId(loteId, empresaId);
        if (!lote) {
            throw new ErrorLoteNoEncontrado(loteId);
        }

        if (lote.version !== versionEsperada) {
            throw new ErrorVersionConflicto(
                `La versión del lote (${lote.version}) no coincide con la versión esperada (${versionEsperada}).`,
            );
        }

        const nombreVo = NombreLote.crear(nombre);
        const tipoSueloVo = validarTipoSuelo(tipoSuelo);
        const sistemaRiegoVo = validarSistemaRiego(sistemaRiego);
        const ahora = this._reloj.ahora();

        lote.modificarDatosDescriptivos({
            nombre: nombreVo,
            tipoSuelo: tipoSueloVo,
            sistemaRiego: sistemaRiegoVo,
            notas,
            actualizadoPor: contexto.actorId,
            actualizadoEn: ahora,
        });

        await this._repositorioLotes.guardar(lote);

        return {
            id: lote.id,
            empresaId: lote.empresaId,
            chacraId: lote.chacraId,
            codigo: lote.codigo.valor,
            nombre: lote.nombre.valor,
            estado: lote.estado,
            condicionGeometrica: lote.condicionGeometrica,
            superficieOficialHectareas: lote.superficieOficialHectareas,
            tipoSuelo: lote.tipoSuelo,
            sistemaRiego: lote.sistemaRiego,
            notas: lote.notas,
            version: lote.version,
        };
    }

    private _validarAutorizacion(contexto: ContextoSolicitud): void {
        if (!contexto || !contexto.roles || contexto.roles.length === 0) {
            throw new ErrorAccesoDenegado('Contexto de solicitud inválido.');
        }

        if (contexto.roles.includes('ADMINISTRADOR')) {
            return;
        }

        if (contexto.roles.includes('SUPERADMINISTRADOR')) {
            if (
                contexto.soporte &&
                contexto.soporte.motivo &&
                contexto.soporte.motivo.trim().length > 0 &&
                (!contexto.soporte.venceEn || new Date(contexto.soporte.venceEn).getTime() > Date.now())
            ) {
                return;
            }
            throw new ErrorAccesoDenegado('Se requiere contexto de soporte vigente para operar como superadministrador.');
        }

        throw new ErrorAccesoDenegado('No posee autorización para modificar lotes.');
    }
}
