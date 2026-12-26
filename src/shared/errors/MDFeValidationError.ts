import { MDFeError } from './MDFeError';

export type CampoInvalido = {
  readonly campo: string;
  readonly mensagem: string;
};

export class MDFeValidationError extends MDFeError {
  public readonly campos: readonly CampoInvalido[];

  constructor(campos: readonly CampoInvalido[], message?: string) {
    const resumo =
      message ??
      `Dados do MDF-e invalidos: ${campos.map((c) => `${c.campo} (${c.mensagem})`).join('; ')}`;
    super(resumo, 'MDFE_VALIDATION_ERROR');
    this.name = 'MDFeValidationError';
    this.campos = campos;
  }
}
