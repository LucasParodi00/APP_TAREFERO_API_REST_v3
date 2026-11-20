import { IsOptional, IsString, MaxLength, MinLength, IsUUID, IsDateString, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CrearCuadrillaDto {
    @IsString()
    @MinLength(1)
    @MaxLength(150)
    nombre!: string;
}

export class ModificarCuadrillaDto {
    @IsString()
    @MinLength(1)
    @MaxLength(150)
    nombre!: string;
}

export class IncorporarIntegranteCuadrillaDto {
    @IsUUID()
    empleadoId!: string;

    @IsDateString()
    fechaInicio!: string;
}

export class RetirarIntegranteCuadrillaDto {
    @IsDateString()
    fechaFin!: string;
}

export class DesignarLiderCuadrillaDto {
    @IsUUID()
    empleadoId!: string;

    @IsDateString()
    fechaInicio!: string;
}

export class RetirarLiderCuadrillaDto {
    @IsDateString()
    fechaFin!: string;

    @IsOptional()
    @IsString()
    @MaxLength(500)
    motivo?: string;
}

export class ReasignarResponsableCuadrillaDto {
    @IsUUID()
    nuevoCapatazEmpleadoId!: string;

    @IsOptional()
    @IsString()
    @MaxLength(500)
    motivo?: string;
}

export class ListarCuadrillasDto {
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
    @IsString()
    estado?: string;

    @IsOptional()
    @IsUUID()
    capatazId?: string;

    @IsOptional()
    @IsString()
    terminoBusqueda?: string;
}
