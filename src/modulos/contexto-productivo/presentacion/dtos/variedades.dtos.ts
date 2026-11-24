import { IsNotEmpty, IsOptional, IsString, MaxLength, Matches, IsEnum, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { EstadoVariedad } from '../../dominio/enumeraciones';

export class CrearVariedadDto {
    @IsNotEmpty()
    @IsString()
    @MaxLength(50)
    @Matches(/^[A-Z0-9_]+$/, {
        message: 'El código de variedad debe contener solo letras mayúsculas, números y guiones bajos.',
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

export class ModificarVariedadDto {
    @IsOptional()
    @IsString()
    @MaxLength(100)
    nombre?: string;

    @IsOptional()
    @IsString()
    @MaxLength(1000)
    descripcion?: string;
}

export class ListarVariedadesDto {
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
    @IsEnum(EstadoVariedad)
    estado?: EstadoVariedad;

    @IsOptional()
    @IsString()
    terminoBusqueda?: string;
}
