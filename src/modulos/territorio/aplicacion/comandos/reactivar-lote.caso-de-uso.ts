import { Inject, Injectable } from '@nestjs/common';
import { RELOJ, type ContextoSolicitud, type Reloj } from '../../../../comun/aplicacion';
import {
    EstadoChacra,
    type EstadoLote,
    ErrorAccesoDenegado,
    ErrorLoteNoEncontrado,
    ErrorVersionConflicto,
    ErrorEstadoChacraLotesIncompatible,
    TOKEN_REPOSITORIO_LOTES,
    TOKEN_REPOSITORIO_CHACRAS,
    type RepositorioLotes,
    type RepositorioChacras,
} from '../../dominio';
import { TOKEN_SERVICIO_ESPACIAL, type ServicioEspacial } from '../puertos/servicio-espacial.puerto';

export interface ComandoReactivarLote {
    contexto: ContextoSolicitud;
    loteId: string;
    versionEsperada: number;
}

export interface ResultadoReactivarLote {
    id: string;
    estado: EstadoLote;
    version: number;
}

@Injectable()
export class ReactivarLoteCasoDeUso {
    constructor(
        @Inject(TOKEN_REPOSITORIO_LOTES)
        private readonly _repositorioLotes: RepositorioLotes,
        @Inject(TOKEN_REPOSITORIO_CHACRAS)
        private readonly _repositorioChacras: RepositorioChacras,
        @Inject(TOKEN_SERVICIO_ESPACIAL)
        private readonly _servicioEspacial: ServicioEspacial,
        @Inject(RELOJ)
        private readonly _reloj: Reloj,
    ) {}

    public async ejecutar(comando: ComandoReactivarLote): Promise<ResultadoReactivarLote> {
        const { contexto, loteId, versionEsperada } = comando;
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

        // TER-BR-023: Chacra propietaria debe estar ACTIVA
        const chacra = await this._repositorioChacras.obtenerPorId(lote.chacraId, empresaId);
        if (!chacra || chacra.estado === EstadoChacra.INACTIVA) {
            throw new ErrorEstadoChacraLotesIncompatible('No se puede reactivar un lote dentro de una chacra inactiva.');
        }

        // TER-BR-014: Si está delimitado, verificar no superposición con otros lotes activos
        if (lote.versionGeometricaVigente) {
            await this._servicioEspacial.validarNoSuperposicionYCalcularSuperficie(
                empresaId,
                lote.versionGeometricaVigente.geometria,
                lote.id,
            );
        }

        const ahora = this._reloj.ahora();
        lote.reactivar(contexto.actorId, ahora);

        await this._repositorioLotes.guardar(lote);

        return {
            id: lote.id,
            estado: lote.estado,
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

        throw new ErrorAccesoDenegado('No posee autorización para reactivar lotes.');
    }
}
