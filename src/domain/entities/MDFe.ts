import { EmitenteProps } from './Emitente';
import { CondutorProps } from './Condutor';
import { PercursoProps } from './Percurso';
import { MunicipioCarregamento, MunicipioDescarregamento } from './DocumentoVinculado';

export type MDFeIdentificacao = {
  readonly ufInicio: string;
  readonly ufFim: string;
  readonly modal: 1 | 2 | 3 | 4;
  readonly serie: number;
  readonly numero: number;
  readonly dataEmissao?: Date;
  readonly tipoEmissao?: 1 | 2 | 3;
  readonly ambiente?: 1 | 2;
  readonly tipoEmitente: 1 | 2 | 3;
  readonly tipoTransportador?: 1 | 2 | 3;
};

export type MDFeProps = {
  readonly identificacao: MDFeIdentificacao;
  readonly emitente: EmitenteProps;
  readonly rodoviario?: {
    readonly placa: string;
    readonly renavam?: string;
    readonly tara: number;
    readonly capKg?: number;
    readonly capM3?: number;
    readonly condutores: readonly CondutorProps[];
  };
  readonly municipiosCarregamento: readonly MunicipioCarregamento[];
  readonly municipiosDescarregamento: readonly MunicipioDescarregamento[];
  readonly percurso?: readonly PercursoProps[];
  readonly informacoesComplementares?: string;
};

export class MDFe {
  public readonly identificacao: MDFeIdentificacao;
  public readonly emitente: EmitenteProps;
  public readonly rodoviario?: MDFeProps['rodoviario'];
  public readonly municipiosCarregamento: readonly MunicipioCarregamento[];
  public readonly municipiosDescarregamento: readonly MunicipioDescarregamento[];
  public readonly percurso?: readonly PercursoProps[];
  public readonly informacoesComplementares?: string;

  constructor(props: MDFeProps) {
    this.identificacao = {
      ...props.identificacao,
      dataEmissao: props.identificacao.dataEmissao ?? new Date(),
      tipoEmissao: props.identificacao.tipoEmissao ?? 1
    };
    this.emitente = props.emitente;
    this.rodoviario = props.rodoviario;
    this.municipiosCarregamento = props.municipiosCarregamento;
    this.municipiosDescarregamento = props.municipiosDescarregamento;
    this.percurso = props.percurso;
    this.informacoesComplementares = props.informacoesComplementares;
  }
}
