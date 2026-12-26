import { CondutorProps } from './Condutor';

export type TipoRodado = '01' | '02' | '03' | '04' | '05' | '06';
export type TipoCarroceria = '00' | '01' | '02' | '03' | '04' | '05';
export type TipoProprietario = '0' | '1' | '2';

export type CiotProps = {
  readonly ciot: string;
  readonly cnpj?: string;
  readonly cpf?: string;
};

export type DispositivoValePedagioProps = {
  readonly cnpjFornecedor: string;
  readonly cnpjPagador?: string;
  readonly cpfPagador?: string;
  readonly numeroCompra: string;
  readonly valor: number;
  readonly tipoValePedagio?: string;
};

export type ValePedagioProps = {
  readonly dispositivos: readonly DispositivoValePedagioProps[];
  readonly categoriaCombVeic?: string;
};

export type ContratanteProps = {
  readonly nome?: string;
  readonly cnpj?: string;
  readonly cpf?: string;
  readonly idEstrangeiro?: string;
  readonly numeroContrato?: string;
  readonly valorContratoGlobal?: number;
};

export type ComponentePagamentoProps = {
  readonly tipo: string;
  readonly valor: number;
  readonly descricao?: string;
};

export type ParcelaPagamentoProps = {
  readonly numeroParcela: number;
  readonly dataVencimento: Date | string;
  readonly valorParcela: number;
};

export type DadosBancariosProps = {
  readonly pix?: string;
  readonly cnpjIpef?: string;
  readonly codigoBanco?: string;
  readonly codigoAgencia?: string;
};

export type InformacaoPagamentoProps = {
  readonly nome?: string;
  readonly cnpj?: string;
  readonly cpf?: string;
  readonly idEstrangeiro?: string;
  readonly componentes: readonly ComponentePagamentoProps[];
  readonly valorContrato: number;
  readonly indAltoDesempenho?: boolean;
  readonly indicadorPagamento: 0 | 1;
  readonly valorAdiantamento?: number;
  readonly indAntecipaAdiantamento?: boolean;
  readonly parcelas?: readonly ParcelaPagamentoProps[];
  readonly tipoAntecipacao?: '0' | '1' | '2';
  readonly dadosBancarios: DadosBancariosProps;
};

export type InfAnttProps = {
  readonly rntrc?: string;
  readonly ciots?: readonly CiotProps[];
  readonly valePedagio?: ValePedagioProps;
  readonly contratantes?: readonly ContratanteProps[];
  readonly pagamentos?: readonly InformacaoPagamentoProps[];
};

export type ProprietarioVeiculoProps = {
  readonly cnpj?: string;
  readonly cpf?: string;
  readonly rntrc: string;
  readonly nome: string;
  readonly inscricaoEstadual?: string;
  readonly uf?: string;
  readonly tipoProprietario: TipoProprietario;
};

export type VeiculoReboqueProps = {
  readonly codigoInterno?: string;
  readonly placa: string;
  readonly renavam?: string;
  readonly tara: number;
  readonly capKg: number;
  readonly capM3?: number;
  readonly proprietario?: ProprietarioVeiculoProps;
  readonly tipoCarroceria?: TipoCarroceria | string;
  readonly uf?: string;
};

export type RodoviarioProps = {
  readonly codigoInterno?: string;
  readonly placa: string;
  readonly renavam?: string;
  readonly tara: number;
  readonly capKg?: number;
  readonly capM3?: number;
  readonly proprietario?: ProprietarioVeiculoProps;
  readonly condutores: readonly CondutorProps[];
  readonly tipoRodado?: TipoRodado | string;
  readonly tipoCarroceria?: TipoCarroceria | string;
  readonly ufVeiculo?: string;
  readonly reboques?: readonly VeiculoReboqueProps[];
  readonly infANTT?: InfAnttProps;
  readonly codigoAgendamentoPorto?: string;
  readonly lacres?: readonly string[];
};
