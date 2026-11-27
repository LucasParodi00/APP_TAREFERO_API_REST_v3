import { Inject, Injectable, Optional } from '@nestjs/common';
import { ProveedorCampaniasPuerto, CampaniaActivaDto } from '../../aplicacion/puertos/proveedor-campanias.puerto';
import {
    TOKEN_CONSULTA_CAMPANAS,
} from '../../../contexto-productivo/aplicacion/puertos/consulta-campanas.puerto';
import type {
    ConsultaCampanas,
} from '../../../contexto-productivo/aplicacion/puertos/consulta-campanas.puerto';

@Injectable()
export class ProveedorCampaniasAdaptador implements ProveedorCampaniasPuerto {
    constructor(
        @Optional()
        @Inject(TOKEN_CONSULTA_CAMPANAS)
        private readonly consultaCampanas?: ConsultaCampanas,
    ) {}

    async obtenerCampaniasActivas(empresaId: string): Promise<CampaniaActivaDto[]> {
        if (!this.consultaCampanas) {
            return [];
        }

        const campanas = await this.consultaCampanas.listar({
            empresaId,
            estado: 'ACTIVA',
        });

        return campanas.map((c) => ({
            id: c.id,
            nombre: c.nombre,
            fechaInicio: new Date(c.fechaInicio),
            fechaFin: c.fechaFinTentativa ? new Date(c.fechaFinTentativa) : null,
            lotesIds: (c.alcances || []).map((a) => a.loteId),
            implantacionesIds: (c.alcances || []).map((a) => a.implantacionId).filter((id): id is string => Boolean(id)),
        }));
    }

    async obtenerCampaniaPorId(empresaId: string, campaniaId: string): Promise<CampaniaActivaDto | null> {
        if (!this.consultaCampanas) {
            return null;
        }

        const campana = await this.consultaCampanas.obtenerPorId(campaniaId, empresaId);
        if (!campana || campana.estado !== 'ACTIVA') {
            return null;
        }

        return {
            id: campana.id,
            nombre: campana.nombre,
            fechaInicio: new Date(campana.fechaInicio),
            fechaFin: campana.fechaFinTentativa ? new Date(campana.fechaFinTentativa) : null,
            lotesIds: (campana.alcances || []).map((a) => a.loteId),
            implantacionesIds: (campana.alcances || []).map((a) => a.implantacionId).filter((id): id is string => Boolean(id)),
        };
    }
}
