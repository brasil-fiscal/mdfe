export const MDFE_EVENT_TYPES = {
  CANCELAMENTO: '110111',
  ENCERRAMENTO: '110112',
  INCLUSAO_CONDUTOR: '110114',
  INCLUSAO_DFE: '110115',
  PAGAMENTO_OPERACAO: '110116'
} as const;

export type MDFeEventType = (typeof MDFE_EVENT_TYPES)[keyof typeof MDFE_EVENT_TYPES];

export const MDFE_EVENT_DESCRIPTIONS: Readonly<Record<MDFeEventType, string>> = {
  '110111': 'Cancelamento',
  '110112': 'Encerramento',
  '110114': 'Inclusao Condutor',
  '110115': 'Inclusao DF-e',
  '110116': 'Pagamento Operacao MDF-e'
};

/**
 * Rejeicoes SEFAZ indicando existencia de MDF-e nao encerrado para a placa/UF:
 *  - 610: MDF-e nao encerrado (UF carregamento/descarregamento, data emissao diferente)
 *  - 611: MDF-e nao encerrado (placa, tipo de emitente e UF descarregamento)
 *  - 686: MDF-e nao encerrado ha mais de 30 dias para a placa
 */
export const CSTAT_MDFE_NAO_ENCERRADO: readonly string[] = ['610', '611', '686'];

export function isCStatMDFeNaoEncerrado(cStat: string | number): boolean {
  return CSTAT_MDFE_NAO_ENCERRADO.includes(String(cStat));
}
