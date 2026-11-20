import { Inject, Injectable } from '@nestjs/common';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { CriteriosPaginacion, ResultadoPaginado } from '../../../../comun/aplicacion';
import { EstadoLote, CondicionGeometricaLote } from '../../dominio/enumeraciones';
import { ErrorConsultaInvalida, ErrorAccesoDenegado } from '../../dominio/errores';
import { resolverAlcanceTerritorio } from '../alcance';
import type { LoteResumenLectura } from '../modelos-lectura';
import { TOKEN_CONSULTA_LOTES, type ConsultaLotes } from './consulta-lotes.puerto';

export interface ConsultaListarLotes {
    contexto: ContextoSolicitud;
    chacraId?: string;
    estado?: string;
    condicionGeometrica?: string;
    limite?: number;
    desplazamiento?: number;
}

@Injectable()
export class ListarLotesCasoDeUso {
    constructor(
        @Inject(TOKEN_CONSULTA_LOTES)
        private readonly _consultaLotes: ConsultaLotes,
    ) {}

    public async ejecutar(consulta: ConsultaListarLotes): Promise<ResultadoPaginado<LoteResumenLectura>> {
        const { contexto, chacraId } = consulta;
        const alcance = resolverAlcanceTerritorio(contexto);
        const empresaId = contexto.empresaId;
        if (!empresaId) {
            throw new ErrorAccesoDenegado('Contexto inválido: empresa no identificada.');
        }

        const paginacion = CriteriosPaginacion.crear({
            limite: consulta.limite,
            desplazamiento: consulta.desplazamiento,
        });

        let chacraIdsPermitidas: string[] | undefined = undefined;

        if (alcance.tipo === 'SELECCION') {
            if (alcance.chacraIds.length === 0) {
                return ResultadoPaginado.crear([], 0, paginacion);
            }

            if (chacraId) {
                if (!alcance.chacraIds.includes(chacraId)) {
                    return ResultadoPaginado.crear([], 0, paginacion);
                }
                chacraIdsPermitidas = [chacraId];
            } else {
                chacraIdsPermitidas = alcance.chacraIds;
            }
        }

        let estadoFiltro: EstadoLote | undefined = undefined;
        if (consulta.estado) {
            const mayus = consulta.estado.trim().toUpperCase();
            const estadosPermitidos: string[] = [EstadoLote.ACTIVO, EstadoLote.INACTIVO];
            if (!estadosPermitidos.includes(mayus)) {
                throw new ErrorConsultaInvalida(`El estado "${consulta.estado}" no es válido. Debe ser ACTIVO o INACTIVO.`);
            }
            estadoFiltro = mayus as EstadoLote;
        }

        let condicionFiltro: CondicionGeometricaLote | undefined = undefined;
        if (consulta.condicionGeometrica) {
            const mayus = consulta.condicionGeometrica.trim().toUpperCase();
            const condicionesPermitidas: string[] = [CondicionGeometricaLote.DELIMITADO, CondicionGeometricaLote.SIN_DELIMITAR];
            if (!condicionesPermitidas.includes(mayus)) {
                throw new ErrorConsultaInvalida(
                    `La condición geométrica "${consulta.condicionGeometrica}" no es válida. Debe ser DELIMITADO o SIN_DELIMITAR.`,
                );
            }
            condicionFiltro = mayus as CondicionGeometricaLote;
        }

        return this._consultaLotes.listar(
            {
                empresaId,
                chacraId: chacraId,
                chacraIdsPermitidas,
                estado: estadoFiltro,
                condicionGeometrica: condicionFiltro,
            },
            paginacion,
        );
    }
}
