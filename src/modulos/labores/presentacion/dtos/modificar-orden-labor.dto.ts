import {
    IsString,
    IsUUID,
    IsOptional,
    IsArray,
    IsEnum,
    IsNumber,
    IsDateString,
    MaxLength,
    ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { PrioridadOrdenLabor } from '../../dominio/enumeraciones';
import { SolicitudAsignacionOrdenHttpDto, SolicitudEvidenciaLaborHttpDto } from './crear-orden-labor.dto';

export class SolicitudModificarOrdenLaborHttpDto {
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

    @IsOptional()
    @IsDateString()
    inicioPrevisto?: string;

    @IsOptional()
    @IsDateString()
    finPrevisto?: string | null;

    @IsOptional()
    @IsNumber()
    superficieEstimadaHectareas?: number | null;

    @IsOptional()
    @IsNumber()
    cantidadEstimada?: number | null;

    @IsOptional()
    @IsUUID()
    unidadMedidaId?: string | null;

    @IsOptional()
    @IsString()
    @MaxLength(4000)
    notas?: string | null;

    @IsOptional()
    @IsEnum(PrioridadOrdenLabor)
    prioridad?: PrioridadOrdenLabor | null;

    @IsOptional()
    @IsString()
    @MaxLength(500)
    motivoAjustePrioridad?: string | null;

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => SolicitudAsignacionOrdenHttpDto)
    asignaciones?: SolicitudAsignacionOrdenHttpDto[];

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => SolicitudEvidenciaLaborHttpDto)
    evidencias?: SolicitudEvidenciaLaborHttpDto[];
}
