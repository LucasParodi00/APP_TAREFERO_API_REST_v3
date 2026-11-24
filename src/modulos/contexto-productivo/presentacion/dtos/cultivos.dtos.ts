import { IsNotEmpty, IsOptional, IsString, MaxLength, Matches, IsEnum, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { EstadoCultivo } from '../../dominio/enumeraciones';

export class CrearCultivoDto {
    @IsNotEmpty()
    @IsString()
    @MaxLength(50)
    @Matches(/^[A-Z0-9_]+$/, {
        message: 'El código de cultivo debe contener solo letras mayúsculas, números y guiones bajos.',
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
}

export class ModificarCultivoDto {
    @IsOptional()
    @IsString()
    @MaxLength(100)
    nombre?: string;

    @IsOptional()
    @IsString()
    @MaxLength(1000)
    descripcion?: string;
}

export class ListarCultivosDto {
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
    @IsEnum(EstadoCultivo)
    estado?: EstadoCultivo;

    @IsOptional()
    @IsString()
    terminoBusqueda?: string;
}
