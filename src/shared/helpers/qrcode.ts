import { createSign } from 'node:crypto';
import { getMDFeQrCodeBaseUrl, MDFeAmbiente } from '@mdfe/shared/constants/mdfe-urls';
import { onlyDigits } from './normalizacao';

export type MDFeQrCodeParams = {
  readonly chaveAcesso: string;
  readonly ambiente: MDFeAmbiente | 1 | 2;
  readonly tipoEmissao?: 1 | 2 | 3;
  readonly sign?: string;
  readonly privateKey?: string;
};

export function buildMDFeQrCodeUrl(params: MDFeQrCodeParams): string {
  const ambCode = params.ambiente === 1 || params.ambiente === 'producao' ? '1' : '2';
  const ambName: MDFeAmbiente = ambCode === '1' ? 'producao' : 'homologacao';
  const chave = onlyDigits(params.chaveAcesso);
  const baseUrl = getMDFeQrCodeBaseUrl(ambName);
  let url = `${baseUrl}?chMDFe=${chave}&tpAmb=${ambCode}`;

  if (params.tipoEmissao === 2) {
    let signature = params.sign ?? '';
    if (!signature && params.privateKey) {
      const signer = createSign('RSA-SHA1');
      signer.update(chave);
      signature = signer.sign(params.privateKey, 'base64');
    }
    if (signature) {
      url += `&sign=${encodeURIComponent(signature)}`;
    }
  }

  return url;
}

export function buildInfMDFeSuplXml(qrCodeUrl: string): string {
  return `<infMDFeSupl><qrCodMDFe><![CDATA[${qrCodeUrl}]]></qrCodMDFe></infMDFeSupl>`;
}

/**
 * Insere <infMDFeSupl> na posicao exigida pelo XSD MDF-e v3.00:
 *   <MDFe><infMDFe ...>...</infMDFe><infMDFeSupl>...</infMDFeSupl><Signature ...>...</Signature></MDFe>
 */
export function insertInfMDFeSupl(xml: string, qrCodeUrl: string): string {
  const withoutSupl = xml.replace(/<infMDFeSupl>[\s\S]*?<\/infMDFeSupl>/, '');
  const supl = buildInfMDFeSuplXml(qrCodeUrl);

  if (withoutSupl.includes('</infMDFe><Signature')) {
    return withoutSupl.replace('</infMDFe><Signature', `</infMDFe>${supl}<Signature`);
  }

  return withoutSupl.replace('</infMDFe></MDFe>', `</infMDFe>${supl}</MDFe>`);
}
