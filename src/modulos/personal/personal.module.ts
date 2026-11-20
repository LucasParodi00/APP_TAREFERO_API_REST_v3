import { Module } from '@nestjs/common';
import { DataSource } from 'typeorm';
import {
    UNIDAD_TRANSACCIONAL,
    UnidadTransaccional,
    GENERADOR_IDENTIFICADORES,
    RELOJ,
    EJECUTOR_IDEMPOTENTE,
    EjecutorIdempotente,
    GeneradorIdentificadores,
    Reloj,
} from '../../comun/aplicacion';
import { GeneradorUuidV7, RelojSistema } from '../../comun/infraestructura';
import {
    EmpleadoTypeOrmEntity,
    RestriccionOperativaTypeOrmEntity,
    IndisponibilidadTypeOrmEntity,
    CuadrillaTypeOrmEntity,
    RepositorioEmpleadosTypeOrm,
    RepositorioRestriccionesOperativasTypeOrm,
    RepositorioIndisponibilidadesTypeOrm,
    RepositorioCuadrillasTypeOrm,
    ConsultaEmpleadosTypeOrm,
    ConsultaNovedadesTypeOrm,
    ConsultaCuadrillasTypeOrm,
} from './infraestructura/persistencia';
import {
    AdaptadorVerificadorCupo,
    AdaptadorValidadorArchivo,
    AdaptadorCoordinadorAcceso,
    AdaptadorVerificadorEmpleadoPublico,
} from './infraestructura/adaptadores';
import {
    REPOSITORIO_EMPLEADOS,
    REPOSITORIO_RESTRICCIONES_OPERATIVAS,
    REPOSITORIO_INDISPONIBILIDADES,
    REPOSITORIO_CUADRILLAS,
    RepositorioEmpleados,
    RepositorioRestriccionesOperativas,
    RepositorioIndisponibilidades,
    RepositorioCuadrillas,
} from './dominio/repositorios';
import {
    CONSULTA_EMPLEADOS,
    CONSULTA_NOVEDADES,
    CONSULTA_CUADRILLAS,
    VERIFICADOR_CUPO_EMPLEADOS,
    VALIDADOR_ARCHIVO_PRIVADO,
    COORDINADOR_ACCESO_EMPLEADO,
    VERIFICADOR_EMPLEADO_PUBLICO,
    ConsultaEmpleados,
    ConsultaNovedades,
    ConsultaCuadrillas,
    VerificadorCupoEmpleados,
    ValidadorArchivoPrivado,
    CoordinadorAccesoEmpleado,
} from './aplicacion/puertos';
import {
    RegistrarEmpleadoCasoDeUso,
    ModificarEmpleadoCasoDeUso,
    InactivarEmpleadoCasoDeUso,
    ReactivarEmpleadoCasoDeUso,
    HabilitarAccesoEmpleadoCasoDeUso,
    RevocarAccesoEmpleadoCasoDeUso,
    RegistrarRestriccionCasoDeUso,
    ModificarRestriccionCasoDeUso,
    AnularRestriccionCasoDeUso,
    RegistrarIndisponibilidadCasoDeUso,
    ModificarIndisponibilidadCasoDeUso,
    AnularIndisponibilidadCasoDeUso,
    CrearCuadrillaCasoDeUso,
    ModificarCuadrillaCasoDeUso,
    InactivarCuadrillaCasoDeUso,
    ReactivarCuadrillaCasoDeUso,
    IncorporarIntegranteCuadrillaCasoDeUso,
    RetirarIntegranteCuadrillaCasoDeUso,
    DesignarLiderCuadrillaCasoDeUso,
    RetirarLiderCuadrillaCasoDeUso,
    ReasignarResponsableCuadrillaCasoDeUso,
} from './aplicacion/comandos';
import {
    ConsultarEmpleadoCasoDeUso,
    ListarEmpleadosCasoDeUso,
    ConsultarNovedadesEmpleadoCasoDeUso,
    ListarCuadrillasCasoDeUso,
    ConsultarCuadrillaCasoDeUso,
    ConsultarComposicionCuadrillaCasoDeUso,
} from './aplicacion/consultas';
import { ControladorEmpleados, ControladorNovedadesPersonal, ControladorCuadrillas } from './presentacion/controladores';

