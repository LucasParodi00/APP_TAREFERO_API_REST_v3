import { IsOptional, IsEnum } from 'class-validator';
import { EstadoTipoLabor } from '../../dominio/enumeraciones';

export class ListarTiposLaborHttpDto {
    @IsOptional()
    @IsEnum(EstadoTipoLabor)
    estado?: EstadoTipoLabor;

    @IsOptional()
    limite?: number;

    @IsOptional()
    desplazamiento?: number;
}
