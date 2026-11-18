import { CanActivate, ExecutionContext, ForbiddenException, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { GENERADOR_TOKENS } from '../../aplicacion/puertos/generador-tokens.puerto';
import type { GeneradorTokens, PayloadTokenVerificado } from '../../aplicacion/puertos/generador-tokens.puerto';
import { REPOSITORIO_SESIONES } from '../../dominio/repositorios/repositorio-sesiones';
import type { RepositorioSesiones } from '../../dominio/repositorios/repositorio-sesiones';
import { REPOSITORIO_CUENTAS_EMPRESA } from '../../dominio/repositorios/repositorio-cuentas-empresa';
import type { RepositorioCuentasEmpresa } from '../../dominio/repositorios/repositorio-cuentas-empresa';
import { RELOJ } from '../../aplicacion/puertos/reloj.puerto';
import type { Reloj } from '../../aplicacion/puertos/reloj.puerto';
import type { ContextoSolicitud } from '../../../../comun/aplicacion';
import { ES_PUBLICO_KEY } from './publico.decorador';
import { PERMISOS_REQUERIDOS_KEY } from './requiere-permiso.decorador';
import { derivarPermisos } from '../../aplicacion/servicios/catalogo-permisos';
export { derivarPermisos };

@Injectable()
export class AutenticacionGuard implements CanActivate {
    constructor(
        private readonly reflector: Reflector,
        @Inject(GENERADOR_TOKENS) private readonly generadorTokens: GeneradorTokens,
        @Inject(REPOSITORIO_SESIONES) private readonly repoSesiones: RepositorioSesiones,
        @Inject(REPOSITORIO_CUENTAS_EMPRESA) private readonly repoCuentas: RepositorioCuentasEmpresa,
        @Inject(RELOJ) private readonly reloj: Reloj,
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const esPublico = this.reflector.getAllAndOverride<boolean>(ES_PUBLICO_KEY, [context.getHandler(), context.getClass()]);

        if (esPublico) {
            return true;
        }

        const req = context.switchToHttp().getRequest<Request & { contexto?: ContextoSolicitud }>();
        const authHeader = (req.headers.authorization || req.headers.Authorization) as string | undefined;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new UnauthorizedException('Token de acceso Bearer requerido.');
        }

        const token = authHeader.slice(7).trim();
        let payload: PayloadTokenVerificado;
        try {
            payload = await this.generadorTokens.verificarTokenAcceso(token);
        } catch {
            throw new UnauthorizedException('Token de acceso inválido o expirado.');
        }

        let contexto: ContextoSolicitud;

        const solicitudId =
            (req.headers['x-request-id'] as string) ||
            (req.headers['x-solicitud-id'] as string) ||
            'sol-default';

        if (payload.aud === 'tarefero:plataforma') {
            contexto = {
                solicitudId,
                actorId: payload.sub,
                roles: ['SUPER_ADMINISTRADOR'],
                permisos: derivarPermisos(['SUPER_ADMINISTRADOR']),
                sesionId: payload.sesionId,
            };
        } else {
            if (!payload.sesionId || !payload.empresaId) {
                throw new UnauthorizedException('Token tenant incompleto.');
            }

            const sesion = await this.repoSesiones.buscarPorId(payload.sesionId);
            if (!sesion || !sesion.estaVigente(this.reloj.ahora())) {
                throw new UnauthorizedException('Sesión expirada o revocada.');
            }

            const cuenta = await this.repoCuentas.buscarPorId(payload.sub, payload.empresaId);
            if (!cuenta || !cuenta.estaActiva()) {
                throw new UnauthorizedException('Cuenta inexistente o suspendida.');
            }

            contexto = {
                solicitudId,
                actorId: cuenta.id,
                cuentaEmpresaId: cuenta.id,
                empresaId: payload.empresaId,
                sesionId: payload.sesionId,
                roles: cuenta.roles,
                permisos: derivarPermisos(cuenta.roles),
                empleadoId: cuenta.empleadoId,
            };
        }

        req.contexto = contexto;

        const permisosRequeridos = this.reflector.getAllAndOverride<string[]>(PERMISOS_REQUERIDOS_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);

        if (permisosRequeridos && permisosRequeridos.length > 0) {
            const tienePermiso = permisosRequeridos.every((p) => contexto.permisos.includes(p));
            if (!tienePermiso) {
                throw new ForbiddenException('ACC_ACCESO_DENEGADO');
            }
        }

        return true;
    }
}
