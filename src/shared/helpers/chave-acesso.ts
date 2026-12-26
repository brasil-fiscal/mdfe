import { calcMod11, formatDate, generateNumericCode, padLeft } from '@brasil-fiscal/core';
import { MDFE_MODELO } from '@mdfe/shared/namespace';
import { onlyDigits, resolveUfCode } from './normalizacao';

export type MDFeAccessKeyParams = {
  readonly uf: string;
  readonly dataEmissao: Date | string;
  readonly documentoEmitente: string;
  readonly serie: number;
  readonly numero: number;
  readonly tipoEmissao?: 1 | 2 | 3;
  readonly codigoNumerico?: string;
  readonly utcOffset?: string;
};

export type MDFeAccessKeyResult = {
  readonly chaveAcesso: string;
  readonly codigoNumerico: string;
  readonly digitoVerificador: string;
};

export type MDFeAccessKeyParts = {
  readonly cUF: string;
  readonly aamm: string;
  readonly documento: string;
  readonly modelo: string;
  readonly serie: number;
  readonly numero: number;
  readonly tipoEmissao: string;
  readonly codigoNumerico: string;
  readonly digitoVerificador: string;
};

/**
 * Gera a chave de acesso de 44 digitos do MDF-e (modelo 58) com DV mod 11:
 * cUF(2) + AAMM(4) + CNPJ/CPF(14) + mod(2='58') + serie(3) + nMDF(9) + tpEmis(1) + cMDF(8) + cDV(1)
 */
export function generateMDFeAccessKey(params: MDFeAccessKeyParams): MDFeAccessKeyResult {
  const cUF = /^\d{2}$/.test(params.uf) ? params.uf : resolveUfCode(params.uf);
  const offset = params.utcOffset ?? '-03:00';
  const dhStr =
    typeof params.dataEmissao === 'string' && /^\d{4}-\d{2}/.test(params.dataEmissao)
      ? params.dataEmissao
      : formatDate(
          params.dataEmissao instanceof Date ? params.dataEmissao : new Date(params.dataEmissao),
          offset
        );
  const aamm = `${dhStr.slice(2, 4)}${dhStr.slice(5, 7)}`;

  const rawCode = params.codigoNumerico !== undefined ? onlyDigits(params.codigoNumerico) : '';
  const codigoNumerico = rawCode.length > 0 ? padLeft(rawCode.slice(-8), 8) : generateNumericCode();

  const doc14 = padLeft(onlyDigits(params.documentoEmitente), 14);
  const tpEmis = String(params.tipoEmissao ?? 1).slice(0, 1);

  const base43 = [
    padLeft(cUF, 2),
    aamm,
    doc14,
    MDFE_MODELO,
    padLeft(params.serie, 3),
    padLeft(params.numero, 9),
    tpEmis,
    codigoNumerico
  ].join('');

  const digitoVerificador = String(calcMod11(base43));
  return {
    chaveAcesso: `${base43}${digitoVerificador}`,
    codigoNumerico,
    digitoVerificador
  };
}

export function parseMDFeAccessKey(chaveAcesso: string): MDFeAccessKeyParts | undefined {
  const digits = onlyDigits(chaveAcesso);
  if (digits.length !== 44) return undefined;

  return {
    cUF: digits.slice(0, 2),
    aamm: digits.slice(2, 6),
    documento: digits.slice(6, 20),
    modelo: digits.slice(20, 22),
    serie: Number.parseInt(digits.slice(22, 25), 10),
    numero: Number.parseInt(digits.slice(25, 34), 10),
    tipoEmissao: digits.slice(34, 35),
    codigoNumerico: digits.slice(35, 43),
    digitoVerificador: digits.slice(43, 44)
  };
}
