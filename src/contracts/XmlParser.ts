import { MDFeProps, InformacaoPagamentoProps } from '@mdfe/domain/entities';

export type ProtocoloMDFeParsed = {
  readonly ambiente: 1 | 2;
  readonly versaoAplicativo: string;
  readonly chaveAcesso: string;
  readonly dataRecebimento: Date;
  readonly numeroProtocolo: string;
  readonly digestValue?: string;
  readonly codigoStatus: string;
  readonly motivo: string;
};

export type SuplementarMDFeParsed = {
  readonly qrCode: string;
};

export type TotaisMDFeParsed = {
  readonly quantidadeCTe: number;
  readonly quantidadeNFe: number;
  readonly quantidadeMDFe: number;
  readonly valorCarga: number;
  readonly unidadeMedida: '01' | '02';
  readonly pesoCarga: number;
};

export type MDFeParsed = {
  readonly versao: string;
  readonly chaveAcesso: string;
  readonly mdfe: MDFeProps;
  readonly totais: TotaisMDFeParsed;
  readonly protocolo?: ProtocoloMDFeParsed;
  readonly suplementar?: SuplementarMDFeParsed;
  readonly codigoNumerico?: string;
  readonly digitoVerificador?: string;
  readonly processoEmissao?: string;
  readonly versaoProcesso?: string;
};

export type EventoIncluirDFeDocParsed = {
  readonly codigoMunicipioDescarregamento: string;
  readonly municipioDescarregamento: string;
  readonly chaveNFe: string;
};

export type EventoMDFeDetalheParsed = {
  readonly descricao: string;
  readonly numeroProtocolo?: string;
  readonly justificativa?: string;
  readonly dataEncerramento?: string;
  readonly codigoUf?: string;
  readonly codigoMunicipio?: string;
  readonly condutor?: {
    readonly nome: string;
    readonly cpf: string;
  };
  readonly codigoMunicipioCarregamento?: string;
  readonly municipioCarregamento?: string;
  readonly documentos?: readonly EventoIncluirDFeDocParsed[];
  readonly viagens?: {
    readonly quantidadeViagens: number;
    readonly numeroViagem: number;
  };
  readonly pagamentos?: readonly InformacaoPagamentoProps[];
};

export type EventoMDFeRetornoParsed = {
  readonly ambiente?: 1 | 2;
  readonly versaoAplicativo?: string;
  readonly codigoOrgao?: string;
  readonly codigoStatus: string;
  readonly motivo: string;
  readonly chaveAcesso?: string;
  readonly tipoEvento?: string;
  readonly descricaoEvento?: string;
  readonly sequencia?: number;
  readonly dataRegistro?: Date;
  readonly numeroProtocolo?: string;
};

export type EventoMDFeParsed = {
  readonly id?: string;
  readonly versao: string;
  readonly codigoOrgao: string;
  readonly ambiente: 1 | 2;
  readonly cnpj?: string;
  readonly cpf?: string;
  readonly chaveAcesso: string;
  readonly dataEvento: Date;
  readonly tipoEvento: string;
  readonly sequencia: number;
  readonly versaoEvento?: string;
  readonly detalhe: EventoMDFeDetalheParsed;
  readonly retorno?: EventoMDFeRetornoParsed;
};

export interface XmlParser {
  parseMDFe(xml: string): MDFeParsed;
  parseEvento(xml: string): EventoMDFeParsed;
}
