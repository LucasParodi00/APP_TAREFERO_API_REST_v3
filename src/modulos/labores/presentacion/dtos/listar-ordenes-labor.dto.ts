import { IsOptional, IsUUID, IsEnum, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { EstadoOrdenLabor } from '../../dominio/enumeraciones';

export class ListarOrdenesLaborHttpDto {
    @IsOptional()
    @IsUUID()
    campaniaId?: string;

    @IsOptional()
    @IsEnum(EstadoOrdenLabor)
    estado?: EstadoOrdenLabor;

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
