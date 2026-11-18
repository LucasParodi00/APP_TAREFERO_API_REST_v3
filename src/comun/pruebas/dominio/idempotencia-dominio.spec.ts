import {
    ClaveIdempotencia,
    HuellaSolicitud,
    ResultadoIdempotente,
    ErrorClaveIdempotenciaInvalida,
    ErrorConflictoIdempotencia,
    ErrorOperacionIdempotenteEnCurso,
    CategoriaError,
} from '../../dominio';

describe('Dominio Común — Idempotencia (T01)', () => {
    describe('ClaveIdempotencia', () => {
        it('debe instanciar una clave válida y recortar espacios en blanco superfluos', () => {
            const clave = new ClaveIdempotencia('  req-12345-abcde  ');
            expect(clave.valor).toBe('req-12345-abcde');
            expect(clave.toString()).toBe('req-12345-abcde');
        });

        it('debe rechazar claves vacías o compuestas solo por espacios en blanco', () => {
            expect(() => new ClaveIdempotencia('')).toThrow(ErrorClaveIdempotenciaInvalida);
            expect(() => new ClaveIdempotencia('   ')).toThrow(ErrorClaveIdempotenciaInvalida);
        });

        it('debe rechazar claves que superen la longitud máxima de 255 caracteres', () => {
            const claveLarga = 'a'.repeat(256);
            expect(() => new ClaveIdempotencia(claveLarga)).toThrow(ErrorClaveIdempotenciaInvalida);
        });

        it('debe permitir comparar claves mediante esIgualA', () => {
            const c1 = new ClaveIdempotencia('clave-1');
            const c2 = new ClaveIdempotencia('clave-1');
            const c3 = new ClaveIdempotencia('clave-2');
            expect(c1.esIgualA(c2)).toBe(true);
            expect(c1.esIgualA(c3)).toBe(false);
        });
    });

    describe('HuellaSolicitud', () => {
        it('debe generar una huella SHA-256 válida en formato hexadecimal de 64 caracteres', () => {
            const huella = HuellaSolicitud.calcular({
                metodo: 'POST',
                ruta: '/chacras',
                cuerpo: { nombre: 'Chacra 1', hectareas: 50 },
            });

            expect(huella.valor).toMatch(/^[a-f0-9]{64}$/);
        });

        it('debe ser determinista independientemente del orden de las propiedades en objetos anidados', () => {
            const h1 = HuellaSolicitud.calcular({
                metodo: 'POST',
                ruta: '/lotes',
                cuerpo: { b: 2, a: 1, anidado: { z: 10, y: 20 } },
            });

            const h2 = HuellaSolicitud.calcular({
                metodo: 'POST',
                ruta: '/lotes',
                cuerpo: { anidado: { y: 20, z: 10 }, a: 1, b: 2 },
            });

            expect(h1.valor).toBe(h2.valor);
            expect(h1.esIgualA(h2)).toBe(true);
        });

        it('debe producir huellas distintas si cambia el método, la ruta o los datos del cuerpo', () => {
            const base = HuellaSolicitud.calcular({
                metodo: 'POST',
                ruta: '/empresas',
                cuerpo: { alias: 'empresa-a' },
            });

            const distintoCuerpo = HuellaSolicitud.calcular({
                metodo: 'POST',
                ruta: '/empresas',
                cuerpo: { alias: 'empresa-b' },
            });

            const distintaRuta = HuellaSolicitud.calcular({
                metodo: 'POST',
                ruta: '/empresas/otra',
                cuerpo: { alias: 'empresa-a' },
            });

            expect(base.esIgualA(distintoCuerpo)).toBe(false);
            expect(base.esIgualA(distintaRuta)).toBe(false);
        });

        it('debe admitir solicitudes sin cuerpo o con cuerpo indefinido/nulo', () => {
            const hVacio = HuellaSolicitud.calcular({
                metodo: 'DELETE',
                ruta: '/chacras/123',
            });
            expect(hVacio.valor).toMatch(/^[a-f0-9]{64}$/);
        });
    });

    describe('ResultadoIdempotente', () => {
        it('debe almacenar el estado HTTP, cuerpo y cabeceras seguras con expiración por defecto de 180 días', () => {
            const ahora = new Date('2026-01-01T00:00:00.000Z');
            const res = ResultadoIdempotente.crear({
                codigoEstado: 201,
                cuerpo: { id: 'uuid-1', nombre: 'Chacra Creada' },
                cabeceras: { 'content-type': 'application/json' },
                fechaCreacion: ahora,
            });

            expect(res.codigoEstado).toBe(201);
            expect(res.cuerpo).toEqual({
                id: 'uuid-1',
                nombre: 'Chacra Creada',
            });
            expect(res.cabeceras['content-type']).toBe('application/json');

            // Diferencia mínima de 180 días
            const diasDiferencia = (res.fechaExpiracion.getTime() - res.fechaCreacion.getTime()) / (1000 * 60 * 60 * 24);
            expect(diasDiferencia).toBeGreaterThanOrEqual(180);
        });

        it('debe rechazar códigos de estado HTTP inválidos', () => {
            expect(() =>
                ResultadoIdempotente.crear({
                    codigoEstado: 99,
                    cuerpo: {},
                }),
            ).toThrow();

            expect(() =>
                ResultadoIdempotente.crear({
                    codigoEstado: 600,
                    cuerpo: {},
                }),
            ).toThrow();
        });
    });

    describe('Errores de dominio técnicos de Idempotencia', () => {
        it('ErrorClaveIdempotenciaInvalida debe tener código CMN_IDEMPOTENCIA_INVALIDA y categoría VALIDACION', () => {
            const err = new ErrorClaveIdempotenciaInvalida();
            expect(err.codigo).toBe('CMN_IDEMPOTENCIA_INVALIDA');
            expect(err.categoria).toBe(CategoriaError.VALIDACION);
        });

        it('ErrorConflictoIdempotencia debe tener código CMN_IDEMPOTENCIA_CONFLICTO y categoría CONFLICTO', () => {
            const err = new ErrorConflictoIdempotencia();
            expect(err.codigo).toBe('CMN_IDEMPOTENCIA_CONFLICTO');
            expect(err.categoria).toBe(CategoriaError.CONFLICTO);
        });

        it('ErrorOperacionIdempotenteEnCurso debe tener código CMN_IDEMPOTENCIA_EN_CURSO y categoría CONFLICTO', () => {
            const err = new ErrorOperacionIdempotenteEnCurso();
            expect(err.codigo).toBe('CMN_IDEMPOTENCIA_EN_CURSO');
            expect(err.categoria).toBe(CategoriaError.CONFLICTO);
        });
    });
});
