import { tag } from '@brasil-fiscal/core';
import { isTimeoutError, MDFeDeps, tpAmbDe } from '@mdfe/application/deps';
import { StatusServicoResult } from '@mdfe/core/types';
import { parseRetConsStatServMDFe } from '@mdfe/infra/sefaz/retornos';
import { buildSoapEnvelope, soapAction } from '@mdfe/infra/sefaz/soap';
import { getMDFeUrl } from '@mdfe/shared/constants/mdfe-urls';
import { MDFeTimeoutError } from '@mdfe/shared/errors/MDFeTimeoutError';
import { MDFE_NAMESPACE, MDFE_VERSAO } from '@mdfe/shared/namespace';

export class StatusServicoMDFeUseCase {
  constructor(private readonly deps: MDFeDeps) {}

  async execute(): Promise<StatusServicoResult> {
    const cert = await this.deps.certificate.load();
    const consXml =
      `<consStatServMDFe xmlns="${MDFE_NAMESPACE}" versao="${MDFE_VERSAO}">` +
      tag('tpAmb', String(tpAmbDe(this.deps.ambiente))) +
      tag('xServ', 'STATUS') +
      '</consStatServMDFe>';

    const envelope = buildSoapEnvelope('MDFeStatusServico', consXml);
    const url = getMDFeUrl('MDFeStatusServico', this.deps.ambiente);

    let responseXml: string;
    try {
      const res = await this.deps.transport.send({
        url,
        soapAction: soapAction('MDFeStatusServico'),
        xml: envelope,
        pfx: cert.pfx,
        password: cert.password
      });
      responseXml = res.xml;
    } catch (error) {
      if (isTimeoutError(error)) {
        throw new MDFeTimeoutError(
          'MDFeStatusServico',
          error instanceof Error ? error.message : String(error)
        );
      }
      throw error;
    }

    const ret = parseRetConsStatServMDFe(responseXml);
    const tempoMedio =
      ret.tMed !== undefined && ret.tMed !== '' ? Number.parseInt(ret.tMed, 10) : undefined;

    return {
      online: ret.cStat === '107',
      codigoStatus: ret.cStat,
      motivo: ret.xMotivo,
      versaoAplicativo: ret.verAplic,
      codigoUf: ret.cUF,
      dataHoraRecebimento: ret.dhRecbto ? new Date(ret.dhRecbto) : undefined,
      tempoMedio: tempoMedio !== undefined && !Number.isNaN(tempoMedio) ? tempoMedio : undefined,
      observacao: ret.xObs
    };
  }
}
