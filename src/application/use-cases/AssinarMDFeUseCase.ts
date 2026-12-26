import { MDFeDeps } from '@mdfe/application/deps';
import { signEventoMDFeXml, signMDFeXml } from '@mdfe/infra/xml/assinatura';
import { buildMDFeQrCodeUrl, insertInfMDFeSupl } from '@mdfe/shared/helpers/qrcode';
import { valorTag } from '@mdfe/shared/helpers/xml-extract';

export class AssinarMDFeUseCase {
  constructor(private readonly deps: MDFeDeps) {}

  async execute(xml: string): Promise<string> {
    const cert = await this.deps.certificate.load();

    if (xml.includes('<eventoMDFe')) {
      return signEventoMDFeXml(xml, cert, this.deps.xmlSigner);
    }

    let xmlToSign = xml;

    // Em contingencia (tpEmis = 2), assina o parametro sign do QR Code com a chave privada A1
    const tpEmis = valorTag(xml, 'tpEmis');
    if (tpEmis === '2' && !xml.includes('&sign=')) {
      const idMatch = xml.match(/<infMDFe\b[^>]*Id="MDFe(\d{44})"/);
      if (idMatch) {
        const tpAmb = valorTag(xml, 'tpAmb') === '1' ? 1 : 2;
        const qrUrl = buildMDFeQrCodeUrl({
          chaveAcesso: idMatch[1],
          ambiente: tpAmb,
          tipoEmissao: 2,
          privateKey: cert.privateKey
        });
        xmlToSign = insertInfMDFeSupl(xml, qrUrl);
      }
    }

    return signMDFeXml(xmlToSign, cert, this.deps.xmlSigner);
  }
}
