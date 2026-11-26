export const SERVICIO_ENTRADA_EXISTENCIAS = Symbol('SERVICIO_ENTRADA_EXISTENCIAS');

export interface ParametrosEntradaStock {
    empresaId: string;
    almacenId: string;
    productoId: string;
    partida: string;
    cantidad: number;
    unidadId: string;
    fecha: Date;
    referenciaOrigenId: string;
}

export interface ServicioEntradaExistenciasPuerto {
    registrarEntradaStock(params: ParametrosEntradaStock): Promise<string>;
}
