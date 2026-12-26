import { tag } from '@brasil-fiscal/core';
import { isTimeoutError, MDFeDeps, tpAmbDe } from '@mdfe/application/deps';
import { ConsultaResult } from '@mdfe/core/types';
import { parseRetConsSitMDFe } from '@mdfe/infra/sefaz/retornos';
import { buildSoapEnvelope, soapAction } from '@mdfe/infra/sefaz/soap';
import { getMDFeUrl } from '@mdfe/shared/constants/mdfe-urls';
import { MDFeTimeoutError } from '@mdfe/shared/errors/MDFeTimeoutError';
import { MDFeValidationError } from '@mdfe/shared/errors/MDFeValidationError';
import { onlyDigits } from '@mdfe/shared/helpers/normalizacao';
import { MDFE_NAMESPACE, MDFE_VERSAO } from '@mdfe/shared/namespace';

export class ConsultarMDFeUseCase {
  constructor(private readonly deps: MDFeDeps) {}

  async execute(chaveAcesso: string): Promise<ConsultaResult> {
    const chMDFe = onlyDigits(chaveAcesso);
    if (chMDFe.length !== 44) {
      throw new MDFeValidationError([
        { campo: 'chaveAcesso', mensagem: 'Chave de acesso deve ter 44 digitos' }
      ]);
    }

    const cert = await this.deps.certificate.load();
    const consXml =
      `<consSitMDFe xmlns="${MDFE_NAMESPACE}" versao="${MDFE_VERSAO}">` +
      tag('tpAmb', String(tpAmbDe(this.deps.ambiente))) +
      tag('xServ', 'CONSULTAR') +
      tag('chMDFe', chMDFe) +
      '</consSitMDFe>';

    const envelope = buildSoapEnvelope('MDFeConsulta', consXml);
    const url = getMDFeUrl('MDFeConsulta', this.deps.ambiente);

    let responseXml: string;
    try {
      const res = await this.deps.transport.send({
        url,
        soapAction: soapAction('MDFeConsulta'),
        xml: envelope,
        pfx: cert.pfx,
        password: cert.password
      });
      responseXml = res.xml;
    } catch (error) {
      if (isTimeoutError(error)) {
        throw new MDFeTimeoutError(
          'MDFeConsulta',
          error instanceof Error ? error.message : String(error)
        );
      }
      throw error;
    }

    const ret = parseRetConsSitMDFe(responseXml);
    return {
      codigoStatus: ret.cStat,
      motivo: ret.xMotivo,
      autorizado: ret.cStat === '100',
      cancelado: ret.cStat === '101',
      encerrado: ret.cStat === '132',
      chaveAcesso: ret.chMDFe ?? chMDFe,
      protocolo: ret.nProt,
      dataAutorizacao: ret.dhRecbto ? new Date(ret.dhRecbto) : undefined,
      protMDFe: ret.protMDFe,
      eventos: ret.eventos
    };
  }
}
