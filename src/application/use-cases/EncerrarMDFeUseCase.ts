import { MDFeDeps } from '@mdfe/application/deps';
import { EventoResult } from '@mdfe/core/types';
import { buildDetEncMDFe } from '@mdfe/infra/xml/evento';
import { MDFE_EVENT_TYPES } from '@mdfe/shared/constants/mdfe-eventos';
import { EnviarEventoMDFeUseCase } from './EnviarEventoMDFeUseCase';

export type EncerrarMDFeInput = {
  readonly chaveAcesso: string;
  readonly cnpj?: string;
  readonly cpf?: string;
  readonly protocolo: string;
  readonly dataEncerramento?: Date | string;
  readonly uf: string;
  readonly codigoMunicipio: string;
  readonly sequencia?: number;
  readonly dataEvento?: Date | string;
  readonly utcOffset?: string;
};

export class EncerrarMDFeUseCase {
  constructor(private readonly deps: MDFeDeps) {}

  execute(input: EncerrarMDFeInput): Promise<EventoResult> {
    const detEventoInnerXml = buildDetEncMDFe({
      protocolo: input.protocolo,
      dataEncerramento: input.dataEncerramento,
      uf: input.uf,
      codigoMunicipio: input.codigoMunicipio
    });
    return new EnviarEventoMDFeUseCase(this.deps).execute({
      chaveAcesso: input.chaveAcesso,
      cnpj: input.cnpj,
      cpf: input.cpf,
      tipoEvento: MDFE_EVENT_TYPES.ENCERRAMENTO,
      sequencia: input.sequencia,
      dataEvento: input.dataEvento,
      detEventoInnerXml,
      utcOffset: input.utcOffset
    });
  }
}
