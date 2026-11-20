import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { EstadoFenologico } from '../../dominio/agregados/estado-fenologico';
import { OrdenEstadoFenologico } from '../../dominio/objetos-valor';
import {
    ErrorAccesoDenegado,
    ErrorEstadoFenologicoInvalido,
    ErrorEstadoFenologicoNoEncontrado,
    ErrorOrdenFenologicoInvalido,
} from '../../dominio/errores';
import { RepositorioEstadosFenologicos } from '../../dominio/repositorios/repositorio-estados-fenologicos';
import { EstadoFenologicoLectura } from '../modelos-lectura/estado-fenologico.lectura';

export interface ItemReordenarEstado {
    id: string;
    nuevoOrden: number;
}

export interface ParametrosReordenarEstadosFenologicos {
    contexto: ContextoSolicitud;
    empresaId: string;
    cultivoId: string;
    items: ItemReordenarEstado[];
}

export class ReordenarEstadosFenologicosCasoDeUso {
    constructor(private readonly repoEstados: RepositorioEstadosFenologicos) {}

    public async ejecutar(params: ParametrosReordenarEstadosFenologicos): Promise<EstadoFenologicoLectura[]> {
        const { contexto, empresaId, cultivoId, items } = params;

        const esSuperAdmin = contexto?.roles?.includes('SUPER_ADMINISTRADOR');
        if (!contexto?.permisos?.includes('CUL-UC-013') && !esSuperAdmin) {
            throw new ErrorAccesoDenegado('El actor no posee permiso CUL-UC-013.');
        }

        if (!esSuperAdmin && contexto?.empresaId !== empresaId) {
            throw new ErrorAccesoDenegado('No se permite reordenar estados fenológicos de otra empresa.');
        }

        if (!items || items.length === 0) {
            throw new ErrorOrdenFenologicoInvalido('La lista de estados a reordenar no puede estar vacía.');
        }

        // Validar unicidad y números positivos en items
        const ordenes = new Set<number>();
        for (const it of items) {
            if (ordenes.has(it.nuevoOrden)) {
                throw new ErrorOrdenFenologicoInvalido(`El orden "${it.nuevoOrden}" se encuentra duplicado en la solicitud.`);
            }
            ordenes.add(it.nuevoOrden);
        }

        const empresaIdVo = new IdentificadorUuid(empresaId);
        const cultivoIdVo = new IdentificadorUuid(cultivoId);

        const estadosParaGuardar: EstadoFenologico[] = [];
        for (const it of items) {
            const estado = await this.repoEstados.buscarPorId(new IdentificadorUuid(it.id));
            if (!estado) {
                throw new ErrorEstadoFenologicoNoEncontrado(`No se encontró el estado fenológico con id "${it.id}".`);
            }
            if (!estado.empresaId.equals(empresaIdVo) || !estado.cultivoId.equals(cultivoIdVo)) {
                throw new ErrorEstadoFenologicoInvalido('El estado fenológico no pertenece a la empresa y cultivo solicitados.');
            }
            estado.cambiarOrden(OrdenEstadoFenologico.crear(it.nuevoOrden));
            estadosParaGuardar.push(estado);
        }

        await this.repoEstados.guardarMuchos(estadosParaGuardar);

        estadosParaGuardar.sort((a, b) => a.orden.valor - b.orden.valor);

        return estadosParaGuardar.map((e) => ({
            id: e.id.valor,
            empresaId: e.empresaId.valor,
            cultivoId: e.cultivoId.valor,
            codigo: e.codigo.valor,
            nombre: e.nombre,
            descripcion: e.descripcion,
            orden: e.orden.valor,
            estado: e.estado,
        }));
    }
}
