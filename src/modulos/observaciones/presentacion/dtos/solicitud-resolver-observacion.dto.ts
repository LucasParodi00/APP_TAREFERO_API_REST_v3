import { IsNotEmpty, IsOptional, IsNumber, IsString, MaxLength } from 'class-validator';

export class SolicitudResolverObservacionDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(1000)
    motivo!: string;

    @IsOptional()
    @IsNumber()
    versionEsperada?: number;
}
