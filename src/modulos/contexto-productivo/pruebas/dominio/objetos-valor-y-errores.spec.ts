import {
    AlcancePerfil,
    EstadoCultivo,
    EstadoVariedad,
    EstadoVersionPerfil,
    DestinoCampoPerfil,
    TipoCampoPerfil,
    EstadoHabilitacion,
    EstadoFenologicoEntidad,
} from '../../dominio/enumeraciones';
import {
    CodigoCultivo,
    NombreCultivo,
    CodigoVariedad,
    NombreVariedad,
    CodigoCampoPerfil,
    ValidacionCampoPerfil,
    CodigoEstadoFenologico,
    OrdenEstadoFenologico,
} from '../../dominio/objetos-valor';
import {
    ErrorCultivoDuplicado,
    ErrorVariedadInvalida,
    ErrorCultivoNoHabilitado,
    ErrorPerfilIncompatible,
    ErrorCampoPerfilInvalido,
    ErrorVersionPerfilInmutable,
    ErrorRegistroHistoricoEnUso,
    ErrorVariedadNoHabilitada,
    ErrorHabilitacionHistoricaInalterable,
    ErrorUnidadInvalida,
    ErrorEstadoFenologicoInvalido,
    ErrorCodigoEstadoFenologicoInalterable,
    ErrorOrdenFenologicoInvalido,
    ErrorEstadoFenologicoInactivo,
    ErrorBorradoEstadoFenologicoNoPermitido,
    ErrorCultivoNoEncontrado,
    ErrorVariedadNoEncontrada,
    ErrorPerfilNoEncontrado,
    ErrorEstadoFenologicoNoEncontrado,
    ErrorAccesoDenegado,
    ErrorRecursoNoEncontrado,
    ErrorVersionConflicto,
    ErrorDependenciaNoDisponible,
} from '../../dominio/errores';
import { CategoriaError } from '../../../../comun/dominio';

