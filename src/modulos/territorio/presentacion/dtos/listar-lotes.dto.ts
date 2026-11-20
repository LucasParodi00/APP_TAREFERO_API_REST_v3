import { IsOptional, IsString } from 'class-validator';
import { ConsultaPaginadaDto } from '../../../../comun/presentacion';

export class ListarLotesDto extends ConsultaPaginadaDto {
    @IsOptional()
    @IsString()
    chacraId?: string;

    @IsOptional()
    @IsString()
    estado?: string;

    @IsOptional()
    @IsString()
    condicionGeometrica?: string;
}
