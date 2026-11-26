import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class SolicitudCancelarOrdenLaborHttpDto {
    @IsNotEmpty()
    @IsString()
    @MaxLength(1000)
    motivoCancelacion!: string;
}
