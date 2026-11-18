import { IsNotEmpty, IsUUID } from 'class-validator';

export class SolicitudAsignacionTerritorialDto {
    @IsNotEmpty({ message: 'cuentaEmpresaId es obligatorio.' })
    @IsUUID(undefined, { message: 'cuentaEmpresaId debe ser un UUID válido.' })
    cuentaEmpresaId!: string;

    @IsNotEmpty({ message: 'chacraId es obligatorio.' })
    @IsUUID(undefined, { message: 'chacraId debe ser un UUID válido.' })
    chacraId!: string;
}
