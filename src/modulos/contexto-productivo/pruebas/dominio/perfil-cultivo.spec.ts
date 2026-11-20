import { randomUUID } from 'crypto';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { AlcancePerfil, EstadoVersionPerfil, DestinoCampoPerfil, TipoCampoPerfil } from '../../dominio/enumeraciones';
import { CodigoCampoPerfil, ValidacionCampoPerfil } from '../../dominio/objetos-valor';
import {
    ErrorPerfilIncompatible,
    ErrorCampoPerfilInvalido,
    ErrorVersionPerfilInmutable,
    ErrorUnidadInvalida,
} from '../../dominio/errores';
import { PerfilCultivo } from '../../dominio/agregados/perfil-cultivo';
import { CampoPerfil } from '../../dominio/entidades/campo-perfil';

describe('T03 — Dominio: PerfilCultivo, VersionPerfilCultivo y CampoPerfil (CUL-ENT-003, CUL-ENT-004, CUL-ENT-011, CUL-BR-004..006, 025)', () => {
    const generarId = () => new IdentificadorUuid(randomUUID());

    describe('CampoPerfil (CUL-ENT-004, CUL-BR-005, CUL-BR-025)', () => {
        it('crea un campo válido tipo DECIMAL exigiendo unidadId y validaciones (CUL-BR-005, CUL-BR-025)', () => {
            const versionId = generarId();
            const unidadId = generarId();
            const campo = CampoPerfil.crear({
                id: generarId(),
                versionPerfilId: versionId,
                codigo: CodigoCampoPerfil.crear('DOSIS_FERTILIZANTE'),
                nombre: 'Dosis Fertilizante',
                descripcion: 'Cantidad aplicada por hectárea',
                destino: DestinoCampoPerfil.CICLO,
                tipo: TipoCampoPerfil.DECIMAL,
                obligatorio: true,
                unidadId,
                validaciones: ValidacionCampoPerfil.paraDecimal({ valorMinimo: 0.1, valorMaximo: 500 }),
            });

            expect(campo.codigo.valor).toBe('DOSIS_FERTILIZANTE');
            expect(campo.tipo).toBe(TipoCampoPerfil.DECIMAL);
            expect(campo.unidadId?.valor).toBe(unidadId.valor);
            expect(campo.obligatorio).toBe(true);
        });

        it('rechaza campo DECIMAL sin unidadId (CUL-BR-025)', () => {
            expect(() =>
                CampoPerfil.crear({
                    id: generarId(),
                    versionPerfilId: generarId(),
                    codigo: CodigoCampoPerfil.crear('VOLUMEN_AGUA'),
                    nombre: 'Volumen',
                    destino: DestinoCampoPerfil.CICLO,
                    tipo: TipoCampoPerfil.DECIMAL,
                    obligatorio: false,
                    unidadId: null,
                }),
            ).toThrow(ErrorUnidadInvalida);
        });

        it('rechaza campo no DECIMAL con unidadId (CUL-BR-005)', () => {
            expect(() =>
                CampoPerfil.crear({
                    id: generarId(),
                    versionPerfilId: generarId(),
                    codigo: CodigoCampoPerfil.crear('NOTAS'),
                    nombre: 'Notas',
                    destino: DestinoCampoPerfil.OBSERVACION,
                    tipo: TipoCampoPerfil.TEXTO,
                    obligatorio: false,
                    unidadId: generarId(),
                }),
            ).toThrow(ErrorCampoPerfilInvalido);
        });
    });

    describe('PerfilCultivo y VersionPerfilCultivo (CUL-ENT-003, CUL-ENT-011, CUL-BR-004, CUL-BR-006)', () => {
        it('crea un PerfilCultivo BASE validando que no tenga empresaId ni loteId', () => {
            const cultivoId = generarId();
            const perfil = PerfilCultivo.crear({
                id: generarId(),
                cultivoId,
                alcance: AlcancePerfil.BASE,
                nombre: 'Perfil Base Yerba Mate',
            });

            expect(perfil.alcance).toBe(AlcancePerfil.BASE);
            expect(perfil.empresaId).toBeNull();
            expect(perfil.loteId).toBeNull();
            expect(perfil.versiones.length).toBe(0);
        });

        it('rechaza PerfilCultivo EMPRESA o LOTE sin los identificadores requeridos', () => {
            const cultivoId = generarId();

            expect(() =>
                PerfilCultivo.crear({
                    id: generarId(),
                    cultivoId,
                    alcance: AlcancePerfil.EMPRESA,
                    nombre: 'Perfil Empresa Sin Tenant',
                }),
            ).toThrow(ErrorPerfilIncompatible);

            expect(() =>
                PerfilCultivo.crear({
                    id: generarId(),
                    cultivoId,
                    alcance: AlcancePerfil.LOTE,
                    empresaId: generarId(),
                    nombre: 'Perfil Lote Sin LoteId',
                }),
            ).toThrow(ErrorPerfilIncompatible);
        });

        it('agrega borrador inicial con número 1 correlativo y permite modificar sus campos (CUL-BR-006)', () => {
            const perfil = PerfilCultivo.crear({
                id: generarId(),
                cultivoId: generarId(),
                alcance: AlcancePerfil.BASE,
                nombre: 'Perfil Base',
            });

            const version1 = perfil.crearBorrador();
            expect(version1.numero).toBe(1);
            expect(version1.estado).toBe(EstadoVersionPerfil.BORRADOR);

            const campo1 = CampoPerfil.crear({
                id: generarId(),
                versionPerfilId: version1.id,
                codigo: CodigoCampoPerfil.crear('PH_SUELO'),
                nombre: 'pH del Suelo',
                destino: DestinoCampoPerfil.IMPLANTACION,
                tipo: TipoCampoPerfil.DECIMAL,
                obligatorio: true,
                unidadId: generarId(),
            });

            version1.agregarCampo(campo1);
            expect(version1.campos.length).toBe(1);

            // Rechaza código duplicado en la misma versión
            expect(() => version1.agregarCampo(campo1)).toThrow(ErrorCampoPerfilInvalido);
        });

        it('publica versión atómicamente y congela modificaciones (CUL-BR-006)', () => {
            const perfil = PerfilCultivo.crear({
                id: generarId(),
                cultivoId: generarId(),
                alcance: AlcancePerfil.BASE,
                nombre: 'Perfil Base Publicable',
            });

            const version1 = perfil.crearBorrador();
            const campo = CampoPerfil.crear({
                id: generarId(),
                versionPerfilId: version1.id,
                codigo: CodigoCampoPerfil.crear('OBS_GENERAL'),
                nombre: 'Observaciones',
                destino: DestinoCampoPerfil.OBSERVACION,
                tipo: TipoCampoPerfil.TEXTO,
                obligatorio: false,
            });
            version1.agregarCampo(campo);

            perfil.publicarVersion(version1.id);
            expect(version1.estado).toBe(EstadoVersionPerfil.PUBLICADA);
            expect(perfil.obtenerVersionPublicada()?.id.valor).toBe(version1.id.valor);

            // Intentar modificar una versión PUBLICADA falla (CUL-BR-006)
            expect(() =>
                version1.agregarCampo(
                    CampoPerfil.crear({
                        id: generarId(),
                        versionPerfilId: version1.id,
                        codigo: CodigoCampoPerfil.crear('OTRO_CAMPO'),
                        nombre: 'Otro',
                        destino: DestinoCampoPerfil.CICLO,
                        tipo: TipoCampoPerfil.BOOLEANO,
                        obligatorio: false,
                    }),
                ),
            ).toThrow(ErrorVersionPerfilInmutable);
        });

        it('publicar versión 2 deja versión 1 en INACTIVA y asegura solo una PUBLICADA (CUL-BR-006)', () => {
            const perfil = PerfilCultivo.crear({
                id: generarId(),
                cultivoId: generarId(),
                alcance: AlcancePerfil.BASE,
                nombre: 'Perfil Sucesión',
            });

            const v1 = perfil.crearBorrador();
            perfil.publicarVersion(v1.id);
            expect(v1.estado).toBe(EstadoVersionPerfil.PUBLICADA);

            const v2 = perfil.crearBorrador();
            expect(v2.numero).toBe(2);

            perfil.publicarVersion(v2.id);
            expect(v2.estado).toBe(EstadoVersionPerfil.PUBLICADA);
            expect(v1.estado).toBe(EstadoVersionPerfil.INACTIVA);
            expect(perfil.obtenerVersionPublicada()?.numero).toBe(2);
        });

        it('valida precedencia y especialización contra versión padre exacta (CUL-BR-004)', () => {
            // Perfil base con un campo obligatorio
            const perfilBase = PerfilCultivo.crear({
                id: generarId(),
                cultivoId: generarId(),
                alcance: AlcancePerfil.BASE,
                nombre: 'Perfil Base Padre',
            });
            const vPadre = perfilBase.crearBorrador();
            vPadre.agregarCampo(
                CampoPerfil.crear({
                    id: generarId(),
                    versionPerfilId: vPadre.id,
                    codigo: CodigoCampoPerfil.crear('REQUERIDO_BASE'),
                    nombre: 'Requerido Base',
                    destino: DestinoCampoPerfil.CICLO,
                    tipo: TipoCampoPerfil.BOOLEANO,
                    obligatorio: true,
                }),
            );
            perfilBase.publicarVersion(vPadre.id);

            // Perfil empresa hijo que especializa sobre vPadre
            const perfilEmpresa = PerfilCultivo.crear({
                id: generarId(),
                cultivoId: perfilBase.cultivoId,
                alcance: AlcancePerfil.EMPRESA,
                empresaId: generarId(),
                nombre: 'Perfil Empresa Hijo',
            });

            const vHijo = perfilEmpresa.crearBorrador(vPadre.id);
            expect(vHijo.versionPadreId?.valor).toBe(vPadre.id.valor);

            // Si intenta desactivar un campo base obligatorio en la especialización, se rechaza (CUL-BR-004)
            const campoIncompatible = CampoPerfil.crear({
                id: generarId(),
                versionPerfilId: vHijo.id,
                codigo: CodigoCampoPerfil.crear('REQUERIDO_BASE'),
                nombre: 'Requerido Base Desactivado',
                destino: DestinoCampoPerfil.CICLO,
                tipo: TipoCampoPerfil.BOOLEANO,
                obligatorio: false, // Intento ilegal de relajar obligación
            });
            vHijo.agregarCampo(campoIncompatible);

            expect(() => vHijo.validarCompatibilidadConPadre(vPadre)).toThrow(ErrorPerfilIncompatible);
        });
    });
});
