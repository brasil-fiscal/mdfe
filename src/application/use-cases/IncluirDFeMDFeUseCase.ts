import { MDFeDeps } from '@mdfe/application/deps';
import { EventoResult } from '@mdfe/core/types';
import { buildDetIncDFeMDFe, IncluirDFeDocumentoInput } from '@mdfe/infra/xml/evento';
import { MDFE_EVENT_TYPES } from '@mdfe/shared/constants/mdfe-eventos';
import { EnviarEventoMDFeUseCase } from './EnviarEventoMDFeUseCase';

export type IncluirDFeInput = {
  readonly chaveAcesso: string;
  readonly cnpj?: string;
  readonly cpf?: string;
  readonly protocolo: string;
  readonly codigoMunicipioCarregamento: string;
  readonly municipioCarregamento: string;
  readonly documentos: readonly IncluirDFeDocumentoInput[];
  readonly sequencia?: number;
  readonly dataEvento?: Date | string;
  readonly utcOffset?: string;
};

export class IncluirDFeMDFeUseCase {
  constructor(private readonly deps: MDFeDeps) {}

  execute(input: IncluirDFeInput): Promise<EventoResult> {
    const detEventoInnerXml = buildDetIncDFeMDFe({
      protocolo: input.protocolo,
      codigoMunicipioCarregamento: input.codigoMunicipioCarregamento,
      municipioCarregamento: input.municipioCarregamento,
      documentos: input.documentos
    });
    return new EnviarEventoMDFeUseCase(this.deps).execute({
      chaveAcesso: input.chaveAcesso,
      cnpj: input.cnpj,
      cpf: input.cpf,
      tipoEvento: MDFE_EVENT_TYPES.INCLUSAO_DFE,
      sequencia: input.sequencia,
      dataEvento: input.dataEvento,
      detEventoInnerXml,
      utcOffset: input.utcOffset
    });
  }
}