describe('T01 — Dominio: Enumeraciones, Objetos de Valor y Errores (CUL-BR-001..006, 022..025, 027..031)', () => {
    describe('Enumeraciones', () => {
        it('debe definir correctamente los estados de Cultivo y Variedad (CUL-BR-001, CUL-BR-002, CUL-BR-022)', () => {
            expect(EstadoCultivo.ACTIVO).toBe('ACTIVO');
            expect(EstadoCultivo.INACTIVO).toBe('INACTIVO');
            expect(EstadoVariedad.ACTIVA).toBe('ACTIVA');
            expect(EstadoVariedad.INACTIVA).toBe('INACTIVA');
        });

        it('debe definir correctamente los alcances y estados de versión de Perfil (CUL-BR-004, CUL-BR-006)', () => {
            expect(AlcancePerfil.BASE).toBe('BASE');
            expect(AlcancePerfil.EMPRESA).toBe('EMPRESA');
            expect(AlcancePerfil.LOTE).toBe('LOTE');

            expect(EstadoVersionPerfil.BORRADOR).toBe('BORRADOR');
            expect(EstadoVersionPerfil.PUBLICADA).toBe('PUBLICADA');
            expect(EstadoVersionPerfil.INACTIVA).toBe('INACTIVA');
        });

        it('debe definir destinos y tipos de campos de Perfil admitidos en esta versión (CUL-BR-005)', () => {
            expect(DestinoCampoPerfil.IMPLANTACION).toBe('IMPLANTACION');
            expect(DestinoCampoPerfil.CICLO).toBe('CICLO');
            expect(DestinoCampoPerfil.OBSERVACION).toBe('OBSERVACION');
            expect(DestinoCampoPerfil.COSECHA).toBe('COSECHA');

            expect(TipoCampoPerfil.TEXTO).toBe('TEXTO');
            expect(TipoCampoPerfil.ENTERO).toBe('ENTERO');
            expect(TipoCampoPerfil.DECIMAL).toBe('DECIMAL');
            expect(TipoCampoPerfil.BOOLEANO).toBe('BOOLEANO');
            expect(TipoCampoPerfil.FECHA).toBe('FECHA');
            expect(TipoCampoPerfil.SELECCION).toBe('SELECCION');
        });

        it('debe definir estados de Habilitación y de Estado fenológico (CUL-BR-023, CUL-BR-030)', () => {
            expect(EstadoHabilitacion.HABILITADA).toBe('HABILITADA');
            expect(EstadoHabilitacion.INHABILITADA).toBe('INHABILITADA');

            expect(EstadoFenologicoEntidad.ACTIVO).toBe('ACTIVO');
            expect(EstadoFenologicoEntidad.INACTIVO).toBe('INACTIVO');
        });
    });

    describe('Objetos de valor: Catálogo de Cultivos y Variedades (CUL-BR-001, CUL-BR-002)', () => {
        it('CodigoCultivo: crea código en mayúsculas y trim, rechaza vacío o > 50 caracteres', () => {
            const codigo = CodigoCultivo.crear('  yerba_mate  ');
            expect(codigo.valor).toBe('YERBA_MATE');

            expect(() => CodigoCultivo.crear('')).toThrow(ErrorCultivoDuplicado);
            expect(() => CodigoCultivo.crear('A'.repeat(51))).toThrow(ErrorCultivoDuplicado);
        });

        it('NombreCultivo: normaliza eliminando espacios redundantes y ofrece canonización (CUL-BR-001)', () => {
            const nombre = NombreCultivo.crear('  Yerba    Mate   Canchada  ');
            expect(nombre.valor).toBe('Yerba Mate Canchada');
            expect(nombre.normalizar()).toBe('yerba mate canchada');

            expect(() => NombreCultivo.crear('   ')).toThrow(ErrorCultivoDuplicado);
            expect(() => NombreCultivo.crear('A'.repeat(151))).toThrow(ErrorCultivoDuplicado);
        });

        it('CodigoVariedad: crea código válido y rechaza inválidos (CUL-BR-002)', () => {
            const codigo = CodigoVariedad.crear(' criolla-01 ');
            expect(codigo.valor).toBe('CRIOLLA-01');

            expect(() => CodigoVariedad.crear('')).toThrow(ErrorVariedadInvalida);
            expect(() => CodigoVariedad.crear('V'.repeat(51))).toThrow(ErrorVariedadInvalida);
        });

        it('NombreVariedad: normaliza denominación (CUL-BR-002)', () => {
            const nombre = NombreVariedad.crear('  Variedad   Criolla  ');
            expect(nombre.valor).toBe('Variedad Criolla');
            expect(nombre.normalizar()).toBe('variedad criolla');

            expect(() => NombreVariedad.crear('')).toThrow(ErrorVariedadInvalida);
            expect(() => NombreVariedad.crear('V'.repeat(151))).toThrow(ErrorVariedadInvalida);
        });
    });

    describe('Objetos de valor: Campos de Perfil (CUL-BR-005, CUL-BR-025)', () => {
        it('CodigoCampoPerfil: normaliza a mayúsculas y valida longitud (1 a 100)', () => {
            const codigo = CodigoCampoPerfil.crear(' ph_suelo ');
            expect(codigo.valor).toBe('PH_SUELO');

            expect(() => CodigoCampoPerfil.crear('')).toThrow(ErrorCampoPerfilInvalido);
            expect(() => CodigoCampoPerfil.crear('C'.repeat(101))).toThrow(ErrorCampoPerfilInvalido);
        });

        it('ValidacionCampoPerfil: valida esquemas permitidos y rechaza código ejecutable (CUL-BR-005)', () => {
            // TEXTO
            const valTexto = ValidacionCampoPerfil.paraTexto({ longitudMinima: 2, longitudMaxima: 50 });
            expect(valTexto.obtenerConfiguracion()).toEqual({ longitudMinima: 2, longitudMaxima: 50 });

            // DECIMAL
            const valDecimal = ValidacionCampoPerfil.paraDecimal({ valorMinimo: 0.5, valorMaximo: 14.0 });
            expect(valDecimal.obtenerConfiguracion()).toEqual({ valorMinimo: 0.5, valorMaximo: 14.0 });

            // SELECCION
            const valSeleccion = ValidacionCampoPerfil.paraSeleccion({ opcionesPermitidas: ['ARENOSO', 'ARCILLOSO'] });
            expect(valSeleccion.obtenerConfiguracion()).toEqual({ opcionesPermitidas: ['ARENOSO', 'ARCILLOSO'] });

            // Rechazo de código ejecutable o scripts
            expect(() => ValidacionCampoPerfil.validarSeguridad('javascript:alert(1)')).toThrow(ErrorCampoPerfilInvalido);
            expect(() => ValidacionCampoPerfil.validarSeguridad('<script>evil()</script>')).toThrow(ErrorCampoPerfilInvalido);
            expect(() => ValidacionCampoPerfil.validarSeguridad('function() { return true; }')).toThrow(ErrorCampoPerfilInvalido);
        });
    });

    describe('Objetos de valor: Catálogo Fenológico (CUL-BR-028, CUL-BR-029)', () => {
        it('CodigoEstadoFenologico: valida código estable no vacío (CUL-BR-028)', () => {
            const codigo = CodigoEstadoFenologico.crear(' brotacion-01 ');
            expect(codigo.valor).toBe('BROTACION-01');

            expect(() => CodigoEstadoFenologico.crear('')).toThrow(ErrorCodigoEstadoFenologicoInalterable);
            expect(() => CodigoEstadoFenologico.crear('E'.repeat(51))).toThrow(ErrorCodigoEstadoFenologicoInalterable);
        });

        it('OrdenEstadoFenologico: valida entero positivo >= 1 (CUL-BR-029)', () => {
            const orden = OrdenEstadoFenologico.crear(1);
            expect(orden.valor).toBe(1);

            expect(() => OrdenEstadoFenologico.crear(0)).toThrow(ErrorOrdenFenologicoInvalido);
            expect(() => OrdenEstadoFenologico.crear(-5)).toThrow(ErrorOrdenFenologicoInvalido);
            expect(() => OrdenEstadoFenologico.crear(1.5)).toThrow(ErrorOrdenFenologicoInvalido);
        });
    });

    describe('Errores de dominio y categorías RFC 9457', () => {
        it('debe asignar los códigos y categorías exactas requeridas por la especificación', () => {
            expect(new ErrorCultivoDuplicado('dup').codigo).toBe('CUL_CULTIVO_DUPLICADO');
            expect(new ErrorCultivoDuplicado('dup').categoria).toBe(CategoriaError.CONFLICTO);

            expect(new ErrorVariedadInvalida().codigo).toBe('CUL_VARIEDAD_INVALIDA');
            expect(new ErrorVariedadInvalida().categoria).toBe(CategoriaError.VALIDACION);

            expect(new ErrorCultivoNoHabilitado().codigo).toBe('CUL_CULTIVO_NO_HABILITADO');
            expect(new ErrorCultivoNoHabilitado().categoria).toBe(CategoriaError.VALIDACION);

            expect(new ErrorPerfilIncompatible().codigo).toBe('CUL_PERFIL_INCOMPATIBLE');
            expect(new ErrorPerfilIncompatible().categoria).toBe(CategoriaError.CONFLICTO);

            expect(new ErrorCampoPerfilInvalido().codigo).toBe('CUL_CAMPO_PERFIL_INVALIDO');
            expect(new ErrorCampoPerfilInvalido().categoria).toBe(CategoriaError.VALIDACION);

            expect(new ErrorVersionPerfilInmutable().codigo).toBe('CUL_VERSION_PERFIL_INMUTABLE');
            expect(new ErrorVersionPerfilInmutable().categoria).toBe(CategoriaError.CONFLICTO);

            expect(new ErrorRegistroHistoricoEnUso().codigo).toBe('CUL_REGISTRO_HISTORICO_EN_USO');
            expect(new ErrorRegistroHistoricoEnUso().categoria).toBe(CategoriaError.CONFLICTO);

            expect(new ErrorVariedadNoHabilitada().codigo).toBe('CUL_VARIEDAD_NO_HABILITADA');
            expect(new ErrorVariedadNoHabilitada().categoria).toBe(CategoriaError.VALIDACION);

            expect(new ErrorHabilitacionHistoricaInalterable().codigo).toBe('CUL_HABILITACION_HISTORICA_INALTERABLE');
            expect(new ErrorHabilitacionHistoricaInalterable().categoria).toBe(CategoriaError.CONFLICTO);

            expect(new ErrorUnidadInvalida().codigo).toBe('CUL_UNIDAD_INVALIDA');
            expect(new ErrorUnidadInvalida().categoria).toBe(CategoriaError.VALIDACION);

            expect(new ErrorEstadoFenologicoInvalido().codigo).toBe('CUL_ESTADO_FENOLOGICO_INVALIDO');
            expect(new ErrorEstadoFenologicoInvalido().categoria).toBe(CategoriaError.VALIDACION);

            expect(new ErrorCodigoEstadoFenologicoInalterable().codigo).toBe('CUL_CODIGO_ESTADO_FENOLOGICO_INALTERABLE');
            expect(new ErrorCodigoEstadoFenologicoInalterable().categoria).toBe(CategoriaError.CONFLICTO);

            expect(new ErrorOrdenFenologicoInvalido().codigo).toBe('CUL_ORDEN_FENOLOGICO_INVALIDO');
            expect(new ErrorOrdenFenologicoInvalido().categoria).toBe(CategoriaError.VALIDACION);

            expect(new ErrorEstadoFenologicoInactivo().codigo).toBe('CUL_ESTADO_FENOLOGICO_INACTIVO');
            expect(new ErrorEstadoFenologicoInactivo().categoria).toBe(CategoriaError.VALIDACION);

            expect(new ErrorBorradoEstadoFenologicoNoPermitido().codigo).toBe('CUL_BORRADO_ESTADO_FENOLOGICO_NO_PERMITIDO');
            expect(new ErrorBorradoEstadoFenologicoNoPermitido().categoria).toBe(CategoriaError.CONFLICTO);

            expect(new ErrorCultivoNoEncontrado().codigo).toBe('CUL_CULTIVO_NO_ENCONTRADO');
            expect(new ErrorCultivoNoEncontrado().categoria).toBe(CategoriaError.NO_ENCONTRADO);

            expect(new ErrorVariedadNoEncontrada().codigo).toBe('CUL_VARIEDAD_NO_ENCONTRADA');
            expect(new ErrorVariedadNoEncontrada().categoria).toBe(CategoriaError.NO_ENCONTRADO);

            expect(new ErrorPerfilNoEncontrado().codigo).toBe('CUL_PERFIL_NO_ENCONTRADO');
            expect(new ErrorPerfilNoEncontrado().categoria).toBe(CategoriaError.NO_ENCONTRADO);

            expect(new ErrorEstadoFenologicoNoEncontrado().codigo).toBe('CUL_ESTADO_FENOLOGICO_NO_ENCONTRADO');
            expect(new ErrorEstadoFenologicoNoEncontrado().categoria).toBe(CategoriaError.NO_ENCONTRADO);

            expect(new ErrorAccesoDenegado().codigo).toBe('CUL_ACCESO_DENEGADO');
            expect(new ErrorAccesoDenegado().categoria).toBe(CategoriaError.ACCESO_DENEGADO);

            expect(new ErrorRecursoNoEncontrado().codigo).toBe('CUL_RECURSO_NO_ENCONTRADO');
            expect(new ErrorRecursoNoEncontrado().categoria).toBe(CategoriaError.NO_ENCONTRADO);

            expect(new ErrorVersionConflicto().codigo).toBe('CUL_VERSION_CONFLICTO');
            expect(new ErrorVersionConflicto().categoria).toBe(CategoriaError.CONFLICTO);

            expect(new ErrorDependenciaNoDisponible().codigo).toBe('CUL_DEPENDENCIA_NO_DISPONIBLE');
            expect(new ErrorDependenciaNoDisponible().categoria).toBe(CategoriaError.NO_DISPONIBLE);
        });
    });
});
