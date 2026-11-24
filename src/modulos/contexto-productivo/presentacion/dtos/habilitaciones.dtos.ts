import { IsNotEmpty, IsOptional, IsUUID, IsEnum, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { EstadoHabilitacion } from '../../dominio/enumeraciones';

export class HabilitarCultivoDto {
    @IsNotEmpty()
    @IsUUID()
    cultivoId!: string;
}

export class HabilitarVariedadDto {
    @IsNotEmpty()
    @IsUUID()
    variedadId!: string;
}

export class ListarHabilitacionesDto {
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    limite?: number;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(0)
    desplazamiento?: number;

    @IsOptional()
    @IsUUID()
    cultivoId?: string;

    @IsOptional()
    @IsEnum(EstadoHabilitacion)
    estado?: EstadoHabilitacion;
}
