import { Inject, Injectable } from '@nestjs/common';
import { RELOJ, type ContextoSolicitud, type Reloj } from '../../../../comun/aplicacion';
import {
    type EstadoLote,
    ErrorAccesoDenegado,
    ErrorLoteNoEncontrado,
    ErrorVersionConflicto,
    ErrorLoteConProcesosActivos,
    TOKEN_REPOSITORIO_LOTES,
    type RepositorioLotes,
} from '../../dominio';
import {
    TOKEN_VERIFICADOR_PROCESOS_CULTIVO,
    TOKEN_VERIFICADOR_PROCESOS_LABORES,
    type VerificadorProcesosCultivo,
    type VerificadorProcesosLabores,
} from '../puertos/verificador-procesos-lote.puerto';

export interface ComandoInactivarLote {
    contexto: ContextoSolicitud;
    loteId: string;
    versionEsperada: number;
}

export interface ResultadoInactivarLote {
    id: string;
    estado: EstadoLote;
    version: number;
}

@Injectable()
export class InactivarLoteCasoDeUso {
    constructor(
        @Inject(TOKEN_REPOSITORIO_LOTES)
        private readonly _repositorioLotes: RepositorioLotes,
        @Inject(TOKEN_VERIFICADOR_PROCESOS_CULTIVO)
        private readonly _verificadorCultivo: VerificadorProcesosCultivo,
        @Inject(TOKEN_VERIFICADOR_PROCESOS_LABORES)
        private readonly _verificadorLabores: VerificadorProcesosLabores,
        @Inject(RELOJ)
        private readonly _reloj: Reloj,
    ) {}

    public async ejecutar(comando: ComandoInactivarLote): Promise<ResultadoInactivarLote> {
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

        // TER-BR-019: Verificar procesos activos en CUL y LAB
        const [tieneImplantaciones, tieneLabores] = await Promise.all([
            this._verificadorCultivo.tieneImplantacionesActivas(loteId, empresaId),
            this._verificadorLabores.tieneOperacionesPendientes(loteId, empresaId),
        ]);

        if (tieneImplantaciones || tieneLabores) {
            throw new ErrorLoteConProcesosActivos();
        }

        const ahora = this._reloj.ahora();
        lote.inactivar(contexto.actorId, ahora);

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

        throw new ErrorAccesoDenegado('No posee autorización para inactivar lotes.');
    }
}
