import { SchemaValidationError, SefazRejectError } from '@brasil-fiscal/core';
import { isTimeoutError, MDFeDeps } from '@mdfe/application/deps';
import { MDFeBuildOptions } from '@mdfe/contracts/XmlBuilder';
import { TransmitResult } from '@mdfe/core/types';
import { MDFe, MDFeProps } from '@mdfe/domain/entities';
import { montarMDFeProc } from '@mdfe/infra/sefaz/proc';
import { parseRetMDFe } from '@mdfe/infra/sefaz/retornos';
import { buildSoapEnvelope, soapAction } from '@mdfe/infra/sefaz/soap';
import { getMDFeUrl } from '@mdfe/shared/constants/mdfe-urls';
import { MDFeEnvioIncertoError } from '@mdfe/shared/errors/MDFeEnvioIncertoError';
import { gzipBase64 } from '@mdfe/shared/helpers/compressao';
import { AssinarMDFeUseCase } from './AssinarMDFeUseCase';
import { GerarXmlMDFeUseCase } from './GerarXmlMDFeUseCase';

function extrairChaveXml(xml: string): string {
  const match = xml.match(/<infMDFe\b[^>]*Id="MDFe(\d{44})"/);
  return match ? match[1] : '';
}

export class EmitirMDFeUseCase {
  constructor(private readonly deps: MDFeDeps) {}

  async execute(input: MDFe | MDFeProps, options?: MDFeBuildOptions): Promise<TransmitResult> {
    const built = new GerarXmlMDFeUseCase(this.deps).execute(input, options);
    const xmlAssinado = await new AssinarMDFeUseCase(this.deps).execute(built.xml);
    return this.transmitirXmlAssinado(xmlAssinado, built.chaveAcesso);
  }

  async transmitirXmlAssinado(
    xmlAssinado: string,
    chaveOverride?: string
  ): Promise<TransmitResult> {
    if (this.deps.schemaValidator) {
      const validation = this.deps.schemaValidator.validate(xmlAssinado);
      if (!validation.valid) {
        throw new SchemaValidationError(
          `XML MDF-e invalido: ${validation.errors.map((e) => `${e.field}: ${e.message}`).join('; ')}`,
          validation.errors
        );
      }
    }

    const chaveAcesso = chaveOverride ?? extrairChaveXml(xmlAssinado);
    const cert = await this.deps.certificate.load();
    const payload = gzipBase64(xmlAssinado);
    const envelope = buildSoapEnvelope('MDFeRecepcaoSinc', payload);
    const url = getMDFeUrl('MDFeRecepcaoSinc', this.deps.ambiente);

    let responseXml: string;
    try {
      const res = await this.deps.transport.send({
        url,
        soapAction: soapAction('MDFeRecepcaoSinc'),
        xml: envelope,
        pfx: cert.pfx,
        password: cert.password
      });
      responseXml = res.xml;
    } catch (error) {
      if (isTimeoutError(error)) {
        throw new MDFeEnvioIncertoError(
          chaveAcesso,
          error instanceof Error ? error.message : String(error)
        );
      }
      throw error;
    }

    const ret = parseRetMDFe(responseXml);
    if (ret.cStat !== '100') {
      throw new SefazRejectError(ret.cStat, ret.xMotivo);
    }

    const xmlProtocolado = ret.protMDFe ? montarMDFeProc(xmlAssinado, ret.protMDFe) : xmlAssinado;

    return {
      autorizado: true,
      protocolo: ret.nProt ?? '',
      chaveAcesso: ret.chMDFe ?? chaveAcesso,
      codigoStatus: ret.cStat,
      motivo: ret.xMotivo,
      xmlAssinado,
      xmlProtocolado,
      dataAutorizacao: ret.dhRecbto ? new Date(ret.dhRecbto) : undefined,
      versaoAplicativo: ret.verAplic
    };
  }
}
