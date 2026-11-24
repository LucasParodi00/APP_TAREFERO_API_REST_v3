import { IdentificadorUuid } from '../../../../comun/dominio';
import { OrigenAlcanceCampana } from '../enumeraciones';

export interface PropiedadesAlcanceCampana {
    id: IdentificadorUuid;
    campanaId: IdentificadorUuid;
    loteId: IdentificadorUuid;
    implantacionId?: IdentificadorUuid | null;
    origen: OrigenAlcanceCampana;
    creadoEn?: Date;
}

export class AlcanceCampana {
    private readonly _id: IdentificadorUuid;
    private readonly _campanaId: IdentificadorUuid;
    private readonly _loteId: IdentificadorUuid;
    private readonly _implantacionId: IdentificadorUuid | null;
    private readonly _origen: OrigenAlcanceCampana;
    private readonly _creadoEn: Date;

    private constructor(props: PropiedadesAlcanceCampana) {
        this._id = props.id;
        this._campanaId = props.campanaId;
        this._loteId = props.loteId;
        this._implantacionId = props.implantacionId ?? null;
        this._origen = props.origen;
        this._creadoEn = props.creadoEn ?? new Date();
    }

    public static crear(props: PropiedadesAlcanceCampana): AlcanceCampana {
        return new AlcanceCampana(props);
    }

    public static reconstituir(props: PropiedadesAlcanceCampana): AlcanceCampana {
        return new AlcanceCampana(props);
    }

    public get id(): IdentificadorUuid {
        return this._id;
    }

    public get campanaId(): IdentificadorUuid {
        return this._campanaId;
    }

    public get loteId(): IdentificadorUuid {
        return this._loteId;
    }

    public get implantacionId(): IdentificadorUuid | null {
        return this._implantacionId;
    }

    public get origen(): OrigenAlcanceCampana {
        return this._origen;
    }

    public get creadoEn(): Date {
        return this._creadoEn;
    }
}
