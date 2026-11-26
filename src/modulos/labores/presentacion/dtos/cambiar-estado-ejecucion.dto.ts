import { IsNotEmpty, IsOptional, IsString, IsDateString, MaxLength } from 'class-validator';

export class SolicitudPausarEjecucionHttpDto {
    @IsOptional()
    @IsString()
    @MaxLength(500)
    motivo?: string | null;
}

export class SolicitudFinalizarEjecucionHttpDto {
    @IsOptional()
    @IsDateString()
    finReal?: string | null;
}

export class SolicitudCancelarEjecucionHttpDto {
    @IsNotEmpty()
    @IsString()
    @MaxLength(1000)
    motivoCancelacion!: string;
}
