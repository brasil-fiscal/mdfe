import { MDFeDeps } from '@mdfe/application/deps';
import { EventoResult } from '@mdfe/core/types';
import { buildDetIncCondutorMDFe } from '@mdfe/infra/xml/evento';
import { MDFE_EVENT_TYPES } from '@mdfe/shared/constants/mdfe-eventos';
import { EnviarEventoMDFeUseCase } from './EnviarEventoMDFeUseCase';

export type IncluirCondutorInput = {
  readonly chaveAcesso: string;
  readonly cnpj?: string;
  readonly cpf?: string;
  readonly nome: string;
  readonly cpfCondutor: string;
  readonly sequencia?: number;
  readonly dataEvento?: Date | string;
  readonly utcOffset?: string;
};

export class IncluirCondutorMDFeUseCase {
  constructor(private readonly deps: MDFeDeps) {}

  execute(input: IncluirCondutorInput): Promise<EventoResult> {
    const detEventoInnerXml = buildDetIncCondutorMDFe(input.nome, input.cpfCondutor);
    return new EnviarEventoMDFeUseCase(this.deps).execute({
      chaveAcesso: input.chaveAcesso,
      cnpj: input.cnpj,
      cpf: input.cpf,
      tipoEvento: MDFE_EVENT_TYPES.INCLUSAO_CONDUTOR,
      sequencia: input.sequencia,
      dataEvento: input.dataEvento,
      detEventoInnerXml,
      utcOffset: input.utcOffset
    });
  }
}
