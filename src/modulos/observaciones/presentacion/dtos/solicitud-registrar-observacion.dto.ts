import {
    IsNotEmpty,
    IsOptional,
    IsString,
    IsUUID,
    IsEnum,
    IsDateString,
    MaxLength,
    ValidateNested,
    IsNumber,
    Min,
    Max,
    IsArray,
} from 'class-validator';
import { Type } from 'class-transformer';
import { UrgenciaObservacion } from '../../dominio/enumeraciones';

export class PuntoGeograficoDto {
    @IsNumber()
    @Min(-90)
    @Max(90)
    latitud!: number;

    @IsNumber()
    @Min(-180)
    @Max(180)
    longitud!: number;
}

export class SolicitudEvidenciaInicialDto {
    @IsNotEmpty()
    @IsUUID()
    archivoId!: string;

    @IsOptional()
    @IsString()
    @MaxLength(300)
    descripcion?: string | null;
}

export class SolicitudRegistrarObservacionDto {
    @IsNotEmpty()
    @IsUUID()
    tipoObservacionId!: string;

    @IsNotEmpty()
    @IsString()
    @MaxLength(2000)
    nota!: string;

    @IsNotEmpty()
    @IsEnum(UrgenciaObservacion)
    urgencia!: UrgenciaObservacion;

    @IsNotEmpty()
    @IsDateString()
    momentoObservado!: string;

    @IsOptional()
    @IsUUID()
    empleadoObservadorId?: string | null;

    @IsOptional()
    @IsUUID()
    chacraId?: string | null;

    @IsOptional()
    @IsUUID()
    loteId?: string | null;

    @IsOptional()
    @IsUUID()
    implantacionId?: string | null;

    @IsOptional()
    @ValidateNested()
    @Type(() => PuntoGeograficoDto)
    puntoGeografico?: PuntoGeograficoDto | null;

    @IsOptional()
    @IsString()
    @MaxLength(500)
    descripcionUbicacion?: string | null;

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => SolicitudEvidenciaInicialDto)
    evidencias?: SolicitudEvidenciaInicialDto[];
}
