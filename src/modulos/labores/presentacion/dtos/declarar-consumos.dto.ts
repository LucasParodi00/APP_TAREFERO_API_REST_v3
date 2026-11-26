import { IsArray, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { SolicitudItemConsumoHttpDto } from './crear-ejecucion-labor.dto';
import { SolicitudEvidenciaLaborHttpDto } from './crear-orden-labor.dto';

export class SolicitudDeclararConsumosHttpDto {
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => SolicitudItemConsumoHttpDto)
    consumos!: SolicitudItemConsumoHttpDto[];

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => SolicitudEvidenciaLaborHttpDto)
    evidencias?: SolicitudEvidenciaLaborHttpDto[];
}
