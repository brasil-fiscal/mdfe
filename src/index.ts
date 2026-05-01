// Core
export { MDFeCore } from './core/MDFeCore';
export type { MDFeCoreConfig, MDFeAmbiente } from './core/MDFeCore';

// Domain entities
export { MDFe } from './domain/entities/MDFe';
export type { MDFeProps, MDFeIdentificacao } from './domain/entities/MDFe';
export type { EmitenteProps } from './domain/entities/Emitente';
export type { CondutorProps } from './domain/entities/Condutor';
export type { PercursoProps } from './domain/entities/Percurso';
export type {
  DocumentoVinculadoProps,
  MunicipioCarregamento,
  MunicipioDescarregamento
} from './domain/entities/DocumentoVinculado';

// Re-export core utilities
export {
  A1CertificateProvider,
  DefaultXmlSigner,
  NodeHttpSefazTransport,
  DFeError,
  CertificateError,
  SefazRejectError
} from '@brasil-fiscal/core';
export type {
  CertificateProvider,
  CertificateData,
  SefazTransport,
  XmlSigner
} from '@brasil-fiscal/core';
