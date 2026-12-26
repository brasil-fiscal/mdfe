import { formatDate, formatDateOnly, padLeft, tag, tagGroup } from '@brasil-fiscal/core';
import { InformacaoPagamentoProps } from '@mdfe/domain/entities';
import {
  MDFE_EVENT_DESCRIPTIONS,
  MDFE_EVENT_TYPES,
  MDFeEventType
} from '@mdfe/shared/constants/mdfe-eventos';
import { MDFeValidationError } from '@mdfe/shared/errors/MDFeValidationError';
import { MDFE_NAMESPACE, MDFE_VERSAO } from '@mdfe/shared/namespace';
import { cleanText, onlyDigits, resolveUfCode } from '@mdfe/shared/helpers/normalizacao';
import { buildInfPagXml } from './builders/rodo';

export type EventoEnvelopeParams = {
  readonly chaveAcesso: string;
  readonly cnpj?: string;
  readonly cpf?: string;
  readonly tipoEvento: MDFeEventType;
  readonly sequencia?: number;
  readonly dataEvento?: Date | string;
  readonly ambiente: 1 | 2;
  readonly codigoOrgao?: string;
  readonly detEventoInnerXml: string;
  readonly utcOffset?: string;
};

export type EventoBuildResult = {
  readonly xml: string;
  readonly eventId: string;
  readonly chaveAcesso: string;
  readonly tipoEvento: MDFeEventType;
  readonly sequencia: number;
};

export function buildEventoMDFeXml(params: EventoEnvelopeParams): EventoBuildResult {
  const chMDFe = onlyDigits(params.chaveAcesso);
  if (chMDFe.length !== 44) {
    throw new MDFeValidationError([
      { campo: 'chaveAcesso', mensagem: 'Chave de acesso do MDF-e deve ter 44 digitos' }
    ]);
  }

  const cnpj = onlyDigits(params.cnpj);
  const cpf = onlyDigits(params.cpf);
  if (cnpj.length !== 14 && cpf.length !== 11) {
    throw new MDFeValidationError([
      {
        campo: 'cnpj',
        mensagem: 'Informe CNPJ (14 digitos) ou CPF (11 digitos) do autor do evento'
      }
    ]);
  }

  const orgao = padLeft(onlyDigits(params.codigoOrgao ?? chMDFe.slice(0, 2)), 2);
  const seqNum = Math.max(1, Math.trunc(params.sequencia ?? 1));
  const seqPad = padLeft(seqNum, seqNum > 99 ? 3 : 2);
  const eventId = `ID${params.tipoEvento}${chMDFe}${seqPad}`;
  const docTag = cnpj.length === 14 ? tag('CNPJ', cnpj) : tag('CPF', cpf);

  const offset = params.utcOffset ?? '-03:00';
  const rawDate = params.dataEvento ?? new Date();
  const dhEvento =
    typeof rawDate === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(rawDate)
      ? rawDate
      : formatDate(rawDate instanceof Date ? rawDate : new Date(rawDate), offset);

  const infEvento = tagGroup(
    'infEvento',
    tag('cOrgao', orgao) +
      tag('tpAmb', String(params.ambiente)) +
      docTag +
      tag('chMDFe', chMDFe) +
      tag('dhEvento', dhEvento) +
      tag('tpEvento', params.tipoEvento) +
      tag('nSeqEvento', String(seqNum)) +
      tagGroup('detEvento', params.detEventoInnerXml, `versaoEvento="${MDFE_VERSAO}"`),
    `Id="${eventId}"`
  );

  const xml = `<eventoMDFe xmlns="${MDFE_NAMESPACE}" versao="${MDFE_VERSAO}">${infEvento}</eventoMDFe>`;
  return {
    xml,
    eventId,
    chaveAcesso: chMDFe,
    tipoEvento: params.tipoEvento,
    sequencia: seqNum
  };
}

export function buildDetCancMDFe(protocolo: string, justificativa: string): string {
  const nProt = onlyDigits(protocolo);
  const xJust = cleanText(justificativa, 255);
  const erros = [];
  if (!nProt) {
    erros.push({ campo: 'protocolo', mensagem: 'Protocolo de autorizacao obrigatorio' });
  }
  if (xJust.length < 15) {
    erros.push({
      campo: 'justificativa',
      mensagem: 'Justificativa deve ter no minimo 15 caracteres'
    });
  }
  if (erros.length > 0) throw new MDFeValidationError(erros);

  return tagGroup(
    'evCancMDFe',
    tag('descEvento', MDFE_EVENT_DESCRIPTIONS[MDFE_EVENT_TYPES.CANCELAMENTO]) +
      tag('nProt', nProt) +
      tag('xJust', xJust)
  );
}

