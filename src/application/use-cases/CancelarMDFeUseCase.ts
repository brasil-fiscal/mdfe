import { MDFeDeps } from '@mdfe/application/deps';
import { EventoResult } from '@mdfe/core/types';
import { buildDetCancMDFe } from '@mdfe/infra/xml/evento';
import { MDFE_EVENT_TYPES } from '@mdfe/shared/constants/mdfe-eventos';
import { EnviarEventoMDFeUseCase } from './EnviarEventoMDFeUseCase';

export type CancelarMDFeInput = {
  readonly chaveAcesso: string;
  readonly cnpj?: string;
  readonly cpf?: string;
  readonly protocolo: string;
  readonly justificativa: string;
  readonly sequencia?: number;
  readonly dataEvento?: Date | string;
  readonly utcOffset?: string;
};

export class CancelarMDFeUseCase {
  constructor(private readonly deps: MDFeDeps) {}

  execute(input: CancelarMDFeInput): Promise<EventoResult> {
    const detEventoInnerXml = buildDetCancMDFe(input.protocolo, input.justificativa);
    return new EnviarEventoMDFeUseCase(this.deps).execute({
      chaveAcesso: input.chaveAcesso,
      cnpj: input.cnpj,
      cpf: input.cpf,
      tipoEvento: MDFE_EVENT_TYPES.CANCELAMENTO,
      sequencia: input.sequencia,
      dataEvento: input.dataEvento,
      detEventoInnerXml,
      utcOffset: input.utcOffset
    });
  }
}
