import { CertificateData, SignableElementConfig, XmlSigner } from '@brasil-fiscal/core';
import { MDFeError } from '@mdfe/shared/errors/MDFeError';

export const MDFE_SIGNABLE_ELEMENTS: SignableElementConfig[] = [
  { elementName: 'infMDFe', parentElement: 'MDFe' },
  { elementName: 'infEvento', parentElement: 'eventoMDFe' }
];

/**
 * Assina <infMDFe> preservando a ordem exigida pelo XSD MDF-e v3.00:
 *   <MDFe><infMDFe ...>...</infMDFe><infMDFeSupl>...</infMDFeSupl><Signature ...>...</Signature></MDFe>
 *
 * O DefaultXmlSigner do @brasil-fiscal/core insere <Signature> substituindo
 * `</infMDFe></MDFe>`, por isso <infMDFeSupl> precisa ser removido antes da assinatura
 * e reinserido exatamente entre </infMDFe> e <Signature>.
 */
export function signMDFeXml(xml: string, certificate: CertificateData, signer: XmlSigner): string {
  if (!xml || typeof xml !== 'string') {
    throw new MDFeError('XML do MDF-e obrigatorio para assinatura');
  }

  const suplMatch = xml.match(/<infMDFeSupl>[\s\S]*?<\/infMDFeSupl>/);
  const infMDFeSupl = suplMatch ? suplMatch[0] : '';
  const xmlSemSupl = infMDFeSupl ? xml.replace(infMDFeSupl, '') : xml;

  const signedSemSupl = signer.sign(xmlSemSupl, certificate);

  if (!infMDFeSupl) {
    return signedSemSupl;
  }

  return signedSemSupl.replace('</infMDFe><Signature', `</infMDFe>${infMDFeSupl}<Signature`);
}

export function signEventoMDFeXml(
  xml: string,
  certificate: CertificateData,
  signer: XmlSigner
): string {
  if (!xml || typeof xml !== 'string') {
    throw new MDFeError('XML do evento MDF-e obrigatorio para assinatura');
  }

  return signer.sign(xml, certificate);
}
