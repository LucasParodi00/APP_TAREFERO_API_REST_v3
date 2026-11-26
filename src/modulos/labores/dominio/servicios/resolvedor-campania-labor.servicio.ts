import { Injectable } from '@nestjs/common';
import { ErrorCampaniaNoResuelta, ErrorCampaniaAmbigua, ErrorCampaniaInvalida } from '../errores/errores-labores';

export interface CampanaCandidata {
    id: string;
    nombre: string;
    estado: string;
}

export interface ParametrosResolucionCampania {
    campaniasCompatibles: CampanaCandidata[];
    campaniaIdExcepcional?: string | null;
}

@Injectable()
export class ResolvedorCampaniaLabor {
    resolver(parametros: ParametrosResolucionCampania): string {
        return ResolvedorCampaniaLabor.resolver(parametros);
    }

    static resolver(parametros: ParametrosResolucionCampania): string {
        const activas = (parametros.campaniasCompatibles || []).filter((c) => c.estado === 'ACTIVA');

        if (parametros.campaniaIdExcepcional) {
            const encontrada = activas.find((c) => c.id === parametros.campaniaIdExcepcional);
            if (!encontrada) {
                throw new ErrorCampaniaInvalida(
                    `La Campaña seleccionada excepcionalmente "${parametros.campaniaIdExcepcional}" no es compatible o no se encuentra ACTIVA.`,
                );
            }
            return encontrada.id;
        }

        if (activas.length === 0) {
            throw new ErrorCampaniaNoResuelta(
                'No se encontró ninguna Campaña ACTIVA compatible con el contexto territorial y productivo informado (LAB-BR-028).',
            );
        }

        if (activas.length > 1) {
            throw new ErrorCampaniaAmbigua(
                'Existen múltiples Campañas ACTIVAS compatibles; precise el ciclo o implantación, o desambigüe explícitamente (LAB-BR-028).',
            );
        }

        return activas[0].id;
    }
}
