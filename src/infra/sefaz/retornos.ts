import { extractSoapBody } from '@brasil-fiscal/core';
import { MDFeError } from '@mdfe/shared/errors/MDFeError';
import {
  extrairElemento,
  extrairTodos,
  semPrefixo,
  valorTag
} from '@mdfe/shared/helpers/xml-extract';

function unwrapBody(resposta: string): string {
  if (!resposta) return '';
  if (/<(?:soap12|soapenv|soap):Body/i.test(resposta)) {
    try {
      return extractSoapBody(resposta);
    } catch {
      return resposta;
    }
  }
  return resposta;
}

function exigir(resposta: string, nome: string): string {
  const body = unwrapBody(resposta);
  const elemento = extrairElemento(body, nome);
  if (!elemento) {
    throw new MDFeError(`Resposta da SVRS sem <${nome}>: ${body.slice(0, 300)}`);
  }
  return elemento;
}

export type RetMDFeParsed = {
  readonly cStat: string;
  readonly xMotivo: string;
  readonly nProt?: string;
  readonly chMDFe?: string;
  readonly dhRecbto?: string;
  readonly verAplic?: string;
  readonly protMDFe?: string;
};

export function parseRetMDFe(resposta: string): RetMDFeParsed {
  const ret = exigir(resposta, 'retMDFe');
  const prot = extrairElemento(ret, 'protMDFe');
  const alvo = prot ?? ret;

  return {
    cStat: valorTag(alvo, 'cStat') ?? valorTag(ret, 'cStat') ?? '',
    xMotivo: valorTag(alvo, 'xMotivo') ?? valorTag(ret, 'xMotivo') ?? '',
    nProt: valorTag(alvo, 'nProt'),
    chMDFe: valorTag(alvo, 'chMDFe'),
    dhRecbto: valorTag(alvo, 'dhRecbto'),
    verAplic: valorTag(alvo, 'verAplic') ?? valorTag(ret, 'verAplic'),
    protMDFe: prot ? semPrefixo(prot) : undefined
  };
}

export type RetConsSitMDFeParsed = {
  readonly cStat: string;
  readonly xMotivo: string;
  readonly nProt?: string;
  readonly chMDFe?: string;
  readonly dhRecbto?: string;
  readonly verAplic?: string;
  readonly protMDFe?: string;
  readonly eventos: readonly string[];
};

export function parseRetConsSitMDFe(resposta: string): RetConsSitMDFeParsed {
  const ret = exigir(resposta, 'retConsSitMDFe');
  const prot = extrairElemento(ret, 'protMDFe');

  return {
    cStat: valorTag(ret, 'cStat') ?? '',
    xMotivo: valorTag(ret, 'xMotivo') ?? '',
    nProt: prot ? valorTag(prot, 'nProt') : undefined,
    chMDFe: prot ? valorTag(prot, 'chMDFe') : undefined,
    dhRecbto: prot ? valorTag(prot, 'dhRecbto') : undefined,
    verAplic: valorTag(ret, 'verAplic'),
    protMDFe: prot ? semPrefixo(prot) : undefined,
    eventos: extrairTodos(ret, 'procEventoMDFe').map(semPrefixo)
  };
}

export type RetConsStatServMDFeParsed = {
  readonly cStat: string;
  readonly xMotivo: string;
  readonly verAplic?: string;
  readonly cUF?: string;
  readonly dhRecbto?: string;
  readonly tMed?: string;
  readonly xObs?: string;
};

export function parseRetConsStatServMDFe(resposta: string): RetConsStatServMDFeParsed {
  const ret = exigir(resposta, 'retConsStatServMDFe');
  return {
    cStat: valorTag(ret, 'cStat') ?? '',
    xMotivo: valorTag(ret, 'xMotivo') ?? '',
    verAplic: valorTag(ret, 'verAplic'),
    cUF: valorTag(ret, 'cUF'),
    dhRecbto: valorTag(ret, 'dhRecbto'),
    tMed: valorTag(ret, 'tMed'),
    xObs: valorTag(ret, 'xObs')
  };
}

export type MDFeNaoEncerradoItem = {
  readonly chaveAcesso: string;
  readonly protocolo: string;
};

export type RetConsMDFeNaoEncParsed = {
  readonly cStat: string;
  readonly xMotivo: string;
  readonly verAplic?: string;
  readonly cUF?: string;
  readonly documentos: readonly MDFeNaoEncerradoItem[];
};

export function parseRetConsMDFeNaoEnc(resposta: string): RetConsMDFeNaoEncParsed {
  const ret = exigir(resposta, 'retConsMDFeNaoEnc');
  const itens = extrairTodos(ret, 'infMDFe').map((bloco) => ({
    chaveAcesso: valorTag(bloco, 'chMDFe') ?? '',
    protocolo: valorTag(bloco, 'nProt') ?? ''
  }));

  return {
    cStat: valorTag(ret, 'cStat') ?? '',
    xMotivo: valorTag(ret, 'xMotivo') ?? '',
    verAplic: valorTag(ret, 'verAplic'),
    cUF: valorTag(ret, 'cUF'),
    documentos: itens
  };
}

export type RetEventoMDFeParsed = {
  readonly cStat: string;
  readonly xMotivo: string;
  readonly nProt?: string;
  readonly chMDFe?: string;
  readonly dhRegEvento?: string;
  readonly verAplic?: string;
  readonly retEventoMDFe: string;
};

export function parseRetEventoMDFe(resposta: string): RetEventoMDFeParsed {
  const ret = exigir(resposta, 'retEventoMDFe');
  const inf = extrairElemento(ret, 'infEvento') ?? ret;

  return {
    cStat: valorTag(inf, 'cStat') ?? '',
    xMotivo: valorTag(inf, 'xMotivo') ?? '',
    nProt: valorTag(inf, 'nProt'),
    chMDFe: valorTag(inf, 'chMDFe'),
    dhRegEvento: valorTag(inf, 'dhRegEvento'),
    verAplic: valorTag(inf, 'verAplic'),
    retEventoMDFe: semPrefixo(ret)
  };
}
