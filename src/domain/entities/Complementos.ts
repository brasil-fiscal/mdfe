export type SeguroProps = {
  readonly responsavel: 1 | 2;
  readonly cnpjResponsavel?: string;
  readonly cpfResponsavel?: string;
  readonly seguradora?: {
    readonly nome: string;
    readonly cnpj: string;
  };
  readonly numeroApolice?: string;
  readonly numerosAverbacao?: readonly string[];
};

export type LocalLotacaoProps = {
  readonly cep?: string;
  readonly latitude?: string;
  readonly longitude?: string;
};

export type ProdutoPredominanteProps = {
  readonly tipoCarga: string;
  readonly descricao: string;
  readonly ean?: string;
  readonly ncm?: string;
  readonly localCarregamento?: LocalLotacaoProps;
  readonly localDescarregamento?: LocalLotacaoProps;
};

export type TotaisProps = {
  readonly quantidadeCTe?: number;
  readonly quantidadeNFe?: number;
  readonly quantidadeMDFe?: number;
  readonly valorCarga: number;
  readonly unidadeMedida?: '01' | '02';
  readonly pesoCarga: number;
};

export type InformacoesAdicionaisProps = {
  readonly fisco?: string;
  readonly complementares?: string;
};

export type ResponsavelTecnicoProps = {
  readonly cnpj: string;
  readonly contato: string;
  readonly email: string;
  readonly telefone: string;
  readonly idCsrt?: string;
  readonly hashCsrt?: string;
};

export type AutorizadoXmlProps = {
  readonly cnpj?: string;
  readonly cpf?: string;
};
