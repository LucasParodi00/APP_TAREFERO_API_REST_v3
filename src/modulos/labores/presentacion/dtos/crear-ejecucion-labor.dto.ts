import {
    IsNotEmpty,
    IsString,
    IsUUID,
    IsOptional,
    IsArray,
    IsNumber,
    IsDateString,
    MaxLength,
    ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { SolicitudEvidenciaLaborHttpDto } from './crear-orden-labor.dto';

export class SolicitudItemIntervaloHttpDto {
    @IsNotEmpty()
    @IsDateString()
    inicio!: string;

    @IsOptional()
    @IsDateString()
    fin?: string | null;
}

export class SolicitudItemParticipacionHttpDto {
    @IsNotEmpty()
    @IsUUID()
    empleadoId!: string;

    @IsOptional()
    @IsUUID()
    cuadrillaId?: string | null;

    @IsOptional()
    @IsNumber()
    porcentajeOperativo?: number | null;

    @IsOptional()
    @IsNumber()
    cantidadIndividual?: number | null;

    @IsOptional()
    @IsUUID()
    unidadMedidaId?: string | null;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => SolicitudItemIntervaloHttpDto)
    intervalos!: SolicitudItemIntervaloHttpDto[];
}

export class SolicitudItemConsumoHttpDto {
    @IsNotEmpty()
    @IsUUID()
    articuloId!: string;

    @IsNotEmpty()
    @IsUUID()
    almacenId!: string;

    @IsOptional()
    @IsUUID()
    partidaId?: string | null;

    @IsNotEmpty()
    @IsNumber()
    cantidad!: number;

    @IsNotEmpty()
    @IsUUID()
    unidadId!: string;
}

export class SolicitudCrearEjecucionLaborHttpDto {
    @IsOptional()
    @IsUUID()
    ordenLaborId?: string | null;

    @IsOptional()
    @IsUUID()
    tipoLaborId?: string | null;

    @IsOptional()
    @IsUUID()
    campaniaId?: string | null;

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
    @IsUUID()
    cicloId?: string | null;

    @IsOptional()
    @IsString()
    @MaxLength(500)
    ubicacionOperativa?: string | null;

    @IsNotEmpty()
    @IsDateString()
    inicioReal!: string;

    @IsOptional()
    @IsNumber()
    superficieReal?: number | null;

    @IsOptional()
    @IsUUID()
    unidadSuperficieId?: string | null;

    @IsOptional()
    @IsNumber()
    cantidadReal?: number | null;

    @IsOptional()
    @IsUUID()
    unidadCantidadId?: string | null;

    @IsOptional()
    @IsString()
    @MaxLength(4000)
    notas?: string | null;

    @IsOptional()
    @IsUUID()
    cosechaId?: string | null;

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => SolicitudItemParticipacionHttpDto)
    participaciones?: SolicitudItemParticipacionHttpDto[];

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => SolicitudItemConsumoHttpDto)
    consumos?: SolicitudItemConsumoHttpDto[];

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => SolicitudEvidenciaLaborHttpDto)
    evidencias?: SolicitudEvidenciaLaborHttpDto[];
}
