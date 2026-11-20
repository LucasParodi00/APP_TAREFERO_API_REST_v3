import { Inject, Injectable } from '@nestjs/common';
import {
    GENERADOR_IDENTIFICADORES,
    RELOJ,
    type ContextoSolicitud,
    type GeneradorIdentificadores,
    type Reloj,
} from '../../../../comun/aplicacion';
import {
    Lote,
    VersionGeometrica,
    CodigoLote,
    NombreLote,
    PoligonoGeoJson,
    SuperficieHectareas,
    validarTipoSuelo,
    validarSistemaRiego,
    EstadoLote,
    EstadoChacra,
    type CondicionGeometricaLote,
    ErrorAccesoDenegado,
    ErrorChacraLoteInvalida,
    ErrorEstadoChacraLotesIncompatible,
    ErrorCodigoLoteDuplicado,
    TOKEN_REPOSITORIO_LOTES,
    TOKEN_REPOSITORIO_CHACRAS,
    type RepositorioLotes,
    type RepositorioChacras,
} from '../../dominio';
import { TOKEN_SERVICIO_ESPACIAL, type ServicioEspacial } from '../puertos/servicio-espacial.puerto';

export interface ComandoRegistrarLote {
    contexto: ContextoSolicitud;
    chacraId: string;
    codigo: string;
    nombre: string;
    delimitacion?: unknown;
    motivoDelimitacion?: string;
    tipoSuelo?: string | null;
    sistemaRiego?: string | null;
    notas?: string | null;
}

export interface ResultadoRegistrarLote {
    id: string;
    empresaId: string;
    chacraId: string;
    codigo: string;
    nombre: string;
    estado: EstadoLote;
    condicionGeometrica: CondicionGeometricaLote;
    superficieOficialHectareas: number | null;
    version: number;
}

@Injectable()
export class RegistrarLoteCasoDeUso {
    constructor(
        @Inject(TOKEN_REPOSITORIO_LOTES)
        private readonly _repositorioLotes: RepositorioLotes,
        @Inject(TOKEN_REPOSITORIO_CHACRAS)
        private readonly _repositorioChacras: RepositorioChacras,
        @Inject(TOKEN_SERVICIO_ESPACIAL)
        private readonly _servicioEspacial: ServicioEspacial,
        @Inject(GENERADOR_IDENTIFICADORES)
        private readonly _generadorId: GeneradorIdentificadores,
        @Inject(RELOJ)
        private readonly _reloj: Reloj,
    ) {}

    public async ejecutar(comando: ComandoRegistrarLote): Promise<ResultadoRegistrarLote> {
        const { contexto, chacraId } = comando;
        this._validarAutorizacion(contexto);

        const empresaId = contexto.empresaId;
        if (!empresaId) {
            throw new ErrorAccesoDenegado('Contexto inválido: empresa no identificada.');
        }
        const ahora = this._reloj.ahora();

        const chacra = await this._repositorioChacras.obtenerPorId(chacraId, empresaId);
        if (!chacra) {
            throw new ErrorChacraLoteInvalida('La chacra indicada no pertenece a la empresa autorizada.');
        }

        if (chacra.estado === EstadoChacra.INACTIVA) {
            throw new ErrorEstadoChacraLotesIncompatible('No se puede registrar un lote en una chacra inactiva.');
        }

        const codigoVo = CodigoLote.crear(comando.codigo);
        const yaExisteCodigo = await this._repositorioLotes.existePorCodigoEnChacra(chacraId, codigoVo.claveNormalizada);
        if (yaExisteCodigo) {
            throw new ErrorCodigoLoteDuplicado(codigoVo.valor);
        }

        const nombreVo = NombreLote.crear(comando.nombre);
        const tipoSueloVo = validarTipoSuelo(comando.tipoSuelo);
        const sistemaRiegoVo = validarSistemaRiego(comando.sistemaRiego);
        const loteId = this._generadorId.generar();

        let versionInicial: VersionGeometrica | null = null;
        if (comando.delimitacion) {
            const poligonoVo = PoligonoGeoJson.crear(comando.delimitacion);
            const { superficieHectareas } = await this._servicioEspacial.validarNoSuperposicionYCalcularSuperficie(
                empresaId,
                poligonoVo,
            );

            versionInicial = VersionGeometrica.crear({
                id: this._generadorId.generar(),
                empresaId,
                loteId,
                geometria: poligonoVo,
                superficieHectareas: SuperficieHectareas.crear(superficieHectareas),
                vigenteDesde: ahora,
                motivo: comando.motivoDelimitacion?.trim() || 'Delimitación inicial',
                creadoEn: ahora,
                creadoPor: contexto.actorId,
            });
        }

        const lote = Lote.crear({
            id: loteId,
            empresaId,
            chacraId,
            codigo: codigoVo,
            nombre: nombreVo,
            tipoSuelo: tipoSueloVo,
            sistemaRiego: sistemaRiegoVo,
            notas: comando.notas,
            delimitacionInicial: versionInicial,
            creadoPor: contexto.actorId,
            creadoEn: ahora,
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

        throw new ErrorAccesoDenegado('No posee autorización para registrar lotes.');
    }
}
