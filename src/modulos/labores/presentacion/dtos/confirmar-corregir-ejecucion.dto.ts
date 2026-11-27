import {
    IsNotEmpty,
    IsString,
    MinLength,
    MaxLength,
    IsOptional,
    IsNumber,
    IsUUID,
    IsArray,
    ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { SolicitudItemParticipacionHttpDto, SolicitudItemConsumoHttpDto } from './crear-ejecucion-labor.dto';

export class SolicitudPrepararCorreccionHttpDto {
    @IsNotEmpty({ message: 'El motivo de corrección es obligatorio (LAB-BR-025).' })
    @IsString()
    @MinLength(5, { message: 'El motivo de corrección debe tener al menos 5 caracteres.' })
    @MaxLength(500, { message: 'El motivo de corrección no puede superar los 500 caracteres.' })
    motivo!: string;
}

export class SolicitudModificarVersionHttpDto {
    @IsOptional()
    @IsString()
    @MaxLength(4000)
    notas?: string | null;

    @IsOptional()
    @IsNumber()
    superficieReal?: number | null;

    @IsOptional()
    @IsUUID('all')
    unidadSuperficieId?: string | null;

    @IsOptional()
    @IsNumber()
    cantidadReal?: number | null;

    @IsOptional()
    @IsUUID('all')
    unidadCantidadId?: string | null;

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
}

export class SolicitudAnularEjecucionHttpDto {
    @IsNotEmpty({ message: 'El motivo de anulación es obligatorio (LAB-BR-026).' })
    @IsString()
    @MinLength(5, { message: 'El motivo de anulación debe tener al menos 5 caracteres.' })
    @MaxLength(500, { message: 'El motivo de anulación no puede superar los 500 caracteres.' })
    motivoAnulacion!: string;
}
