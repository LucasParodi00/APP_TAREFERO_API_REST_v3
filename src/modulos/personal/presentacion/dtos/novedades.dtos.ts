import { IsNotEmpty, IsOptional, IsString, MaxLength, IsBoolean, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { TipoIndisponibilidad } from '../../dominio/enumeraciones';

export class RegistrarRestriccionDto {
    @IsNotEmpty()
    @IsString()
    @MaxLength(150)
    tipo!: string;

    @IsNotEmpty()
    @IsString()
    inicio!: string;

    @IsOptional()
    @IsString()
    fin?: string;

    @IsNotEmpty()
    @IsString()
    @MaxLength(1000)
    mensajeOperativo!: string;
}

export class ModificarRestriccionDto {
    @IsOptional()
    @IsString()
    @MaxLength(150)
    tipo?: string;

    @IsOptional()
    @IsString()
    inicio?: string;

    @IsOptional()
    @IsString()
    fin?: string;

    @IsOptional()
    @IsString()
    @MaxLength(1000)
    mensajeOperativo?: string;
}

export class RegistrarIndisponibilidadDto {
    @IsNotEmpty()
    @IsString()
    tipo!: TipoIndisponibilidad;

    @IsNotEmpty()
    @IsString()
    inicio!: string;

    @IsNotEmpty()
    @IsString()
    fin!: string;

    @IsNotEmpty()
    @IsString()
    @MaxLength(1000)
    mensajeOperativo!: string;

    @IsOptional()
    @IsString()
    archivoId?: string;
}

export class ModificarIndisponibilidadDto {
    @IsOptional()
    @IsString()
    tipo?: TipoIndisponibilidad;

    @IsOptional()
    @IsString()
    inicio?: string;

    @IsOptional()
    @IsString()
    fin?: string;

    @IsOptional()
    @IsString()
    @MaxLength(1000)
    mensajeOperativo?: string;

    @IsOptional()
    @IsString()
    archivoId?: string;
}

export class AnularNovedadDto {
    @IsNotEmpty()
    @IsString()
    @MaxLength(1000)
    motivo!: string;
}

export class ListarNovedadesDto {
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

    @IsOptional()
    @IsBoolean()
    incluirAnuladas?: boolean;
}
