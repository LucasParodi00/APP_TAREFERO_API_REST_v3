import {
    IsNotEmpty,
    IsString,
    IsUUID,
    IsOptional,
    IsArray,
    IsEnum,
    IsBoolean,
    IsNumber,
    IsDateString,
    MaxLength,
    ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { PrioridadOrdenLabor, TipoAsignacionOrden, TipoEvidenciaLabor } from '../../dominio/enumeraciones';

export class SolicitudAsignacionOrdenHttpDto {
    @IsNotEmpty()
    @IsEnum(TipoAsignacionOrden)
    tipoAsignacion!: TipoAsignacionOrden;

    @IsOptional()
    @IsUUID()
    empleadoId?: string | null;

    @IsOptional()
    @IsUUID()
    cuadrillaId?: string | null;
}

export class SolicitudEvidenciaLaborHttpDto {
    @IsNotEmpty()
    @IsUUID()
    archivoId!: string;

    @IsNotEmpty()
    @IsEnum(TipoEvidenciaLabor)
    tipo!: TipoEvidenciaLabor;

    @IsOptional()
    @IsString()
    @MaxLength(1000)
    descripcion?: string | null;
}

export class SolicitudCrearOrdenLaborHttpDto {
    @IsOptional()
    @IsUUID()
    campaniaId?: string | null;

    @IsNotEmpty()
    @IsUUID()
    tipoLaborId!: string;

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
    inicioPrevisto!: string;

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
    @IsUUID()
    observacionOrigenId?: string | null;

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

    @IsOptional()
    @IsBoolean()
    planificarInmediatamente?: boolean;
}
