import {
  A1CertificateProvider,
  CertificateProvider,
  DefaultXmlSigner,
  NodeHttpSefazTransport,
  SchemaValidator,
  SefazTransport,
  XmlSigner
} from '@brasil-fiscal/core';
import { MDFeDeps } from '@mdfe/application/deps';
import { AssinarMDFeUseCase } from '@mdfe/application/use-cases/AssinarMDFeUseCase';
import {
  CancelarMDFeInput,
  CancelarMDFeUseCase
} from '@mdfe/application/use-cases/CancelarMDFeUseCase';
import { ConsultarMDFeUseCase } from '@mdfe/application/use-cases/ConsultarMDFeUseCase';
import { ConsultarNaoEncerradosUseCase } from '@mdfe/application/use-cases/ConsultarNaoEncerradosUseCase';
import { EmitirMDFeUseCase } from '@mdfe/application/use-cases/EmitirMDFeUseCase';
import {
  EncerrarMDFeInput,
  EncerrarMDFeUseCase
} from '@mdfe/application/use-cases/EncerrarMDFeUseCase';
import { GerarXmlMDFeUseCase } from '@mdfe/application/use-cases/GerarXmlMDFeUseCase';
import {
  IncluirCondutorInput,
  IncluirCondutorMDFeUseCase
} from '@mdfe/application/use-cases/IncluirCondutorMDFeUseCase';
import {
  IncluirDFeInput,
  IncluirDFeMDFeUseCase
} from '@mdfe/application/use-cases/IncluirDFeMDFeUseCase';
import {
  PagamentoOperacaoInput,
  PagamentoOperacaoMDFeUseCase
} from '@mdfe/application/use-cases/PagamentoOperacaoMDFeUseCase';
import { ParseXmlMDFeUseCase } from '@mdfe/application/use-cases/ParseXmlMDFeUseCase';
import { StatusServicoMDFeUseCase } from '@mdfe/application/use-cases/StatusServicoMDFeUseCase';
import { MDFeBuildOptions, MDFeBuildResult, XmlBuilder } from '@mdfe/contracts/XmlBuilder';
import { EventoMDFeParsed, MDFeParsed, XmlParser } from '@mdfe/contracts/XmlParser';
import { MDFe, MDFeProps } from '@mdfe/domain/entities';
import { MDFE_SIGNABLE_ELEMENTS } from '@mdfe/infra/xml/assinatura';
import { DefaultXmlBuilder } from '@mdfe/infra/xml/DefaultXmlBuilder';
import { DefaultXmlParser } from '@mdfe/infra/xml/DefaultXmlParser';
import { MDFeAmbiente } from '@mdfe/shared/constants/mdfe-urls';
import {
  ConsultaResult,
  EventoResult,
  NaoEncerradosResult,
  StatusServicoResult,
  TransmitResult
} from './types';

export type { MDFeAmbiente } from '@mdfe/shared/constants/mdfe-urls';

export type MDFeCoreConfig = {
  readonly pfx: Buffer;
  readonly senha: string;
  readonly ambiente: MDFeAmbiente;
  readonly uf: string;
  readonly xmlSigner?: XmlSigner;
  readonly transport?: SefazTransport;
  readonly certificate?: CertificateProvider;
  readonly schemaValidator?: SchemaValidator;
  readonly xmlBuilder?: XmlBuilder;
  readonly xmlParser?: XmlParser;
};

export class MDFeCore {
  private readonly deps: MDFeDeps;

  private constructor(config: MDFeCoreConfig) {
    this.deps = {
      certificate: config.certificate ?? new A1CertificateProvider(config.pfx, config.senha),
      xmlSigner: config.xmlSigner ?? new DefaultXmlSigner(MDFE_SIGNABLE_ELEMENTS),
      transport: config.transport ?? new NodeHttpSefazTransport(),
      xmlBuilder: config.xmlBuilder ?? new DefaultXmlBuilder(),
      xmlParser: config.xmlParser ?? new DefaultXmlParser(),
      schemaValidator: config.schemaValidator,
      ambiente: config.ambiente,
      uf: config.uf.toUpperCase()
    };
  }

  static create(config: MDFeCoreConfig): MDFeCore {
    return new MDFeCore(config);
  }

  gerarXml(mdfe: MDFe | MDFeProps, options?: MDFeBuildOptions): MDFeBuildResult {
    return new GerarXmlMDFeUseCase(this.deps).execute(mdfe, options);
  }

  assinar(xml: string): Promise<string> {
    return new AssinarMDFeUseCase(this.deps).execute(xml);
  }

  emitir(mdfe: MDFe | MDFeProps, options?: MDFeBuildOptions): Promise<TransmitResult> {
    return new EmitirMDFeUseCase(this.deps).execute(mdfe, options);
  }

  /** Alias de emitir() para simetria com CTeCore e NFeCore. */
  transmitir(mdfe: MDFe | MDFeProps, options?: MDFeBuildOptions): Promise<TransmitResult> {
    return this.emitir(mdfe, options);
  }

  transmitirXml(xmlAssinado: string, chaveAcesso?: string): Promise<TransmitResult> {
    return new EmitirMDFeUseCase(this.deps).transmitirXmlAssinado(xmlAssinado, chaveAcesso);
  }

  consultar(chaveAcesso: string): Promise<ConsultaResult> {
    return new ConsultarMDFeUseCase(this.deps).execute(chaveAcesso);
  }

  statusServico(): Promise<StatusServicoResult> {
    return new StatusServicoMDFeUseCase(this.deps).execute();
  }

  consultarNaoEncerrados(documento: string): Promise<NaoEncerradosResult> {
    return new ConsultarNaoEncerradosUseCase(this.deps).execute(documento);
  }

  cancelar(input: CancelarMDFeInput): Promise<EventoResult> {
    return new CancelarMDFeUseCase(this.deps).execute(input);
  }

  encerrar(input: EncerrarMDFeInput): Promise<EventoResult> {
    return new EncerrarMDFeUseCase(this.deps).execute(input);
  }

  incluirCondutor(input: IncluirCondutorInput): Promise<EventoResult> {
    return new IncluirCondutorMDFeUseCase(this.deps).execute(input);
  }

  incluirDFe(input: IncluirDFeInput): Promise<EventoResult> {
    return new IncluirDFeMDFeUseCase(this.deps).execute(input);
  }

  pagamentoOperacao(input: PagamentoOperacaoInput): Promise<EventoResult> {
    return new PagamentoOperacaoMDFeUseCase(this.deps).execute(input);
  }

  parseXml(xml: string): MDFeParsed {
    return new ParseXmlMDFeUseCase(this.deps).execute(xml);
  }

  parseEvento(xml: string): EventoMDFeParsed {
    return new ParseXmlMDFeUseCase(this.deps).parseEvento(xml);
  }
}
