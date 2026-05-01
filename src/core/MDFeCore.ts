import {
  A1CertificateProvider,
  DefaultXmlSigner,
  NodeHttpSefazTransport,
  CertificateProvider,
  XmlSigner,
  SefazTransport
} from '@brasil-fiscal/core';

export type MDFeAmbiente = 'homologacao' | 'producao';

export type MDFeCoreConfig = {
  readonly pfx: Buffer;
  readonly senha: string;
  readonly ambiente: MDFeAmbiente;
  readonly uf: string;
  readonly xmlSigner?: XmlSigner;
  readonly transport?: SefazTransport;
  readonly certificate?: CertificateProvider;
};

export class MDFeCore {
  private readonly certificate: CertificateProvider;
  private readonly xmlSigner: XmlSigner;
  private readonly transport: SefazTransport;
  private readonly ambiente: MDFeAmbiente;
  private readonly uf: string;

  private constructor(config: MDFeCoreConfig) {
    this.certificate = config.certificate ?? new A1CertificateProvider(config.pfx, config.senha);
    this.xmlSigner = config.xmlSigner ?? new DefaultXmlSigner();
    this.transport = config.transport ?? new NodeHttpSefazTransport();
    this.ambiente = config.ambiente;
    this.uf = config.uf;
  }

  static create(config: MDFeCoreConfig): MDFeCore {
    return new MDFeCore(config);
  }

  // TODO: transmitir(), consultar(), cancelar(), encerrar()
}