export function buildDetEncMDFe(params: {
  readonly protocolo: string;
  readonly dataEncerramento?: Date | string;
  readonly uf: string;
  readonly codigoMunicipio: string;
}): string {
  const nProt = onlyDigits(params.protocolo);
  const cUF = /^\d{2}$/.test(params.uf) ? params.uf : resolveUfCode(params.uf);
  const cMun = onlyDigits(params.codigoMunicipio);
  const erros = [];
  if (!nProt) erros.push({ campo: 'protocolo', mensagem: 'Protocolo obrigatorio' });
  if (cUF.length !== 2) erros.push({ campo: 'uf', mensagem: 'UF de encerramento invalida' });
  if (cMun.length !== 7) {
    erros.push({
      campo: 'codigoMunicipio',
      mensagem: 'Codigo IBGE do municipio deve ter 7 digitos'
    });
  }
  if (erros.length > 0) throw new MDFeValidationError(erros);

  const rawDt = params.dataEncerramento ?? new Date();
  const dtEnc =
    typeof rawDt === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(rawDt)
      ? rawDt
      : formatDateOnly(rawDt instanceof Date ? rawDt : new Date(rawDt));

  return tagGroup(
    'evEncMDFe',
    tag('descEvento', MDFE_EVENT_DESCRIPTIONS[MDFE_EVENT_TYPES.ENCERRAMENTO]) +
      tag('nProt', nProt) +
      tag('dtEnc', dtEnc) +
      tag('cUF', cUF) +
      tag('cMun', cMun)
  );
}

export function buildDetIncCondutorMDFe(nome: string, cpf: string): string {
  const xNome = cleanText(nome, 60);
  const cpfDigits = onlyDigits(cpf);
  const erros = [];
  if (xNome.length < 2) erros.push({ campo: 'nome', mensagem: 'Nome do condutor obrigatorio' });
  if (cpfDigits.length !== 11) {
    erros.push({ campo: 'cpf', mensagem: 'CPF do condutor deve ter 11 digitos' });
  }
  if (erros.length > 0) throw new MDFeValidationError(erros);

  return tagGroup(
    'evIncCondutorMDFe',
    tag('descEvento', MDFE_EVENT_DESCRIPTIONS[MDFE_EVENT_TYPES.INCLUSAO_CONDUTOR]) +
      tagGroup('condutor', tag('xNome', xNome) + tag('CPF', cpfDigits))
  );
}

export type IncluirDFeDocumentoInput = {
  readonly codigoMunicipioDescarregamento: string;
  readonly municipioDescarregamento: string;
  readonly chaveNFe: string;
};

export function buildDetIncDFeMDFe(params: {
  readonly protocolo: string;
  readonly codigoMunicipioCarregamento: string;
  readonly municipioCarregamento: string;
  readonly documentos: readonly IncluirDFeDocumentoInput[];
}): string {
  const nProt = onlyDigits(params.protocolo);
  const cMunCar = onlyDigits(params.codigoMunicipioCarregamento);
  const xMunCar = cleanText(params.municipioCarregamento, 60);
  const erros = [];
  if (!nProt) erros.push({ campo: 'protocolo', mensagem: 'Protocolo obrigatorio' });
  if (cMunCar.length !== 7) {
    erros.push({
      campo: 'codigoMunicipioCarregamento',
      mensagem: 'Codigo IBGE do municipio de carregamento deve ter 7 digitos'
    });
  }
  if (!xMunCar) {
    erros.push({
      campo: 'municipioCarregamento',
      mensagem: 'Municipio de carregamento obrigatorio'
    });
  }
  if (!params.documentos || params.documentos.length === 0) {
    erros.push({ campo: 'documentos', mensagem: 'Informe ao menos um DF-e para inclusao' });
  }
  if (erros.length > 0) throw new MDFeValidationError(erros);

  const infDocsXml = params.documentos
    .map((d) =>
      tagGroup(
        'infDoc',
        tag('cMunDescarga', padLeft(onlyDigits(d.codigoMunicipioDescarregamento), 7)) +
          tag('xMunDescarga', cleanText(d.municipioDescarregamento, 60)) +
          tag('chNFe', onlyDigits(d.chaveNFe))
      )
    )
    .join('');

  return tagGroup(
    'evIncDFeMDFe',
    tag('descEvento', MDFE_EVENT_DESCRIPTIONS[MDFE_EVENT_TYPES.INCLUSAO_DFE]) +
      tag('nProt', nProt) +
      tag('cMunCarrega', cMunCar) +
      tag('xMunCarrega', xMunCar) +
      infDocsXml
  );
}

export function buildDetPagtoOperMDFe(params: {
  readonly protocolo: string;
  readonly quantidadeViagens: number;
  readonly numeroViagem: number;
  readonly pagamentos: readonly InformacaoPagamentoProps[];
}): string {
  const nProt = onlyDigits(params.protocolo);
  const erros = [];
  if (!nProt) erros.push({ campo: 'protocolo', mensagem: 'Protocolo obrigatorio' });
  if (!params.pagamentos || params.pagamentos.length === 0) {
    erros.push({
      campo: 'pagamentos',
      mensagem: 'Informe ao menos um grupo de pagamento (infPag)'
    });
  }
  if (erros.length > 0) throw new MDFeValidationError(erros);

  const infViagensXml = tagGroup(
    'infViagens',
    tag('qtdViagens', padLeft(Math.max(1, Math.trunc(params.quantidadeViagens)), 5)) +
      tag('nroViagem', padLeft(Math.max(1, Math.trunc(params.numeroViagem)), 5))
  );

  return tagGroup(
    'evPagtoOperMDFe',
    tag('descEvento', MDFE_EVENT_DESCRIPTIONS[MDFE_EVENT_TYPES.PAGAMENTO_OPERACAO]) +
      tag('nProt', nProt) +
      infViagensXml +
      buildInfPagXml(params.pagamentos)
  );
}
