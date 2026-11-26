import * as fs from 'fs';
import * as path from 'path';
import { Injectable } from '@nestjs/common';
import { ProveedorUnidadesPuerto, InfoUnidadCanonica } from '../../aplicacion/puertos/proveedor-unidades.puerto';

interface EntradaUnidadJson {
    id: string;
    codigo: string;
    simbolo: string;
    magnitud: string;
    estado: string;
}

@Injectable()
export class ProveedorUnidadesLocalAdaptador implements ProveedorUnidadesPuerto {
    private readonly unidadesPorId: Map<string, InfoUnidadCanonica> = new Map();

    constructor(rutaCatalogo?: string, contenidoJson?: string) {
        if (contenidoJson !== undefined) {
            this.cargarDesdeJson(contenidoJson);
            return;
        }

        const ruta = rutaCatalogo ?? path.resolve(process.cwd(), 'recursos/catalogos/unidades.v1.json');
        if (!fs.existsSync(ruta)) {
            throw new Error(`No se encontró el archivo de catálogo transitorio de unidades en: "${ruta}"`);
        }

        const contenido = fs.readFileSync(ruta, 'utf-8');
        this.cargarDesdeJson(contenido);
    }

    public static desdeJson(contenidoJson: string): ProveedorUnidadesLocalAdaptador {
        return new ProveedorUnidadesLocalAdaptador(undefined, contenidoJson);
    }

    private cargarDesdeJson(contenidoJson: string): void {
        const items = JSON.parse(contenidoJson) as EntradaUnidadJson[];
        if (!Array.isArray(items) || items.length === 0) {
            throw new Error('El catálogo de unidades debe ser un arreglo JSON con al menos una entrada.');
        }

        const idsVistos = new Set<string>();
        const codigosVistos = new Set<string>();

        for (const item of items) {
            if (!item.id || !item.codigo || !item.simbolo || !item.magnitud || !item.estado) {
                throw new Error(`Entrada de unidad inválida en el catálogo: ${JSON.stringify(item)}`);
            }

            if (idsVistos.has(item.id)) {
                throw new Error(`ID de unidad duplicado en el catálogo: "${item.id}"`);
            }
            if (codigosVistos.has(item.codigo)) {
                throw new Error(`Código de unidad duplicado en el catálogo: "${item.codigo}"`);
            }

            idsVistos.add(item.id);
            codigosVistos.add(item.codigo);

            this.unidadesPorId.set(item.id, {
                id: item.id,
                codigo: item.codigo,
                simbolo: item.simbolo,
                magnitud: item.magnitud,
                activa: item.estado === 'ACTIVA',
            });
        }
    }

    obtenerPorId(id: string): Promise<InfoUnidadCanonica | null> {
        return Promise.resolve(this.unidadesPorId.get(id) ?? null);
    }
}
