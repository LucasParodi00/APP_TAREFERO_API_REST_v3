import { IsNotEmpty, IsOptional, IsString, IsEnum, MaxLength, MinLength, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { UrgenciaObservacion } from '../../dominio/enumeraciones';
import { PuntoGeograficoDto } from './solicitud-registrar-observacion.dto';

export class SolicitudCorregirObservacionDto {
    @IsNotEmpty()
    @IsString()
    @MinLength(5)
    @MaxLength(500)
    motivo!: string;

    @IsOptional()
    @IsString()
    @MaxLength(2000)
    nota?: string;

    @IsOptional()
    @IsEnum(UrgenciaObservacion)
    urgencia?: UrgenciaObservacion;

    @IsOptional()
    @IsString()
    @MaxLength(500)
    descripcionUbicacion?: string | null;

    @IsOptional()
    @ValidateNested()
    @Type(() => PuntoGeograficoDto)
    puntoGeografico?: PuntoGeograficoDto | null;
}
