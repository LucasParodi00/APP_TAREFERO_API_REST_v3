export const TOKEN_RESOLVEDOR_CONTEXTO_PRODUCTIVO = Symbol('TOKEN_RESOLVEDOR_CONTEXTO_PRODUCTIVO');
export const TOKEN_RESOLVEDOR_CONTEXTO_PRODUCTIVO_PUBLICO = TOKEN_RESOLVEDOR_CONTEXTO_PRODUCTIVO;

export interface ParametrosResolucionContexto {
    empresaId: string;
    loteId?: string;
    implantacionId?: string;
    cicloId?: string;
    fecha?: string;
    destinoPerfil?: string;
}

export interface CampoPerfilPublico {
    codigo: string;
    nombre: string;
    tipo: string;
    requerido: boolean;
    opciones?: string[];
}

export interface EstadoFenologicoPublico {
    id: string;
    codigo: string;
    nombre: string;
    orden: number;
}

export interface ContextoProductivoPublico {
    loteId: string;
    cultivoId: string;
    cultivoNombre: string;
    variedadId: string | null;
    variedadNombre: string | null;
    implantacionId: string | null;
    implantacionSector: string | null;
    superficieImplantacionHectareas: number | null;
    campanaId: string | null;
    campanaNombre: string | null;
    cicloId: string | null;
    cicloFechaInicio: string | null;
    camposPerfil: CampoPerfilPublico[];
    estadosFenologicos: EstadoFenologicoPublico[];
}

export interface ResolvedorContextoProductivoPublico {
    resolverContexto(params: ParametrosResolucionContexto): Promise<ContextoProductivoPublico>;
}
