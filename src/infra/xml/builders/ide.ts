import { formatDate, padLeft, tag, tagGroup } from '@brasil-fiscal/core';
import { MDFe } from '@mdfe/domain/entities';
import { MDFE_MODELO } from '@mdfe/shared/namespace';
import { cleanText, onlyDigits, resolveUfCode } from '@mdfe/shared/helpers/normalizacao';

export type IdeBuildParams = {
  readonly mdfe: MDFe;
  readonly ambiente: 1 | 2;
  readonly codigoNumerico: string;
  readonly digitoVerificador: string;
  readonly dhEmi: string;
};

export function buildIdeXml(params: IdeBuildParams): string {
  const { mdfe, ambiente, codigoNumerico, digitoVerificador, dhEmi } = params;
  const ide = mdfe.identificacao;
  const cUF = resolveUfCode(mdfe.emitente.endereco.uf);
  const ufIni = cleanText(ide.ufInicio, 2).toUpperCase();
  const ufFim = cleanText(ide.ufFim, 2).toUpperCase();
  const verProc = cleanText(ide.versaoProcesso ?? '1.0.0', 20);
  const tpEmis = String(ide.tipoEmissao ?? 1);
  const offset = ide.utcOffset ?? '-03:00';

  const infMunCarregaXml = mdfe.municipiosCarregamento
    .map((m) =>
      tagGroup(
        'infMunCarrega',
        tag('cMunCarrega', padLeft(onlyDigits(m.codigoMunicipio), 7)) +
          tag('xMunCarrega', cleanText(m.municipio, 60))
      )
    )
    .join('');

  const infPercursoXml = (mdfe.percurso ?? [])
    .map((p) => tagGroup('infPercurso', tag('UFPer', cleanText(p.ufPercurso, 2).toUpperCase())))
    .join('');

  let dhIniViagemXml = '';
  if (ide.dataHoraInicioViagem) {
    const val =
      typeof ide.dataHoraInicioViagem === 'string' &&
      /^\d{4}-\d{2}-\d{2}T/.test(ide.dataHoraInicioViagem)
        ? ide.dataHoraInicioViagem
        : formatDate(
            ide.dataHoraInicioViagem instanceof Date
              ? ide.dataHoraInicioViagem
              : new Date(ide.dataHoraInicioViagem),
            offset
          );
    dhIniViagemXml = tag('dhIniViagem', val);
  }

  return tagGroup(
    'ide',
    tag('cUF', cUF) +
      tag('tpAmb', String(ambiente)) +
      tag('tpEmit', String(ide.tipoEmitente)) +
      (ide.tipoTransportador !== undefined ? tag('tpTransp', String(ide.tipoTransportador)) : '') +
      tag('mod', MDFE_MODELO) +
      tag('serie', String(ide.serie)) +
      tag('nMDF', String(ide.numero)) +
      tag('cMDF', codigoNumerico) +
      tag('cDV', digitoVerificador) +
      tag('modal', String(ide.modal)) +
      tag('dhEmi', dhEmi) +
      tag('tpEmis', tpEmis) +
      tag('procEmi', '0') +
      tag('verProc', verProc) +
      tag('UFIni', ufIni) +
      tag('UFFim', ufFim) +
      infMunCarregaXml +
      infPercursoXml +
      dhIniViagemXml +
      (ide.indCanalVerde ? tag('indCanalVerde', '1') : '') +
      (ide.indCarregaPosterior ? tag('indCarregaPosterior', '1') : '')
  );
}
