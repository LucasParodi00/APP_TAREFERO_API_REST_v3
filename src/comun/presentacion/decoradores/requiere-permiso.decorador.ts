import { CustomDecorator, SetMetadata } from '@nestjs/common';

export const PERMISOS_REQUERIDOS_KEY = 'permisosRequeridos';

export const RequierePermiso = (...permisos: string[]): CustomDecorator<string> => SetMetadata(PERMISOS_REQUERIDOS_KEY, permisos);
