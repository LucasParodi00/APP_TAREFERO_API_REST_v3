import { ArrayNotEmpty, IsArray, IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

export class SolicitudModificarProblemaSanitarioDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    nombre!: string;

    @IsOptional()
    @IsString()
    @MaxLength(1000)
    descripcion?: string;

    @IsArray()
    @ArrayNotEmpty()
    @IsUUID('all', { each: true })
    cultivoIds!: string[];
}