@Module({
    controllers: [ControladorEmpleados, ControladorNovedadesPersonal, ControladorCuadrillas],
    providers: [
        // Común / Utilidades
        {
            provide: GENERADOR_IDENTIFICADORES,
            useClass: GeneradorUuidV7,
        },
        {
            provide: RELOJ,
            useClass: RelojSistema,
        },

        // Persistencia
        {
            provide: REPOSITORIO_EMPLEADOS,
            useFactory: (dataSource: DataSource) =>
                new RepositorioEmpleadosTypeOrm(dataSource.getRepository(EmpleadoTypeOrmEntity)),
            inject: [DataSource],
        },
        {
            provide: REPOSITORIO_RESTRICCIONES_OPERATIVAS,
            useFactory: (dataSource: DataSource) =>
                new RepositorioRestriccionesOperativasTypeOrm(dataSource.getRepository(RestriccionOperativaTypeOrmEntity)),
            inject: [DataSource],
        },
        {
            provide: REPOSITORIO_INDISPONIBILIDADES,
            useFactory: (dataSource: DataSource) =>
                new RepositorioIndisponibilidadesTypeOrm(dataSource.getRepository(IndisponibilidadTypeOrmEntity)),
            inject: [DataSource],
        },
        {
            provide: REPOSITORIO_CUADRILLAS,
            useFactory: (dataSource: DataSource) =>
                new RepositorioCuadrillasTypeOrm(dataSource.getRepository(CuadrillaTypeOrmEntity)),
            inject: [DataSource],
        },
        {
            provide: CONSULTA_EMPLEADOS,
            useFactory: (dataSource: DataSource) => new ConsultaEmpleadosTypeOrm(dataSource.getRepository(EmpleadoTypeOrmEntity)),
            inject: [DataSource],
        },
        {
            provide: CONSULTA_NOVEDADES,
            useFactory: (dataSource: DataSource) =>
                new ConsultaNovedadesTypeOrm(
                    dataSource.getRepository(RestriccionOperativaTypeOrmEntity),
                    dataSource.getRepository(IndisponibilidadTypeOrmEntity),
                ),
            inject: [DataSource],
        },
        {
            provide: CONSULTA_CUADRILLAS,
            useFactory: (dataSource: DataSource) =>
                new ConsultaCuadrillasTypeOrm(
                    dataSource.getRepository(CuadrillaTypeOrmEntity),
                    dataSource.getRepository(EmpleadoTypeOrmEntity),
                ),
            inject: [DataSource],
        },

        // Adaptadores
        {
            provide: VERIFICADOR_CUPO_EMPLEADOS,
            useFactory: () => new AdaptadorVerificadorCupo(),
        },
        {
            provide: VALIDADOR_ARCHIVO_PRIVADO,
            useFactory: () => new AdaptadorValidadorArchivo(),
        },
        {
            provide: COORDINADOR_ACCESO_EMPLEADO,
            useFactory: () => new AdaptadorCoordinadorAcceso(),
        },
        {
            provide: VERIFICADOR_EMPLEADO_PUBLICO,
            useFactory: (repo: RepositorioEmpleados) => new AdaptadorVerificadorEmpleadoPublico(repo),
            inject: [REPOSITORIO_EMPLEADOS],
        },

        // Casos de uso de Comandos - Empleados
        {
            provide: RegistrarEmpleadoCasoDeUso,
            useFactory: (
                repo: RepositorioEmpleados,
                cupo: VerificadorCupoEmpleados,
                gen: GeneradorIdentificadores,
                reloj: Reloj,
            ) => new RegistrarEmpleadoCasoDeUso(repo, cupo, gen, reloj),
            inject: [REPOSITORIO_EMPLEADOS, VERIFICADOR_CUPO_EMPLEADOS, GENERADOR_IDENTIFICADORES, RELOJ],
        },
        {
            provide: ModificarEmpleadoCasoDeUso,
            useFactory: (repo: RepositorioEmpleados) => new ModificarEmpleadoCasoDeUso(repo),
            inject: [REPOSITORIO_EMPLEADOS],
        },
        {
            provide: InactivarEmpleadoCasoDeUso,
            useFactory: (repo: RepositorioEmpleados, coord: CoordinadorAccesoEmpleado, ut: UnidadTransaccional) =>
                new InactivarEmpleadoCasoDeUso(repo, coord, ut),
            inject: [REPOSITORIO_EMPLEADOS, COORDINADOR_ACCESO_EMPLEADO, UNIDAD_TRANSACCIONAL],
        },
        {
            provide: ReactivarEmpleadoCasoDeUso,
            useFactory: (repo: RepositorioEmpleados, cupo: VerificadorCupoEmpleados) =>
                new ReactivarEmpleadoCasoDeUso(repo, cupo),
            inject: [REPOSITORIO_EMPLEADOS, VERIFICADOR_CUPO_EMPLEADOS],
        },
        {
            provide: HabilitarAccesoEmpleadoCasoDeUso,
            useFactory: (repo: RepositorioEmpleados, coord: CoordinadorAccesoEmpleado) =>
                new HabilitarAccesoEmpleadoCasoDeUso(repo, coord),
            inject: [REPOSITORIO_EMPLEADOS, COORDINADOR_ACCESO_EMPLEADO],
        },
        {
            provide: RevocarAccesoEmpleadoCasoDeUso,
            useFactory: (repo: RepositorioEmpleados, coord: CoordinadorAccesoEmpleado) =>
                new RevocarAccesoEmpleadoCasoDeUso(repo, coord),
            inject: [REPOSITORIO_EMPLEADOS, COORDINADOR_ACCESO_EMPLEADO],
        },
        {
            provide: RegistrarRestriccionCasoDeUso,
            useFactory: (
                repoEmpleados: RepositorioEmpleados,
                repoRestricciones: RepositorioRestriccionesOperativas,
                gen: GeneradorIdentificadores,
            ) => new RegistrarRestriccionCasoDeUso(repoEmpleados, repoRestricciones, gen),
            inject: [REPOSITORIO_EMPLEADOS, REPOSITORIO_RESTRICCIONES_OPERATIVAS, GENERADOR_IDENTIFICADORES],
        },
        {
            provide: ModificarRestriccionCasoDeUso,
            useFactory: (repo: RepositorioRestriccionesOperativas) => new ModificarRestriccionCasoDeUso(repo),
            inject: [REPOSITORIO_RESTRICCIONES_OPERATIVAS],
        },
        {
            provide: AnularRestriccionCasoDeUso,
            useFactory: (repo: RepositorioRestriccionesOperativas) => new AnularRestriccionCasoDeUso(repo),
            inject: [REPOSITORIO_RESTRICCIONES_OPERATIVAS],
        },
        {
            provide: RegistrarIndisponibilidadCasoDeUso,
            useFactory: (
                repoEmpleados: RepositorioEmpleados,
                repoIndisponibilidades: RepositorioIndisponibilidades,
                validadorArc: ValidadorArchivoPrivado,
                gen: GeneradorIdentificadores,
            ) => new RegistrarIndisponibilidadCasoDeUso(repoEmpleados, repoIndisponibilidades, validadorArc, gen),
            inject: [REPOSITORIO_EMPLEADOS, REPOSITORIO_INDISPONIBILIDADES, VALIDADOR_ARCHIVO_PRIVADO, GENERADOR_IDENTIFICADORES],
        },
        {
            provide: ModificarIndisponibilidadCasoDeUso,
            useFactory: (repo: RepositorioIndisponibilidades, validadorArc: ValidadorArchivoPrivado) =>
                new ModificarIndisponibilidadCasoDeUso(repo, validadorArc),
            inject: [REPOSITORIO_INDISPONIBILIDADES, VALIDADOR_ARCHIVO_PRIVADO],
        },
        {
            provide: AnularIndisponibilidadCasoDeUso,
            useFactory: (repo: RepositorioIndisponibilidades) => new AnularIndisponibilidadCasoDeUso(repo),
            inject: [REPOSITORIO_INDISPONIBILIDADES],
        },

        // Casos de uso de Comandos - Cuadrillas
        {
            provide: CrearCuadrillaCasoDeUso,
            useFactory: (
                repo: RepositorioCuadrillas,
                gen: GeneradorIdentificadores,
                reloj: Reloj,
                ejecutor?: EjecutorIdempotente,
            ) => new CrearCuadrillaCasoDeUso(repo, gen, reloj, ejecutor),
            inject: [REPOSITORIO_CUADRILLAS, GENERADOR_IDENTIFICADORES, RELOJ, { token: EJECUTOR_IDEMPOTENTE, optional: true }],
        },
        {
            provide: ModificarCuadrillaCasoDeUso,
            useFactory: (repo: RepositorioCuadrillas, reloj: Reloj) => new ModificarCuadrillaCasoDeUso(repo, reloj),
            inject: [REPOSITORIO_CUADRILLAS, RELOJ],
        },
        {
            provide: InactivarCuadrillaCasoDeUso,
            useFactory: (repo: RepositorioCuadrillas, reloj: Reloj) => new InactivarCuadrillaCasoDeUso(repo, reloj),
            inject: [REPOSITORIO_CUADRILLAS, RELOJ],
        },
        {
            provide: ReactivarCuadrillaCasoDeUso,
            useFactory: (repo: RepositorioCuadrillas, reloj: Reloj) => new ReactivarCuadrillaCasoDeUso(repo, reloj),
            inject: [REPOSITORIO_CUADRILLAS, RELOJ],
        },
        {
            provide: IncorporarIntegranteCuadrillaCasoDeUso,
            useFactory: (repoCuadrillas: RepositorioCuadrillas, repoEmpleados: RepositorioEmpleados) =>
                new IncorporarIntegranteCuadrillaCasoDeUso(repoCuadrillas, repoEmpleados),
            inject: [REPOSITORIO_CUADRILLAS, REPOSITORIO_EMPLEADOS],
        },
        {
            provide: RetirarIntegranteCuadrillaCasoDeUso,
            useFactory: (repo: RepositorioCuadrillas) => new RetirarIntegranteCuadrillaCasoDeUso(repo),
            inject: [REPOSITORIO_CUADRILLAS],
        },
        {
            provide: DesignarLiderCuadrillaCasoDeUso,
            useFactory: (repo: RepositorioCuadrillas) => new DesignarLiderCuadrillaCasoDeUso(repo),
            inject: [REPOSITORIO_CUADRILLAS],
        },
        {
            provide: RetirarLiderCuadrillaCasoDeUso,
            useFactory: (repo: RepositorioCuadrillas) => new RetirarLiderCuadrillaCasoDeUso(repo),
            inject: [REPOSITORIO_CUADRILLAS],
        },
        {
            provide: ReasignarResponsableCuadrillaCasoDeUso,
            useFactory: (repoCuadrillas: RepositorioCuadrillas, repoEmpleados: RepositorioEmpleados) =>
                new ReasignarResponsableCuadrillaCasoDeUso(repoCuadrillas, repoEmpleados),
            inject: [REPOSITORIO_CUADRILLAS, REPOSITORIO_EMPLEADOS],
        },

        // Casos de uso de Consultas
        {
            provide: ConsultarEmpleadoCasoDeUso,
            useFactory: (consulta: ConsultaEmpleados) => new ConsultarEmpleadoCasoDeUso(consulta),
            inject: [CONSULTA_EMPLEADOS],
        },
        {
            provide: ListarEmpleadosCasoDeUso,
            useFactory: (consulta: ConsultaEmpleados) => new ListarEmpleadosCasoDeUso(consulta),
            inject: [CONSULTA_EMPLEADOS],
        },
        {
            provide: ConsultarNovedadesEmpleadoCasoDeUso,
            useFactory: (repo: RepositorioEmpleados, consulta: ConsultaNovedades) =>
                new ConsultarNovedadesEmpleadoCasoDeUso(repo, consulta),
            inject: [REPOSITORIO_EMPLEADOS, CONSULTA_NOVEDADES],
        },
        {
            provide: ListarCuadrillasCasoDeUso,
            useFactory: (consulta: ConsultaCuadrillas) => new ListarCuadrillasCasoDeUso(consulta),
            inject: [CONSULTA_CUADRILLAS],
        },
        {
            provide: ConsultarCuadrillaCasoDeUso,
            useFactory: (consulta: ConsultaCuadrillas) => new ConsultarCuadrillaCasoDeUso(consulta),
            inject: [CONSULTA_CUADRILLAS],
        },
        {
            provide: ConsultarComposicionCuadrillaCasoDeUso,
            useFactory: (consulta: ConsultaCuadrillas) => new ConsultarComposicionCuadrillaCasoDeUso(consulta),
            inject: [CONSULTA_CUADRILLAS],
        },
    ],
    exports: [
        VERIFICADOR_EMPLEADO_PUBLICO,
        RegistrarEmpleadoCasoDeUso,
        ModificarEmpleadoCasoDeUso,
        InactivarEmpleadoCasoDeUso,
        ReactivarEmpleadoCasoDeUso,
        ConsultarEmpleadoCasoDeUso,
        ListarEmpleadosCasoDeUso,
        CrearCuadrillaCasoDeUso,
        ModificarCuadrillaCasoDeUso,
        InactivarCuadrillaCasoDeUso,
        ReactivarCuadrillaCasoDeUso,
        IncorporarIntegranteCuadrillaCasoDeUso,
        RetirarIntegranteCuadrillaCasoDeUso,
        DesignarLiderCuadrillaCasoDeUso,
        RetirarLiderCuadrillaCasoDeUso,
        ReasignarResponsableCuadrillaCasoDeUso,
        ListarCuadrillasCasoDeUso,
        ConsultarCuadrillaCasoDeUso,
        ConsultarComposicionCuadrillaCasoDeUso,
    ],
})
export class PersonalModule {}
