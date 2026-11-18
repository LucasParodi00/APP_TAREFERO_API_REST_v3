import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';
import type { Response, Request } from 'express';
import { ErrorDominioIdentidadAcceso } from '../../dominio/errores/errores-identidad-acceso';
import { ErrorAplicacionIdentidadAcceso } from '../../aplicacion/errores/errores-aplicacion';
import { ErrorConflictoIdempotencia, ErrorOperacionIdempotenteEnCurso } from '../../../../comun/dominio';

@Catch()
export class FiltroExcepcionesIdentidadAccesoRfc9457 implements ExceptionFilter {
    catch(exception: unknown, host: ArgumentsHost): void {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();
        const request = ctx.getRequest<Request>();

        let status = HttpStatus.INTERNAL_SERVER_ERROR;
        let title = 'Internal Server Error';
        let detail = 'Ocurrió un error inesperado.';
        let codigo = 'ERROR_INTERNO';
        let errores: unknown = undefined;

        if (exception instanceof HttpException) {
            status = exception.getStatus();
            title = exception.name || 'Error HTTP';
            const res = exception.getResponse();
            if (typeof res === 'object' && res !== null) {
                const bodyObj = res as Record<string, unknown>;
                detail =
                    (bodyObj.detail as string) ||
                    (Array.isArray(bodyObj.message) ? bodyObj.message.join('; ') : (bodyObj.message as string)) ||
                    exception.message;
                codigo = (bodyObj.code as string) || (bodyObj.codigo as string) || 'SOLICITUD_INVALIDA';
                errores = bodyObj.errors || (Array.isArray(bodyObj.message) ? bodyObj.message : undefined);
            } else {
                detail = String(res);
            }
        } else if (exception instanceof ErrorConflictoIdempotencia || exception instanceof ErrorOperacionIdempotenteEnCurso) {
            status = HttpStatus.CONFLICT;
            title = 'Conflict';
            detail = exception.message;
            codigo = 'CMN_IDEMPOTENCIA_CONFLICTO';
        } else if (exception instanceof ErrorDominioIdentidadAcceso || exception instanceof ErrorAplicacionIdentidadAcceso) {
            detail = exception.message;
            codigo = exception.codigo;

            switch (exception.codigo) {
                case 'ACC_ASIGNACION_TERRITORIAL_NO_ENCONTRADA':
                case 'ACC_CUENTA_NO_ENCONTRADA':
                    status = HttpStatus.NOT_FOUND;
                    title = 'Not Found';
                    break;
                case 'ACC_ACCESO_DENEGADO':
                case 'ACC_EMPRESA_FUERA_DE_ALCANCE':
                case 'ACC_ASIGNACION_TERRITORIAL_FUERA_DE_ALCANCE':
                case 'ACC_CONTEXTO_SOPORTE_REQUERIDO':
                case 'EMP_NO_HABILITADA':
                    status = HttpStatus.FORBIDDEN;
                    title = 'Forbidden';
                    break;
                case 'ACC_CREDENCIALES_INVALIDAS':
                case 'ACC_SESION_REVOCADA':
                case 'ACC_SESION_EXPIRADA':
                case 'ACC_TOKEN_RENOVACION_INVALIDO':
                    status = HttpStatus.UNAUTHORIZED;
                    title = 'Unauthorized';
                    break;
                case 'ACC_ASIGNACION_TERRITORIAL_EXISTENTE':
                case 'ACC_TRANSICION_ASIGNACION_TERRITORIAL_INVALIDA':
                case 'ACC_VERSION_CONFLICTO':
                case 'ACC_CORREO_DUPLICADO':
                case 'ACC_CUPO_EXCEDIDO':
                case 'ACC_EMPLEADO_NO_DISPONIBLE':
                case 'ACC_TRANSICION_NO_PERMITIDA':
                case 'ACC_INICIALIZACION_NO_PERMITIDA':
                case 'ACC_LIMITE_ACCESOS_ALCANZADO':
                case 'ACC_CUENTA_EMPLEADO_DUPLICADA':
                    status = HttpStatus.CONFLICT;
                    title = 'Conflict';
                    break;
                case 'ACC_CUENTA_CAPATAZ_NO_DISPONIBLE':
                case 'ACC_CHACRA_NO_DISPONIBLE':
                case 'ACC_ELIMINACION_ASIGNACION_TERRITORIAL_NO_PERMITIDA':
                case 'ACC_ALCANCE_TERRITORIAL_CALCULADO_INVALIDO':
                    status = HttpStatus.UNPROCESSABLE_ENTITY;
                    title = 'Unprocessable Entity';
                    break;
                case 'ACC_VALIDACION_TERRITORIAL_NO_DISPONIBLE':
                    status = HttpStatus.SERVICE_UNAVAILABLE;
                    title = 'Service Unavailable';
                    break;
                case 'ACC_CORREO_INVALIDO':
                case 'ACC_CONTRASENIA_INVALIDA':
                case 'ACC_MOTIVO_SOPORTE_INVALIDO':
                case 'ACC_NOMBRE_MOSTRADO_INVALIDO':
                case 'ACC_ROL_NO_ADMITIDO':
                case 'ACC_VINCULO_EMPLEADO_INVALIDO':
                case 'ACC_VINCULACION_EMPLEADO_INVALIDA':
                default:
                    status = HttpStatus.BAD_REQUEST;
                    title = 'Bad Request';
                    break;
            }
        }

        response.status(status).json({
            type: `https://tarefero.com/errores/${codigo.toLowerCase().replace(/_/g, '-')}`,
            title,
            status,
            detail,
            codigo,
            instance: request.url,
            ...(errores ? { errors: errores } : {}),
        });
    }
}
