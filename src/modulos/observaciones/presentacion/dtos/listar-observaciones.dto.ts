import { IsOptional, IsUUID, IsEnum, IsDateString, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { UrgenciaObservacion, EstadoObservacion } from '../../dominio/enumeraciones';

export class ListarObservacionesDto {
    @IsOptional()
    @IsUUID()
    tipoObservacionId?: string;

    @IsOptional()
    @IsEnum(UrgenciaObservacion)
    urgencia?: UrgenciaObservacion;

    @IsOptional()
    @IsEnum(EstadoObservacion)
    estado?: EstadoObservacion;

    @IsOptional()
    @IsUUID()
    chacraId?: string;

    @IsOptional()
    @IsUUID()
    loteId?: string;

    @IsOptional()
    @IsUUID()
    implantacionId?: string;

    @IsOptional()
    @IsDateString()
    fechaDesde?: string;

    @IsOptional()
    @IsDateString()
    fechaHasta?: string;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(100)
    limite?: number;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(0)
    desplazamiento?: number;
}
