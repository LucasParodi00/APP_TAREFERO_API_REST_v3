import {
    IsNotEmpty,
    IsUUID,
    IsDateString,
    IsNumber,
    Min,
    IsOptional,
    IsString,
    IsArray,
    ValidateNested,
    IsEnum,
    IsInt,
} from 'class-validator';
import { Type } from 'class-transformer';
import { MomentoPesaje } from '../../dominio/enumeraciones/momento-pesaje.enum';
import { EstadoCosecha } from '../../dominio/enumeraciones/estado-cosecha.enum';

export class SolicitudCrearLineaCosechaDto {
    @IsNotEmpty()
    @IsUUID()
    articuloId!: string;

    @IsNotEmpty()
    @IsString()
    partida!: string;

    @IsOptional()
    @IsString()
    clasificacion?: string;

    @IsNumber()
    @Min(0.0001)
    cantidadTotal!: number;

    @IsNotEmpty()
    @IsUUID()
    unidadId!: string;
}

export class SolicitudRegistrarCosechaDto {
    @IsNotEmpty()
    @IsDateString()
    fecha!: string;

    @IsNotEmpty()
    @IsUUID()
    chacraId!: string;

    @IsNotEmpty()
    @IsUUID()
    loteId!: string;

    @IsNotEmpty()
    @IsUUID()
    implantacionId!: string;

    @IsNotEmpty()
    @IsUUID()
    cicloProductivoId!: string;

    @IsOptional()
    @IsUUID()
    laborId?: string;

    @IsNotEmpty()
    @IsUUID()
    responsableCuentaId!: string;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => SolicitudCrearLineaCosechaDto)
    lineas!: SolicitudCrearLineaCosechaDto[];

    @IsOptional()
    @IsString()
    observaciones?: string;
}

export class SolicitudRegistrarPesajeDto {
    @IsNotEmpty()
    @IsEnum(MomentoPesaje)
    momento!: MomentoPesaje;

    @IsOptional()
    @IsString()
    balanza?: string;

    @IsNumber()
    @Min(0)
    pesoBruto!: number;

    @IsNumber()
    @Min(0)
    pesoTara!: number;

    @IsNotEmpty()
    @IsUUID()
    unidadId!: string;

    @IsOptional()
    @IsUUID()
    ticketArchivoId?: string;

    @IsOptional()
    @IsString()
    observaciones?: string;
}

export class ConsultaListarCosechasDto {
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
    @IsUUID()
    cicloProductivoId?: string;

    @IsOptional()
    @IsEnum(EstadoCosecha)
    estado?: EstadoCosecha;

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
}
