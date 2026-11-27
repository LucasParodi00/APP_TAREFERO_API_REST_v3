import { Injectable, Optional } from '@nestjs/common';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import type { ProveedorLaboresPuerto } from '../../aplicacion/puertos';
import type { OrdenLaborGeneradaLectura } from '../../aplicacion/modelos-lectura';
import { UrgenciaObservacion } from '../../dominio/enumeraciones';
import { CrearOrdenLaborCasoUso } from '../../../labores/aplicacion/casos-uso/crear-orden-labor.caso-uso';
import { PrioridadOrdenLabor } from '../../../labores/dominio/enumeraciones/prioridad-orden-labor.enum';

@Injectable()
export class AdaptadorLabores implements ProveedorLaboresPuerto {
    constructor(
        @Optional()
        private readonly crearOrdenLaborCasoUso?: CrearOrdenLaborCasoUso,
    ) {}

    async generarOrdenLabor(datos: {
        empresaId: string;
        observacionId: string;
        tipoLaborId: string;
        urgencia: UrgenciaObservacion;
        nota: string;
        chacraId?: string | null;
        loteId?: string | null;
        implantacionId?: string | null;
        fechaTentativaInicio?: string;
        campaniaIdSeleccionada?: string;
        solicitanteCuentaId: string;
    }): Promise<OrdenLaborGeneradaLectura> {
        let prioridad: PrioridadOrdenLabor = PrioridadOrdenLabor.MEDIA;
        switch (datos.urgencia) {
            case UrgenciaObservacion.BAJA:
                prioridad = PrioridadOrdenLabor.BAJA;
                break;
            case UrgenciaObservacion.MEDIA:
                prioridad = PrioridadOrdenLabor.MEDIA;
                break;
            case UrgenciaObservacion.ALTA:
                prioridad = PrioridadOrdenLabor.ALTA;
                break;
            case UrgenciaObservacion.CRITICA:
                prioridad = PrioridadOrdenLabor.URGENTE;
                break;
        }

        const fechaInicio = datos.fechaTentativaInicio || new Date().toISOString().split('T')[0];

        if (this.crearOrdenLaborCasoUso) {
            const contextoLabor: ContextoSolicitud = {
                solicitudId: `sol-${Date.now()}`,
                actorId: datos.solicitanteCuentaId,
                cuentaEmpresaId: datos.solicitanteCuentaId,
                empresaId: datos.empresaId,
                roles: ['ADMINISTRADOR', 'CAPATAZ'],
                permisos: ['LAB-ORD-CREAR'],
            };

            const res = (await this.crearOrdenLaborCasoUso.ejecutar(
                {
                    tipoLaborId: datos.tipoLaborId,
                    campaniaId: datos.campaniaIdSeleccionada || null,
                    chacraId: datos.chacraId || null,
                    loteId: datos.loteId || null,
                    implantacionId: datos.implantacionId || null,
                    inicioPrevisto: fechaInicio,
                    notas: datos.nota,
                    observacionOrigenId: datos.observacionId,
                    prioridad,
                },
                contextoLabor,
            )) as { id: string; numeroOrden?: string; prioridad?: PrioridadOrdenLabor; campaniaId?: string; estado?: string };

            return {
                ordenId: res.id,
                numeroOrden: res.numeroOrden ?? res.id,
                observacionId: datos.observacionId,
                prioridad: String(res.prioridad ?? prioridad),
                campaniaId: res.campaniaId ?? (datos.campaniaIdSeleccionada || ''),
                estado: String(res.estado ?? 'PLANIFICADA'),
            };
        }

        // Simulación desacoplada conforme a D-03
        return {
            ordenId: '018f3b20-1111-7000-8000-000000000777',
            numeroOrden: 'ORD-OBS-001',
            observacionId: datos.observacionId,
            prioridad: prioridad.toString(),
            campaniaId: datos.campaniaIdSeleccionada || '018f3b20-1111-7000-8000-000000000888',
            estado: 'PENDIENTE',
        };
    }
}
