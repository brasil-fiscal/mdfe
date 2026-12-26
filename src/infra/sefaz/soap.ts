import {
  getMDFeSoapAction,
  getMDFeWsdlNamespace,
  MDFeServico
} from '@mdfe/shared/constants/mdfe-urls';

export function soapAction(servico: MDFeServico): string {
  return getMDFeSoapAction(servico);
}

/**
 * Monta envelope SOAP 1.2 padrao SVRS MDF-e v3.00.
 * Em MDFeRecepcaoSinc, `dados` eh o XML assinado compactado em GZip + Base64.
 */
export function buildSoapEnvelope(servico: MDFeServico, dados: string): string {
  const wsdlNs = getMDFeWsdlNamespace(servico);
  return (
    '<?xml version="1.0" encoding="utf-8"?>' +
    '<soap12:Envelope xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" ' +
    'xmlns:xsd="http://www.w3.org/2001/XMLSchema" ' +
    'xmlns:soap12="http://www.w3.org/2003/05/soap-envelope">' +
    '<soap12:Body>' +
    `<mdfeDadosMsg xmlns="${wsdlNs}">${dados}</mdfeDadosMsg>` +
    '</soap12:Body>' +
    '</soap12:Envelope>'
  );
}
