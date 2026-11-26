import * as fs from 'fs';
import * as path from 'path';
import { Injectable } from '@nestjs/common';
import { ValidadorUnidadCanonicaPuerto, InfoUnidadSnapshot } from '../../aplicacion/puertos/validador-unidad-canonica.puerto';

interface EntradaUnidadJson {
    id: string;
    codigo: string;
    simbolo: string;
    magnitud: string;
    estado: string;
}

@Injectable()
export class AdaptadorValidadorUnidadCanonica implements ValidadorUnidadCanonicaPuerto {
    private readonly unidadesPorId: Map<string, InfoUnidadSnapshot> = new Map();
    private readonly unidadesPorCodigo: Map<string, InfoUnidadSnapshot> = new Map();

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

    public static desdeJson(contenidoJson: string): AdaptadorValidadorUnidadCanonica {
        return new AdaptadorValidadorUnidadCanonica(undefined, contenidoJson);
    }

    private cargarDesdeJson(contenidoJson: string): void {
        const items = JSON.parse(contenidoJson) as EntradaUnidadJson[];
        if (!Array.isArray(items) || items.length === 0) {
            throw new Error('El catálogo de unidades debe ser un arreglo JSON con al menos una entrada.');
        }

        for (const item of items) {
            if (!item.id || !item.codigo || !item.simbolo || !item.magnitud || !item.estado) {
                throw new Error(`Entrada de unidad inválida en el catálogo: ${JSON.stringify(item)}`);
            }

            const snapshot: InfoUnidadSnapshot = {
                id: item.id,
                codigo: item.codigo.toUpperCase(),
                simbolo: item.simbolo,
                magnitud: item.magnitud.toUpperCase(),
                activa: item.estado === 'ACTIVA',
            };

            this.unidadesPorId.set(item.id, snapshot);
            this.unidadesPorCodigo.set(item.codigo.toUpperCase(), snapshot);
        }
    }

    obtenerPorId(id: string): Promise<InfoUnidadSnapshot | null> {
        return Promise.resolve(this.unidadesPorId.get(id) ?? null);
    }

    obtenerPorCodigo(codigo: string): Promise<InfoUnidadSnapshot | null> {
        return Promise.resolve(this.unidadesPorCodigo.get(codigo.toUpperCase()) ?? null);
    }
}
