import {
    IsNotEmpty,
    IsOptional,
    IsString,
    IsInt,
    Min,
    MaxLength,
    Matches,
    IsArray,
    ValidateNested,
    IsBoolean,
    IsUUID,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CrearEstadoFenologicoDto {
    @IsNotEmpty()
    @IsString()
    @MaxLength(50)
    @Matches(/^[A-Z0-9_]+$/, {
        message: 'El código del estado fenológico debe contener solo mayúsculas, números y guiones bajos.',
    })
    codigo!: string;

    @IsNotEmpty()
    @IsString()
    @MaxLength(100)
    nombre!: string;

    @IsOptional()
    @IsString()
    @MaxLength(1000)
    descripcion?: string;

    @IsNotEmpty()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    orden!: number;
}

export class ModificarEstadoFenologicoDto {
    @IsOptional()
    @IsString()
    @MaxLength(100)
    nombre?: string;

    @IsOptional()
    @IsString()
    @MaxLength(1000)
    descripcion?: string;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    orden?: number;
}

export class ItemReordenarEstadoDto {
    @IsNotEmpty()
    @IsUUID()
    id!: string;

    @IsNotEmpty()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    orden!: number;
}

export class ReordenarEstadosDto {
    @IsNotEmpty()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => ItemReordenarEstadoDto)
    orden!: ItemReordenarEstadoDto[];
}

export class ListarEstadosDto {
    @IsOptional()
    @Type(() => Boolean)
    @IsBoolean()
    soloActivos?: boolean;
}
