// Core
export { MDFeCore } from './core/MDFeCore';
export type { MDFeCoreConfig, MDFeAmbiente } from './core/MDFeCore';
export type {
  StatusServicoResult,
  TransmitResult,
  ConsultaResult,
  MDFeNaoEncerradoRegistro,
  NaoEncerradosResult,
  EventoResult
} from './core/types';

// Domain entities & validation
export { MDFe } from './domain/entities';
export type {
  MDFeProps,
  MDFeIdentificacao,
  EmitenteProps,
  EmitenteEnderecoProps,
  CondutorProps,
  PercursoProps,
  TipoDocumentoVinculado,
  DocumentoVinculadoProps,
  MunicipioCarregamento,
  MunicipioDescarregamento,
  TipoRodado,
  TipoCarroceria,
  TipoProprietario,
  CiotProps,
  DispositivoValePedagioProps,
  ValePedagioProps,
  ContratanteProps,
  ComponentePagamentoProps,
  ParcelaPagamentoProps,
  DadosBancariosProps,
  InformacaoPagamentoProps,
  InfAnttProps,
  ProprietarioVeiculoProps,
  VeiculoReboqueProps,
  RodoviarioProps,
  SeguroProps,
  LocalLotacaoProps,
  ProdutoPredominanteProps,
  TotaisProps,
  InformacoesAdicionaisProps,
  ResponsavelTecnicoProps,
  AutorizadoXmlProps
} from './domain/entities';
export { validateMDFeProps, assertValidMDFeProps } from './domain/validators/mdfe-validator';

// Contracts
export type {
  XmlBuilder,
  MDFeBuildOptions,
  MDFeBuildResult,
  MDFeBuildTotais,
  XmlParser,
  MDFeParsed,
  ProtocoloMDFeParsed,
  SuplementarMDFeParsed,
  TotaisMDFeParsed,
  EventoIncluirDFeDocParsed,
  EventoMDFeDetalheParsed,
  EventoMDFeRetornoParsed,
  EventoMDFeParsed
} from './contracts';

// Use case inputs
export type { CancelarMDFeInput } from './application/use-cases/CancelarMDFeUseCase';
export type { EncerrarMDFeInput } from './application/use-cases/EncerrarMDFeUseCase';
export type { IncluirCondutorInput } from './application/use-cases/IncluirCondutorMDFeUseCase';
export type { IncluirDFeInput } from './application/use-cases/IncluirDFeMDFeUseCase';
export type { IncluirDFeDocumentoInput } from './infra/xml/evento';
export type { PagamentoOperacaoInput } from './application/use-cases/PagamentoOperacaoMDFeUseCase';

// Infra implementations & helpers
export { DefaultXmlBuilder } from './infra/xml/DefaultXmlBuilder';
export { DefaultXmlParser, parseMDFe, parseEventoMDFe } from './infra/xml/DefaultXmlParser';
export { MDFE_SIGNABLE_ELEMENTS, signMDFeXml, signEventoMDFeXml } from './infra/xml/assinatura';
export { buildEventoMDFeXml } from './infra/xml/evento';
export { montarMDFeProc, montarProcEventoMDFe } from './infra/sefaz/proc';
export { buildSoapEnvelope, soapAction } from './infra/sefaz/soap';

// Constants, errors & shared helpers
export { MDFE_NAMESPACE, MDFE_VERSAO, MDFE_MODELO } from './shared/namespace';
export {
  SVRS_MDFE_URLS,
  MDFE_SOAP_METHODS,
  getMDFeUrl,
  getMDFeQrCodeBaseUrl,
  getMDFeWsdlNamespace,
  getMDFeSoapAction,
  MDFE_EVENT_TYPES,
  MDFE_EVENT_DESCRIPTIONS,
  CSTAT_MDFE_NAO_ENCERRADO,
  isCStatMDFeNaoEncerrado
} from './shared/constants';
export type { MDFeServico, MDFeEventType } from './shared/constants';
export {
  MDFeError,
  MDFeValidationError,
  MDFeTimeoutError,
  MDFeEnvioIncertoError
} from './shared/errors';
export type { CampoInvalido } from './shared/errors';
export {
  onlyDigits,
  cleanText,
  normalizePlaca,
  normalizeCep8,
  normalizeRntrc,
  normalizeTpRod,
  normalizeTpCar,
  resolveUfCode,
  generateMDFeAccessKey,
  parseMDFeAccessKey,
  buildMDFeQrCodeUrl,
  buildInfMDFeSuplXml,
  insertInfMDFeSupl,
  gzipBase64,
  gunzipBase64,
  montarMensagemMDFeNaoEncerrado
} from './shared/helpers';
export type {
  MDFeAccessKeyParams,
  MDFeAccessKeyResult,
  MDFeAccessKeyParts,
  MDFeQrCodeParams,
  MDFeNaoEncerradoInfo
} from './shared/helpers';

// Re-export core utilities
export {
  A1CertificateProvider,
  DefaultXmlSigner,
  NodeHttpSefazTransport,
  DFeError,
  CertificateError,
  SefazRejectError,
  SchemaValidationError
} from '@brasil-fiscal/core';
export type {
  CertificateProvider,
  CertificateData,
  SefazTransport,
  XmlSigner,
  SchemaValidator,
  ValidationResult,
  ValidationError
} from '@brasil-fiscal/core';
