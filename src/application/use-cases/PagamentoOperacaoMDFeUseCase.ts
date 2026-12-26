import { MDFeDeps } from '@mdfe/application/deps';
import { EventoResult } from '@mdfe/core/types';
import { InformacaoPagamentoProps } from '@mdfe/domain/entities';
import { buildDetPagtoOperMDFe } from '@mdfe/infra/xml/evento';
import { MDFE_EVENT_TYPES } from '@mdfe/shared/constants/mdfe-eventos';
import { EnviarEventoMDFeUseCase } from './EnviarEventoMDFeUseCase';

export type PagamentoOperacaoInput = {
  readonly chaveAcesso: string;
  readonly cnpj?: string;
  readonly cpf?: string;
  readonly protocolo: string;
  readonly quantidadeViagens: number;
  readonly numeroViagem: number;
  readonly pagamentos: readonly InformacaoPagamentoProps[];
  readonly sequencia?: number;
  readonly dataEvento?: Date | string;
  readonly utcOffset?: string;
};

export class PagamentoOperacaoMDFeUseCase {
  constructor(private readonly deps: MDFeDeps) {}

  execute(input: PagamentoOperacaoInput): Promise<EventoResult> {
    const detEventoInnerXml = buildDetPagtoOperMDFe({
      protocolo: input.protocolo,
      quantidadeViagens: input.quantidadeViagens,
      numeroViagem: input.numeroViagem,
      pagamentos: input.pagamentos
    });
    return new EnviarEventoMDFeUseCase(this.deps).execute({
      chaveAcesso: input.chaveAcesso,
      cnpj: input.cnpj,
      cpf: input.cpf,
      tipoEvento: MDFE_EVENT_TYPES.PAGAMENTO_OPERACAO,
      sequencia: input.sequencia,
      dataEvento: input.dataEvento,
      detEventoInnerXml,
      utcOffset: input.utcOffset
    });
  }
}
