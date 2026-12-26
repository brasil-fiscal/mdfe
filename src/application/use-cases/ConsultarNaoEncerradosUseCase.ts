import { tag } from '@brasil-fiscal/core';
import { isTimeoutError, MDFeDeps, tpAmbDe } from '@mdfe/application/deps';
import { NaoEncerradosResult } from '@mdfe/core/types';
import { parseRetConsMDFeNaoEnc } from '@mdfe/infra/sefaz/retornos';
import { buildSoapEnvelope, soapAction } from '@mdfe/infra/sefaz/soap';
import { getMDFeUrl } from '@mdfe/shared/constants/mdfe-urls';
import { MDFeTimeoutError } from '@mdfe/shared/errors/MDFeTimeoutError';
import { MDFeValidationError } from '@mdfe/shared/errors/MDFeValidationError';
import { onlyDigits } from '@mdfe/shared/helpers/normalizacao';
import { MDFE_NAMESPACE, MDFE_VERSAO } from '@mdfe/shared/namespace';

/**
 * Consulta MDF-es autorizados e ainda nao encerrados para um CNPJ ou CPF (MDFeConsNaoEnc).
 * Essencial para diagnosticar e destravar rejeicoes 610, 611 e 686.
 */
export class ConsultarNaoEncerradosUseCase {
  constructor(private readonly deps: MDFeDeps) {}

  async execute(documento: string): Promise<NaoEncerradosResult> {
    const digits = onlyDigits(documento);
    if (digits.length !== 14 && digits.length !== 11) {
      throw new MDFeValidationError([
        { campo: 'documento', mensagem: 'Informe CNPJ (14 digitos) ou CPF (11 digitos)' }
      ]);
    }

    const docTag = digits.length === 14 ? tag('CNPJ', digits) : tag('CPF', digits);
    const cert = await this.deps.certificate.load();
    const consXml =
      `<consMDFeNaoEnc xmlns="${MDFE_NAMESPACE}" versao="${MDFE_VERSAO}">` +
      tag('tpAmb', String(tpAmbDe(this.deps.ambiente))) +
      tag('xServ', 'CONSULTAR NÃO ENCERRADOS') +
      docTag +
      '</consMDFeNaoEnc>';

    const envelope = buildSoapEnvelope('MDFeConsNaoEnc', consXml);
    const url = getMDFeUrl('MDFeConsNaoEnc', this.deps.ambiente);

    let responseXml: string;
    try {
      const res = await this.deps.transport.send({
        url,
        soapAction: soapAction('MDFeConsNaoEnc'),
        xml: envelope,
        pfx: cert.pfx,
        password: cert.password
      });
      responseXml = res.xml;
    } catch (error) {
      if (isTimeoutError(error)) {
        throw new MDFeTimeoutError(
          'MDFeConsNaoEnc',
          error instanceof Error ? error.message : String(error)
        );
      }
      throw error;
    }

    const ret = parseRetConsMDFeNaoEnc(responseXml);
    return {
      codigoStatus: ret.cStat,
      motivo: ret.xMotivo,
      versaoAplicativo: ret.verAplic,
      codigoUf: ret.cUF,
      documentos: ret.documentos
    };
  }
}
