import { IsDateString, IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

export class SolicitudGenerarOrdenLaborDto {
    @IsUUID()
    @IsNotEmpty()
    tipoLaborId!: string;

    @IsOptional()
    @IsString()
    @MaxLength(2000)
    descripcion?: string;

    @IsOptional()
    @IsDateString()
    fechaTentativaInicio?: string;

    @IsOptional()
    @IsUUID()
    campaniaIdSeleccionada?: string;
}
