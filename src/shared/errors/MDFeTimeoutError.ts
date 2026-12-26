import { MDFeError } from './MDFeError';

export class MDFeTimeoutError extends MDFeError {
  public readonly operacao: string;

  constructor(operacao: string, cause?: string) {
    const suffix = cause ? `: ${cause}` : '';
    super(`Timeout na comunicacao com a SVRS (${operacao})${suffix}`, 'MDFE_TIMEOUT_ERROR');
    this.name = 'MDFeTimeoutError';
    this.operacao = operacao;
  }
}
