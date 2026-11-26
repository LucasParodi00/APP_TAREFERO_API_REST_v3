import { IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { SolicitudItemParticipacionHttpDto } from './crear-ejecucion-labor.dto';

export class SolicitudRegistrarParticipacionHttpDto {
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => SolicitudItemParticipacionHttpDto)
    participaciones!: SolicitudItemParticipacionHttpDto[];
}
