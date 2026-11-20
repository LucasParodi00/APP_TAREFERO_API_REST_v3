import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class SolicitudModificarTipoObservacionDto {
    @IsNotEmpty()
    @IsString()
    @MaxLength(100)
    nombre!: string;

    @IsOptional()
    @IsString()
    @MaxLength(500)
    descripcion?: string | null;
}
