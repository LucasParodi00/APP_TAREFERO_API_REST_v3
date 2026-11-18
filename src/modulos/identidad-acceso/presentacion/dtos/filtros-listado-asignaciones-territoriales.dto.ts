import { Type } from 'class-transformer';
import { IsEnum, IsIn, IsInt, IsOptional, IsUUID, Max, Min } from 'class-validator';
import { EstadoAsignacionTerritorial } from '../../dominio/asignaciones-territoriales/estado-asignacion-territorial.enum';

export class FiltrosListadoAsignacionesTerritorialesDto {
    @IsOptional()
    @IsUUID(undefined, { message: 'cuentaEmpresaId debe ser un UUID válido.' })
    cuentaEmpresaId?: string;

    @IsOptional()
    @IsUUID(undefined, { message: 'chacraId debe ser un UUID válido.' })
    chacraId?: string;

    @IsOptional()
    @IsEnum(EstadoAsignacionTerritorial, { message: 'estado debe ser ACTIVA o INACTIVA.' })
    estado?: EstadoAsignacionTerritorial;

    @IsOptional()
    @Type(() => Number)
    @IsInt({ message: 'limite debe ser un entero.' })
    @Min(1, { message: 'limite mínimo es 1.' })
    @Max(100, { message: 'limite máximo es 100.' })
    limite: number = 25;

    @IsOptional()
    @Type(() => Number)
    @IsInt({ message: 'desplazamiento debe ser un entero.' })
    @Min(0, { message: 'desplazamiento mínimo es 0.' })
    desplazamiento: number = 0;

    @IsOptional()
    @IsIn(['creadoEn', 'actualizadoEn', 'estado'], {
        message: 'ordenarPor debe ser creadoEn, actualizadoEn o estado.',
    })
    ordenarPor: 'creadoEn' | 'actualizadoEn' | 'estado' = 'actualizadoEn';

    @IsOptional()
    @IsIn(['asc', 'desc'], { message: 'direccion debe ser asc o desc.' })
    direccion: 'asc' | 'desc' = 'desc';
}
