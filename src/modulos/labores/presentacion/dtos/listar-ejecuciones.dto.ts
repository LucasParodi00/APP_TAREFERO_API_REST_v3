import { IsOptional, IsUUID, IsEnum, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { EstadoEjecucionLabor } from '../../dominio/enumeraciones';

export class ListarEjecucionesLaborHttpDto {
    @IsOptional()
    @IsUUID()
    campaniaId?: string;

    @IsOptional()
    @IsEnum(EstadoEjecucionLabor)
    estado?: EstadoEjecucionLabor;

    @IsOptional()
    @IsUUID()
    chacraId?: string;

    @IsOptional()
    @IsUUID()
    loteId?: string;

    @IsOptional()
    @IsUUID()
    tipoLaborId?: string;

    @IsOptional()
    @IsUUID()
    ordenLaborId?: string;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(100)
    limite?: number;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(0)
    desplazamiento?: number;
}
