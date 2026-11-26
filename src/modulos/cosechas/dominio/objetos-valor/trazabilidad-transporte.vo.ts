export class TrazabilidadTransporte {
    readonly choferNombre?: string;
    readonly vehiculoPatente?: string;
    readonly transportistaTerceroId?: string;

    constructor(choferNombre?: string, vehiculoPatente?: string, transportistaTerceroId?: string) {
        this.choferNombre = choferNombre?.trim() || undefined;
        this.vehiculoPatente = vehiculoPatente?.trim() || undefined;
        this.transportistaTerceroId = transportistaTerceroId?.trim() || undefined;
    }
}
