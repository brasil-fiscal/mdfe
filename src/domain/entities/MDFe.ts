import { EmitenteProps } from './Emitente';
import { PercursoProps } from './Percurso';
import { MunicipioCarregamento, MunicipioDescarregamento } from './DocumentoVinculado';
import { RodoviarioProps } from './Rodoviario';
import {
  AutorizadoXmlProps,
  InformacoesAdicionaisProps,
  ProdutoPredominanteProps,
  ResponsavelTecnicoProps,
  SeguroProps,
  TotaisProps
} from './Complementos';

export type MDFeIdentificacao = {
  readonly ufInicio: string;
  readonly ufFim: string;
  readonly modal: 1 | 2 | 3 | 4;
  readonly serie: number;
  readonly numero: number;
  readonly dataEmissao?: Date | string;
  readonly tipoEmissao?: 1 | 2 | 3;
  readonly ambiente?: 1 | 2;
  readonly tipoEmitente: 1 | 2 | 3;
  readonly tipoTransportador?: 1 | 2 | 3;
  readonly codigoNumerico?: string;
  readonly versaoProcesso?: string;
  readonly dataHoraInicioViagem?: Date | string;
  readonly indCanalVerde?: boolean;
  readonly indCarregaPosterior?: boolean;
  readonly utcOffset?: string;
};

export type MDFeProps = {
  readonly identificacao: MDFeIdentificacao;
  readonly emitente: EmitenteProps;
  readonly rodoviario?: RodoviarioProps;
  readonly municipiosCarregamento: readonly MunicipioCarregamento[];
  readonly municipiosDescarregamento: readonly MunicipioDescarregamento[];
  readonly percurso?: readonly PercursoProps[];
  readonly seguros?: readonly SeguroProps[];
  readonly produtoPredominante?: ProdutoPredominanteProps;
  readonly totais?: TotaisProps;
  readonly lacres?: readonly string[];
  readonly autorizadosXml?: readonly AutorizadoXmlProps[];
  readonly informacoesAdicionais?: InformacoesAdicionaisProps;
  readonly informacoesComplementares?: string;
  readonly responsavelTecnico?: ResponsavelTecnicoProps;
};

export class MDFe {
  public readonly identificacao: MDFeIdentificacao;
  public readonly emitente: EmitenteProps;
  public readonly rodoviario?: RodoviarioProps;
  public readonly municipiosCarregamento: readonly MunicipioCarregamento[];
  public readonly municipiosDescarregamento: readonly MunicipioDescarregamento[];
  public readonly percurso?: readonly PercursoProps[];
  public readonly seguros?: readonly SeguroProps[];
  public readonly produtoPredominante?: ProdutoPredominanteProps;
  public readonly totais?: TotaisProps;
  public readonly lacres?: readonly string[];
  public readonly autorizadosXml?: readonly AutorizadoXmlProps[];
  public readonly informacoesAdicionais?: InformacoesAdicionaisProps;
  public readonly informacoesComplementares?: string;
  public readonly responsavelTecnico?: ResponsavelTecnicoProps;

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
    this.seguros = props.seguros;
    this.produtoPredominante = props.produtoPredominante;
    this.totais = props.totais;
    this.lacres = props.lacres;
    this.autorizadosXml = props.autorizadosXml;
    this.informacoesAdicionais = props.informacoesAdicionais;
    this.informacoesComplementares = props.informacoesComplementares;
    this.responsavelTecnico = props.responsavelTecnico;
  }
}
