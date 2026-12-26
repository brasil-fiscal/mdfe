import { formatNumber, padLeft, tag, tagGroup } from '@brasil-fiscal/core';
import {
  AutorizadoXmlProps,
  InformacoesAdicionaisProps,
  LocalLotacaoProps,
  ProdutoPredominanteProps,
  ResponsavelTecnicoProps,
  SeguroProps,
  TotaisProps
} from '@mdfe/domain/entities';
import { cleanText, normalizeCep8, onlyDigits } from '@mdfe/shared/helpers/normalizacao';

export function buildSegXml(seguros: readonly SeguroProps[] | undefined): string {
  if (!seguros || seguros.length === 0) return '';

  return seguros
    .map((s) => {
      const cnpjResp = onlyDigits(s.cnpjResponsavel);
      const cpfResp = onlyDigits(s.cpfResponsavel);
      const respDoc =
        cnpjResp.length === 14
          ? tag('CNPJ', cnpjResp)
          : cpfResp.length === 11
            ? tag('CPF', cpfResp)
            : '';

      const infResp = tagGroup('infResp', tag('respSeg', String(s.responsavel)) + respDoc);

      const infSeg = s.seguradora
        ? tagGroup(
            'infSeg',
            tag('xSeg', cleanText(s.seguradora.nome, 30)) +
              (onlyDigits(s.seguradora.cnpj).length === 14
                ? tag('CNPJ', onlyDigits(s.seguradora.cnpj))
                : '')
          )
        : '';

      const averbXml = (s.numerosAverbacao ?? [])
        .map((a) => tag('nAver', cleanText(a, 40)))
        .join('');

      return tagGroup(
        'seg',
        infResp +
          infSeg +
          (s.numeroApolice ? tag('nApol', cleanText(s.numeroApolice, 20)) : '') +
          averbXml
      );
    })
    .join('');
}

function buildLocalLotacaoTag(tagName: string, local: LocalLotacaoProps | undefined): string {
  if (!local) return '';
  const cep = normalizeCep8(local.cep);
  if (cep.length === 8) {
    return tagGroup(tagName, tag('CEP', cep));
  }
  if (local.latitude && local.longitude) {
    return tagGroup(
      tagName,
      tag('latitude', cleanText(local.latitude, 10)) +
        tag('longitude', cleanText(local.longitude, 11))
    );
  }
  return '';
}

export function buildProdPredXml(prod: ProdutoPredominanteProps | undefined): string {
  if (!prod || !cleanText(prod.descricao)) return '';

  const tpCarga = padLeft(onlyDigits(prod.tipoCarga || '05') || '05', 2);
  const xProd = cleanText(prod.descricao, 120);
  const cEAN = cleanText(prod.ean, 14);
  const ncm = onlyDigits(prod.ncm).slice(0, 8);

  const car = buildLocalLotacaoTag('infLocalCarrega', prod.localCarregamento);
  const des = buildLocalLotacaoTag('infLocalDescarrega', prod.localDescarregamento);
  const infLotacao = car && des ? tagGroup('infLotacao', car + des) : '';

  return tagGroup(
    'prodPred',
    tag('tpCarga', tpCarga) +
      tag('xProd', xProd) +
      (cEAN ? tag('cEAN', cEAN) : '') +
      (ncm ? tag('NCM', ncm) : '') +
      infLotacao
  );
}

export function buildTotXml(
  totais: TotaisProps | undefined,
  counts: {
    readonly quantidadeCTe: number;
    readonly quantidadeNFe: number;
    readonly quantidadeMDFe: number;
  }
): string {
  const qCTe = totais?.quantidadeCTe ?? counts.quantidadeCTe;
  const qNFe = totais?.quantidadeNFe ?? counts.quantidadeNFe;
  const qMDFe = totais?.quantidadeMDFe ?? counts.quantidadeMDFe;
  const vCarga = totais?.valorCarga ?? 0;
  const cUnid = totais?.unidadeMedida ?? '01';
  const qCarga = totais?.pesoCarga ?? 0;

  return tagGroup(
    'tot',
    (qCTe > 0 ? tag('qCTe', String(qCTe)) : '') +
      (qNFe > 0 ? tag('qNFe', String(qNFe)) : '') +
      (qMDFe > 0 ? tag('qMDFe', String(qMDFe)) : '') +
      tag('vCarga', formatNumber(vCarga, 2)) +
      tag('cUnid', cUnid) +
      tag('qCarga', formatNumber(qCarga, 4))
  );
}

export function buildLacresXml(lacres: readonly string[] | undefined): string {
  if (!lacres || lacres.length === 0) return '';
  return lacres.map((l) => tagGroup('lacres', tag('nLacre', cleanText(l, 60)))).join('');
}

export function buildAutXml(autorizados: readonly AutorizadoXmlProps[] | undefined): string {
  if (!autorizados || autorizados.length === 0) return '';
  return autorizados
    .map((a) => {
      const cnpj = onlyDigits(a.cnpj);
      const cpf = onlyDigits(a.cpf);
      if (cnpj.length === 14) return tagGroup('autXML', tag('CNPJ', cnpj));
      if (cpf.length === 11) return tagGroup('autXML', tag('CPF', cpf));
      return '';
    })
    .join('');
}

export function buildInfAdicXml(
  infAdic: InformacoesAdicionaisProps | undefined,
  informacoesComplementares?: string
): string {
  const fisco = cleanText(infAdic?.fisco, 2000);
  const cpl = cleanText(infAdic?.complementares ?? informacoesComplementares, 5000);
  if (!fisco && !cpl) return '';
  return tagGroup(
    'infAdic',
    (fisco ? tag('infAdFisco', fisco) : '') + (cpl ? tag('infCpl', cpl) : '')
  );
}

export function buildInfRespTecXml(respTec: ResponsavelTecnicoProps | undefined): string {
  if (!respTec) return '';
  const cnpj = onlyDigits(respTec.cnpj);
  if (cnpj.length !== 14) return '';

  return tagGroup(
    'infRespTec',
    tag('CNPJ', cnpj) +
      tag('xContato', cleanText(respTec.contato, 60)) +
      tag('email', cleanText(respTec.email, 60)) +
      tag('fone', onlyDigits(respTec.telefone).slice(0, 14)) +
      (respTec.idCsrt ? tag('idCSRT', cleanText(respTec.idCsrt, 2)) : '') +
      (respTec.hashCsrt ? tag('hashCSRT', respTec.hashCsrt.trim()) : '')
  );
}
