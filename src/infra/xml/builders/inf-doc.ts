import { padLeft, tag, tagGroup } from '@brasil-fiscal/core';
import {
  DocumentoVinculadoProps,
  MunicipioDescarregamento,
  TipoDocumentoVinculado
} from '@mdfe/domain/entities';
import { cleanText, onlyDigits } from '@mdfe/shared/helpers/normalizacao';

export type InfDocBuildResult = {
  readonly xml: string;
  readonly quantidadeCTe: number;
  readonly quantidadeNFe: number;
  readonly quantidadeMDFe: number;
};

function inferDocumentType(doc: DocumentoVinculadoProps): TipoDocumentoVinculado {
  if (doc.tipo) return doc.tipo;
  const digits = onlyDigits(doc.chaveAcesso);
  const modelo = digits.slice(20, 22);
  if (modelo === '57') return 'cte';
  if (modelo === '58') return 'mdfe';
  return 'nfe';
}

export function buildInfDocXml(
  municipios: readonly MunicipioDescarregamento[],
  ordenarDocumentos = false
): InfDocBuildResult {
  let quantidadeCTe = 0;
  let quantidadeNFe = 0;
  let quantidadeMDFe = 0;

  const munBlocks = municipios
    .map((mun) => {
      const cMun = padLeft(onlyDigits(mun.codigoMunicipio), 7);
      const xMun = cleanText(mun.municipio, 60);

      const docs = ordenarDocumentos
        ? [...mun.documentos].sort((a, b) =>
            onlyDigits(a.chaveAcesso).localeCompare(onlyDigits(b.chaveAcesso))
          )
        : mun.documentos;

      // XSD MDF-e v3.00 exige ordem: infCTe* -> infNFe* -> infMDFeTransp*
      const ctes: DocumentoVinculadoProps[] = [];
      const nfes: DocumentoVinculadoProps[] = [];
      const mdfes: DocumentoVinculadoProps[] = [];

      for (const doc of docs) {
        const tipo = inferDocumentType(doc);
        if (tipo === 'cte') ctes.push(doc);
        else if (tipo === 'mdfe') mdfes.push(doc);
        else nfes.push(doc);
      }

      let docsXml = '';

      for (const cte of ctes) {
        const ch = onlyDigits(cte.chaveAcesso);
        if (ch.length !== 44) continue;
        docsXml += tagGroup(
          'infCTe',
          tag('chCTe', ch) +
            (cte.segCodBarra ? tag('SegCodBarra', onlyDigits(cte.segCodBarra)) : '') +
            (cte.indReentrega === 1 ? tag('indReentrega', '1') : '')
        );
        quantidadeCTe++;
      }

      for (const nfe of nfes) {
        const ch = onlyDigits(nfe.chaveAcesso);
        if (ch.length !== 44) continue;
        docsXml += tagGroup(
          'infNFe',
          tag('chNFe', ch) +
            (nfe.segCodBarra ? tag('SegCodBarra', onlyDigits(nfe.segCodBarra)) : '') +
            (nfe.indReentrega === 1 ? tag('indReentrega', '1') : '')
        );
        quantidadeNFe++;
      }

      for (const md of mdfes) {
        const ch = onlyDigits(md.chaveAcesso);
        if (ch.length !== 44) continue;
        docsXml += tagGroup(
          'infMDFeTransp',
          tag('chMDFe', ch) + (md.indReentrega === 1 ? tag('indReentrega', '1') : '')
        );
        quantidadeMDFe++;
      }

      return tagGroup(
        'infMunDescarga',
        tag('cMunDescarga', cMun) + tag('xMunDescarga', xMun) + docsXml
      );
    })
    .join('');

  return {
    xml: tagGroup('infDoc', munBlocks),
    quantidadeCTe,
    quantidadeNFe,
    quantidadeMDFe
  };
}
