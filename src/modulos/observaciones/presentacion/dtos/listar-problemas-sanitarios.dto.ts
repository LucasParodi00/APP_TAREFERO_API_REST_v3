import { IsOptional, IsString, IsUUID, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class ListarProblemasSanitariosDto {
    @IsOptional()
    @IsUUID()
    cultivoId?: string;

    @IsOptional()
    @IsString()
    estado?: string;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    limite?: number;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(0)
    desplazamiento?: number;
}
