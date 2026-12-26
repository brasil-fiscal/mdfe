import {
  CertificateProvider,
  SchemaValidator,
  SefazTransport,
  XmlSigner
} from '@brasil-fiscal/core';
import { XmlBuilder } from '@mdfe/contracts/XmlBuilder';
import { XmlParser } from '@mdfe/contracts/XmlParser';
import { MDFeAmbiente } from '@mdfe/shared/constants/mdfe-urls';

export type MDFeDeps = {
  readonly certificate: CertificateProvider;
  readonly transport: SefazTransport;
  readonly xmlSigner: XmlSigner;
  readonly xmlBuilder: XmlBuilder;
  readonly xmlParser: XmlParser;
  readonly schemaValidator?: SchemaValidator;
  readonly ambiente: MDFeAmbiente;
  readonly uf: string;
};

export function tpAmbDe(ambiente: MDFeAmbiente): 1 | 2 {
  return ambiente === 'producao' ? 1 : 2;
}

export function isTimeoutError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const msg = `${error.name} ${error.message}`.toLowerCase();
  return (
    msg.includes('timeout') ||
    msg.includes('etimedout') ||
    msg.includes('econnaborted') ||
    msg.includes('aborterror')
  );
}
