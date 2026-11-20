import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class SolicitudAnularObservacionDto {
    @IsNotEmpty()
    @IsString()
    @MinLength(5)
    @MaxLength(500)
    motivo!: string;
}
