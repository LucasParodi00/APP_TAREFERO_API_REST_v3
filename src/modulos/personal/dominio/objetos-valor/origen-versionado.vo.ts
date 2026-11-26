export interface PropsOrigenVersionado {
    modulo: 'PER' | 'LAB' | 'COS';
    tipoHecho: string;
    idHecho: string;
    versionHecho: number;
}

export class OrigenVersionado {
    public readonly modulo: 'PER' | 'LAB' | 'COS';
    public readonly tipoHecho: string;
    public readonly idHecho: string;
    public readonly versionHecho: number;

    private constructor(props: PropsOrigenVersionado) {
        this.modulo = props.modulo;
        this.tipoHecho = props.tipoHecho;
        this.idHecho = props.idHecho;
        this.versionHecho = props.versionHecho;
        Object.freeze(this);
    }

    public static crear(props: PropsOrigenVersionado): OrigenVersionado {
        return new OrigenVersionado(props);
    }
}
