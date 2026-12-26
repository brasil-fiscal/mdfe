import { SchemaValidationError, SefazRejectError } from '@brasil-fiscal/core';
import { isTimeoutError, MDFeDeps, tpAmbDe } from '@mdfe/application/deps';
import { EventoResult } from '@mdfe/core/types';
import { montarProcEventoMDFe } from '@mdfe/infra/sefaz/proc';
import { parseRetEventoMDFe } from '@mdfe/infra/sefaz/retornos';
import { buildSoapEnvelope, soapAction } from '@mdfe/infra/sefaz/soap';
import { signEventoMDFeXml } from '@mdfe/infra/xml/assinatura';
import { buildEventoMDFeXml } from '@mdfe/infra/xml/evento';
import { MDFeEventType } from '@mdfe/shared/constants/mdfe-eventos';
import { getMDFeUrl } from '@mdfe/shared/constants/mdfe-urls';
import { MDFeTimeoutError } from '@mdfe/shared/errors/MDFeTimeoutError';

const CSTAT_EVENTO_SUCESSO = new Set(['135', '136', '101', '132']);

export type EnviarEventoBaseInput = {
  readonly chaveAcesso: string;
  readonly cnpj?: string;
  readonly cpf?: string;
  readonly tipoEvento: MDFeEventType;
  readonly sequencia?: number;
  readonly dataEvento?: Date | string;
  readonly codigoOrgao?: string;
  readonly detEventoInnerXml: string;
  readonly utcOffset?: string;
};

export class EnviarEventoMDFeUseCase {
  constructor(private readonly deps: MDFeDeps) {}

  async execute(input: EnviarEventoBaseInput): Promise<EventoResult> {
    const built = buildEventoMDFeXml({
      chaveAcesso: input.chaveAcesso,
      cnpj: input.cnpj,
      cpf: input.cpf,
      tipoEvento: input.tipoEvento,
      sequencia: input.sequencia,
      dataEvento: input.dataEvento,
      ambiente: tpAmbDe(this.deps.ambiente),
      codigoOrgao: input.codigoOrgao,
      detEventoInnerXml: input.detEventoInnerXml,
      utcOffset: input.utcOffset
    });

    const cert = await this.deps.certificate.load();
    const eventoAssinado = signEventoMDFeXml(built.xml, cert, this.deps.xmlSigner);

    if (this.deps.schemaValidator) {
      const validation = this.deps.schemaValidator.validate(eventoAssinado);
      if (!validation.valid) {
        throw new SchemaValidationError(
          `XML de evento MDF-e invalido: ${validation.errors.map((e) => `${e.field}: ${e.message}`).join('; ')}`,
          validation.errors
        );
      }
    }

    const envelope = buildSoapEnvelope('MDFeRecepcaoEvento', eventoAssinado);
    const url = getMDFeUrl('MDFeRecepcaoEvento', this.deps.ambiente);

    let responseXml: string;
    try {
      const res = await this.deps.transport.send({
        url,
        soapAction: soapAction('MDFeRecepcaoEvento'),
        xml: envelope,
        pfx: cert.pfx,
        password: cert.password
      });
      responseXml = res.xml;
    } catch (error) {
      if (isTimeoutError(error)) {
        throw new MDFeTimeoutError(
          'MDFeRecepcaoEvento',
          error instanceof Error ? error.message : String(error)
        );
      }
      throw error;
    }

    const ret = parseRetEventoMDFe(responseXml);
    if (!CSTAT_EVENTO_SUCESSO.has(ret.cStat)) {
      throw new SefazRejectError(ret.cStat, ret.xMotivo);
    }

    return {
      sucesso: true,
      codigoStatus: ret.cStat,
      motivo: ret.xMotivo,
      protocolo: ret.nProt,
      dataRegistro: ret.dhRegEvento ? new Date(ret.dhRegEvento) : undefined,
      eventoXml: eventoAssinado,
      xmlProtocolado: montarProcEventoMDFe(eventoAssinado, ret.retEventoMDFe)
    };
  }
}
