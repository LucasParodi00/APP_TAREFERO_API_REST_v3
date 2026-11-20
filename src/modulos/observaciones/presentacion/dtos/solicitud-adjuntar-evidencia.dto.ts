import { IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

export class SolicitudAdjuntarEvidenciaDto {
    @IsNotEmpty()
    @IsUUID()
    archivoId!: string;

    @IsOptional()
    @IsString()
    @MaxLength(300)
    descripcion?: string | null;
}
