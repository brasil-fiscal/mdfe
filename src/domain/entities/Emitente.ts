export type EmitenteEnderecoProps = {
  readonly logradouro: string;
  readonly numero: string;
  readonly complemento?: string;
  readonly bairro: string;
  readonly codigoMunicipio: string;
  readonly municipio: string;
  readonly uf: string;
  readonly cep: string;
  readonly telefone?: string;
  readonly email?: string;
};

export type EmitenteProps = {
  readonly cnpj?: string;
  readonly cpf?: string;
  readonly inscricaoEstadual: string;
  readonly nome: string;
  readonly nomeFantasia?: string;
  readonly endereco: EmitenteEnderecoProps;
};
