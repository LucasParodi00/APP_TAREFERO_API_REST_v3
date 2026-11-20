import { Inject, Injectable } from '@nestjs/common';
import {
    GENERADOR_IDENTIFICADORES,
    RELOJ,
    type ContextoSolicitud,
    type GeneradorIdentificadores,
    type Reloj,
} from '../../../../comun/aplicacion';
import {
    PoligonoGeoJson,
    SuperficieHectareas,
    VersionGeometrica,
    type GeoJsonPolygon,
    type CondicionGeometricaLote,
    ErrorAccesoDenegado,
    ErrorLoteNoEncontrado,
    ErrorVersionGeometricaInvalida,
    TOKEN_REPOSITORIO_LOTES,
    type RepositorioLotes,
} from '../../dominio';
import { TOKEN_SERVICIO_ESPACIAL, type ServicioEspacial } from '../puertos/servicio-espacial.puerto';

export interface ComandoDelimitarLote {
    contexto: ContextoSolicitud;
    loteId: string;
    delimitacion: unknown;
    motivo: string;
}

export interface ResultadoDelimitarLote {
    id: string;
    loteId: string;
    geometria: GeoJsonPolygon;
    superficieHectareas: number;
    vigenteDesde: Date;
    motivo: string;
    condicionGeometrica: CondicionGeometricaLote;
    versionLote: number;
}

@Injectable()
export class DelimitarLoteCasoDeUso {
    constructor(
        @Inject(TOKEN_REPOSITORIO_LOTES)
        private readonly _repositorioLotes: RepositorioLotes,
        @Inject(TOKEN_SERVICIO_ESPACIAL)
        private readonly _servicioEspacial: ServicioEspacial,
        @Inject(GENERADOR_IDENTIFICADORES)
        private readonly _generadorId: GeneradorIdentificadores,
        @Inject(RELOJ)
        private readonly _reloj: Reloj,
    ) {}

    public async ejecutar(comando: ComandoDelimitarLote): Promise<ResultadoDelimitarLote> {
        const { contexto, loteId, motivo, delimitacion } = comando;
        this._validarAutorizacion(contexto);

        if (!motivo || motivo.trim().length === 0) {
            throw new ErrorVersionGeometricaInvalida('El motivo de la delimitación es obligatorio.');
        }

        const empresaId = contexto.empresaId;
        if (!empresaId) {
            throw new ErrorAccesoDenegado('Contexto inválido: empresa no identificada.');
        }
        const lote = await this._repositorioLotes.buscarPorId(loteId, empresaId);
        if (!lote) {
            throw new ErrorLoteNoEncontrado(loteId);
        }

        const poligonoVo = PoligonoGeoJson.crear(delimitacion);
        const { superficieHectareas } = await this._servicioEspacial.validarNoSuperposicionYCalcularSuperficie(
            empresaId,
            poligonoVo,
            loteId,
        );

        const ahora = this._reloj.ahora();
        const versionId = this._generadorId.generar();

        const nuevaVersion = VersionGeometrica.crear({
            id: versionId,
            empresaId,
            loteId,
            geometria: poligonoVo,
            superficieHectareas: SuperficieHectareas.crear(superficieHectareas),
            vigenteDesde: ahora,
            motivo: motivo.trim(),
            creadoEn: ahora,
            creadoPor: contexto.actorId,
        });

        lote.delimitar(nuevaVersion, contexto.actorId, ahora);
        await this._repositorioLotes.guardar(lote);

        return {
            id: nuevaVersion.id,
            loteId: lote.id,
            geometria: nuevaVersion.geometria.valor,
            superficieHectareas: nuevaVersion.superficieHectareas.valor,
            vigenteDesde: nuevaVersion.vigenteDesde,
            motivo: nuevaVersion.motivo,
            condicionGeometrica: lote.condicionGeometrica,
            versionLote: lote.version,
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

        throw new ErrorAccesoDenegado('No posee autorización para delimitar lotes.');
    }
}
