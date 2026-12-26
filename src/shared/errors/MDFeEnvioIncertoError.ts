import { MDFeError } from './MDFeError';

/**
 * Lancado quando a transmissao falha apos o envio (ex: timeout/queda de rede)
 * e nao ha certeza se a SVRS autorizou o MDF-e. O chamador deve consultar a chave.
 */
export class MDFeEnvioIncertoError extends MDFeError {
  public readonly chaveAcesso: string;

  constructor(chaveAcesso: string, cause?: string) {
    const suffix = cause ? `: ${cause}` : '';
    super(
      `Retorno incerto no envio do MDF-e ${chaveAcesso}. Consulte a chave antes de reenviar${suffix}`,
      'MDFE_ENVIO_INCERTO'
    );
    this.name = 'MDFeEnvioIncertoError';
    this.chaveAcesso = chaveAcesso;
  }
}
