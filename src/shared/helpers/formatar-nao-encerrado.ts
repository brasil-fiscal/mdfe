import { formatCnpj } from '@brasil-fiscal/core';
import { parseMDFeAccessKey } from './chave-acesso';

export type MDFeNaoEncerradoInfo = {
  readonly codigoStatus: string;
  readonly chaveAcesso?: string;
  readonly protocolo?: string;
  readonly cnpjEmitente?: string;
  readonly serie?: number;
  readonly numero?: number;
  readonly mesAnoEmissao?: string;
  readonly mensagem: string;
};

/**
 * Extrai dados estruturados e monta mensagem orientativa para rejeicoes 610, 611 e 686
 * (existencia de MDF-e anterior nao encerrado para a mesma placa e UF de descarregamento).
 */
export function montarMensagemMDFeNaoEncerrado(
  cStat: string | number,
  xMotivo: string
): MDFeNaoEncerradoInfo {
  const motivoStr = String(xMotivo ?? '').trim();
  const chaveMatch = motivoStr.match(/\d{44}/);
  const protMatch = motivoStr.match(/Protocolo\s*:\s*(\d+)/i);
  const chaveAcesso = chaveMatch ? chaveMatch[0] : undefined;
  const protocolo = protMatch ? protMatch[1] : undefined;
  const codigoStatus = String(cStat);

  const lines: string[] = [
    `MDF-e NAO TRANSMITIDO - Rejeicao SEFAZ ${codigoStatus}`,
    'Existe um MDF-e nao encerrado para esta placa e UF de descarregamento.'
  ];

  if (chaveAcesso) {
    const parts = parseMDFeAccessKey(chaveAcesso);
    const cnpjEmitente = parts ? parts.documento : undefined;
    const mesAnoEmissao = parts
      ? `${parts.aamm.slice(2, 4)}/20${parts.aamm.slice(0, 2)}`
      : undefined;

    lines.push('');
    lines.push('MDF-e pendente:');
    if (cnpjEmitente) {
      lines.push(`  Emitente ..: CNPJ ${formatCnpj(cnpjEmitente)}`);
    }
    if (parts) {
      lines.push(
        `  MDF-e .....: Serie ${parts.serie}  N. ${parts.numero}  Emissao ${mesAnoEmissao ?? ''}`
      );
    }
    lines.push(`  Chave .....: ${chaveAcesso}`);
    if (protocolo) {
      lines.push(`  Protocolo .: ${protocolo}`);
    }
    lines.push('');
    lines.push('ACAO NECESSARIA: localize e ENCERRE o MDF-e acima antes de retransmitir.');

    return {
      codigoStatus,
      chaveAcesso,
      protocolo,
      cnpjEmitente,
      serie: parts?.serie,
      numero: parts?.numero,
      mesAnoEmissao,
      mensagem: lines.join('\n')
    };
  }

  lines.push('Localize e ENCERRE o MDF-e pendente desta placa antes de retransmitir.');
  if (motivoStr) {
    lines.push(`Retorno SEFAZ: ${motivoStr}`);
  }

  return {
    codigoStatus,
    mensagem: lines.join('\n')
  };
}
