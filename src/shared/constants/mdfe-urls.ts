import { MDFE_NAMESPACE } from '@mdfe/shared/namespace';

export type MDFeAmbiente = 'homologacao' | 'producao';

export type MDFeServico =
  | 'MDFeRecepcaoSinc'
  | 'MDFeConsulta'
  | 'MDFeRecepcaoEvento'
  | 'MDFeStatusServico'
  | 'MDFeConsNaoEnc';

type AmbienteUrls = Readonly<Record<MDFeServico, string>> & {
  readonly qrCode: string;
  readonly consultaPortal: string;
};

/**
 * O MDF-e eh centralizado nacionalmente na SVRS para todas as 27 UFs.
 */
export const SVRS_MDFE_URLS: Readonly<Record<MDFeAmbiente, AmbienteUrls>> = {
  producao: {
    MDFeRecepcaoSinc: 'https://mdfe.svrs.rs.gov.br/ws/MDFeRecepcaoSinc/MDFeRecepcaoSinc.asmx',
    MDFeConsulta: 'https://mdfe.svrs.rs.gov.br/ws/MDFeConsulta/MDFeConsulta.asmx',
    MDFeRecepcaoEvento: 'https://mdfe.svrs.rs.gov.br/ws/MDFeRecepcaoEvento/MDFeRecepcaoEvento.asmx',
    MDFeStatusServico: 'https://mdfe.svrs.rs.gov.br/ws/MDFeStatusServico/MDFeStatusServico.asmx',
    MDFeConsNaoEnc: 'https://mdfe.svrs.rs.gov.br/ws/MDFeConsNaoEnc/MDFeConsNaoEnc.asmx',
    qrCode: 'https://dfe-portal.svrs.rs.gov.br/mdfe/qrCode',
    consultaPortal: 'https://dfe-portal.svrs.rs.gov.br/MDFe/consulta'
  },
  homologacao: {
    MDFeRecepcaoSinc:
      'https://mdfe-homologacao.svrs.rs.gov.br/ws/MDFeRecepcaoSinc/MDFeRecepcaoSinc.asmx',
    MDFeConsulta: 'https://mdfe-homologacao.svrs.rs.gov.br/ws/MDFeConsulta/MDFeConsulta.asmx',
    MDFeRecepcaoEvento:
      'https://mdfe-homologacao.svrs.rs.gov.br/ws/MDFeRecepcaoEvento/MDFeRecepcaoEvento.asmx',
    MDFeStatusServico:
      'https://mdfe-homologacao.svrs.rs.gov.br/ws/MDFeStatusServico/MDFeStatusServico.asmx',
    MDFeConsNaoEnc: 'https://mdfe-homologacao.svrs.rs.gov.br/ws/MDFeConsNaoEnc/MDFeConsNaoEnc.asmx',
    qrCode: 'https://dfe-portal.svrs.rs.gov.br/mdfe/qrCode',
    consultaPortal: 'https://dfe-portal.svrs.rs.gov.br/MDFe/consulta'
  }
};

export const MDFE_SOAP_METHODS: Readonly<Record<MDFeServico, string>> = {
  MDFeRecepcaoSinc: 'mdfeRecepcao',
  MDFeConsulta: 'mdfeConsultaMDF',
  MDFeRecepcaoEvento: 'mdfeRecepcaoEvento',
  MDFeStatusServico: 'mdfeStatusServicoMDF',
  MDFeConsNaoEnc: 'mdfeConsNaoEnc'
};

export function getMDFeUrl(servico: MDFeServico, ambiente: MDFeAmbiente): string {
  return SVRS_MDFE_URLS[ambiente][servico];
}

export function getMDFeQrCodeBaseUrl(ambiente: MDFeAmbiente): string {
  return SVRS_MDFE_URLS[ambiente].qrCode;
}

export function getMDFeWsdlNamespace(servico: MDFeServico): string {
  return `${MDFE_NAMESPACE}/wsdl/${servico}`;
}

export function getMDFeSoapAction(servico: MDFeServico): string {
  return `${getMDFeWsdlNamespace(servico)}/${MDFE_SOAP_METHODS[servico]}`;
}
