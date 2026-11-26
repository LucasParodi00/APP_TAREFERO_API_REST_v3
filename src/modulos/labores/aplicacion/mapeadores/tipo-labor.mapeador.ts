import { TipoLabor } from '../../dominio/entidades/tipo-labor.entidad';
import { RespuestaTipoLaborDto } from '../dtos/respuesta-tipo-labor.dto';

export class MapeadorTipoLabor {
    static aDto(tipo: TipoLabor): RespuestaTipoLaborDto {
        return {
            id: tipo.id,
            empresaId: tipo.empresaId,
            codigo: tipo.codigo.valor,
            nombre: tipo.nombre.valor,
            descripcion: tipo.descripcion,
            contextosRequeridos: tipo.contextosRequeridos,
            magnitudes: tipo.magnitudes.map((m) => ({
                id: m.id,
                magnitud: m.tipoMagnitud,
                unidadId: m.unidadId,
                requeridaParaConfirmar: m.requeridaParaConfirmar,
                permiteAtribucionIndividual: m.permiteAtribucionIndividual,
            })),
            estado: tipo.estado,
            version: tipo.version,
            creadoEn: tipo.creadoEn.toISOString(),
            actualizadoEn: tipo.actualizadoEn.toISOString(),
        };
    }
}
