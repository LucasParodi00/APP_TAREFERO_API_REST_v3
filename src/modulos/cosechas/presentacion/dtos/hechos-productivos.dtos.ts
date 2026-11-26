import { IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, MaxLength, MinLength } from 'class-validator';
import { Type } from 'class-transformer';
import { EstadoConfirmacionHecho } from '../../dominio/enumeraciones/estado-confirmacion-hecho.enum';

export class SolicitudRegistrarHechoProductivoDto {
    @IsString()
    @IsNotEmpty()
    origenCosechaProduccionId!: string;

    @IsString()
    @IsNotEmpty()
    empleadoId!: string;

    @IsNumber()
    @IsPositive()
    @Type(() => Number)
    cantidad!: number;

    @IsString()
    @IsNotEmpty()
    unidadId!: string;
}

export class SolicitudCorregirHechoProductivoDto {
    @IsNumber()
    @IsPositive()
    @Type(() => Number)
    nuevaCantidad!: number;

    @IsString()
    @IsNotEmpty()
    nuevaUnidadId!: string;

    @IsString()
    @IsNotEmpty()
    @MinLength(3)
    @MaxLength(500)
    motivo!: string;
}

export class SolicitudAnularHechoProductivoDto {
    @IsString()
    @IsNotEmpty()
    @MinLength(3)
    @MaxLength(500)
    motivo!: string;
}

export class ConsultaListarHechosProductivosDto {
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    limite?: number;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    desplazamiento?: number;

    @IsOptional()
    @IsString()
    empleadoId?: string;

    @IsOptional()
    @IsString()
    origenCosechaProduccionId?: string;

    @IsOptional()
    @IsString()
    estadoConfirmacion?: EstadoConfirmacionHecho;
}

export class ConsultaHechosLiquidacionDto {
    @IsOptional()
    @IsString()
    empleadoId?: string;

    @IsOptional()
    @IsString()
    origenCosechaProduccionId?: string;

    @IsOptional()
    @IsString()
    periodo?: string;
}
