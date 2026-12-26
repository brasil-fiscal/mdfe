import { formatDateOnly, formatNumber, padLeft, tag, tagGroup } from '@brasil-fiscal/core';
import {
  InfAnttProps,
  InformacaoPagamentoProps,
  ProprietarioVeiculoProps,
  RodoviarioProps
} from '@mdfe/domain/entities';
import {
  cleanText,
  normalizePlaca,
  normalizeRntrc,
  normalizeTpCar,
  normalizeTpRod,
  onlyDigits
} from '@mdfe/shared/helpers/normalizacao';

function formatIsoDateOnly(val: Date | string): string {
  if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val)) {
    return val;
  }
  const d = val instanceof Date ? val : new Date(val);
  return formatDateOnly(d);
}

export function buildInfPagXml(
  pagamentos: readonly InformacaoPagamentoProps[] | undefined
): string {
  if (!pagamentos || pagamentos.length === 0) return '';

  return pagamentos
    .map((p) => {
      let docTag = '';
      if (p.idEstrangeiro) {
        docTag = tag('idEstrangeiro', cleanText(p.idEstrangeiro, 20));
      } else {
        const cnpj = onlyDigits(p.cnpj);
        const cpf = onlyDigits(p.cpf);
        docTag = cnpj.length === 14 ? tag('CNPJ', cnpj) : tag('CPF', padLeft(cpf, 11));
      }

      const compXml = p.componentes
        .map((c) =>
          tagGroup(
            'Comp',
            tag('tpComp', padLeft(onlyDigits(c.tipo), 2)) +
              tag('vComp', formatNumber(c.valor, 2)) +
              (c.descricao ? tag('xComp', cleanText(c.descricao, 60)) : '')
          )
        )
        .join('');

      const prazoXml =
        p.indicadorPagamento === 1 && p.parcelas
          ? p.parcelas
              .map((par) =>
                tagGroup(
                  'infPrazo',
                  tag('nParcela', padLeft(par.numeroParcela, 3)) +
                    tag('dVenc', formatIsoDateOnly(par.dataVencimento)) +
                    tag('vParcela', formatNumber(par.valorParcela, 2))
                )
              )
              .join('')
          : '';

      const banc = p.dadosBancarios;
      let infBancInner = '';
      if (banc.pix) {
        infBancInner = tag('PIX', cleanText(banc.pix, 60));
      } else if (banc.cnpjIpef) {
        infBancInner = tag('CNPJIPEF', onlyDigits(banc.cnpjIpef));
      } else {
        infBancInner =
          tag('codBanco', cleanText(banc.codigoBanco, 5)) +
          tag('codAgencia', cleanText(banc.codigoAgencia, 10));
      }

      return tagGroup(
        'infPag',
        (p.nome ? tag('xNome', cleanText(p.nome, 60)) : '') +
          docTag +
          compXml +
          tag('vContrato', formatNumber(p.valorContrato, 2)) +
          (p.indAltoDesempenho ? tag('indAltoDesemp', '1') : '') +
          tag('indPag', String(p.indicadorPagamento)) +
          (p.valorAdiantamento !== undefined
            ? tag('vAdiant', formatNumber(p.valorAdiantamento, 2))
            : '') +
          (p.indAntecipaAdiantamento ? tag('indAntecipaAdiant', '1') : '') +
          prazoXml +
          (p.tipoAntecipacao ? tag('tpAntecip', p.tipoAntecipacao) : '') +
          tagGroup('infBanc', infBancInner)
      );
    })
    .join('');
}

function buildInfAnttXml(infANTT: InfAnttProps | undefined): string {
  if (!infANTT) return '';

  const rntrc = normalizeRntrc(infANTT.rntrc);

  const ciotXml = (infANTT.ciots ?? [])
    .map((c) => {
      const ciotNum = onlyDigits(c.ciot);
      if (!ciotNum) return '';
      const cnpj = onlyDigits(c.cnpj);
      const cpf = onlyDigits(c.cpf);
      const docTag = cnpj.length === 14 ? tag('CNPJ', cnpj) : tag('CPF', padLeft(cpf, 11));
      return tagGroup('infCIOT', tag('CIOT', ciotNum) + docTag);
    })
    .join('');

  let valePedXml = '';
  if (infANTT.valePedagio && infANTT.valePedagio.dispositivos.length > 0) {
    const dispXml = infANTT.valePedagio.dispositivos
      .map((d) => {
        const cnpjPg = onlyDigits(d.cnpjPagador);
        const cpfPg = onlyDigits(d.cpfPagador);
        let pgTag = '';
        if (cnpjPg.length === 14) {
          pgTag = tag('CNPJPg', cnpjPg);
        } else if (cpfPg.length === 11) {
          pgTag = tag('CPFPg', cpfPg);
        }
        return tagGroup(
          'disp',
          tag('CNPJForn', onlyDigits(d.cnpjFornecedor)) +
            pgTag +
            tag('nCompra', cleanText(d.numeroCompra, 20)) +
            tag('vValePed', formatNumber(d.valor, 2)) +
            (d.tipoValePedagio ? tag('tpValePed', cleanText(d.tipoValePedagio, 2)) : '')
        );
      })
      .join('');
    const categTag = infANTT.valePedagio.categoriaCombVeic
      ? tag('categCombVeic', cleanText(infANTT.valePedagio.categoriaCombVeic, 2))
      : '';
    valePedXml = tagGroup('valePed', dispXml + categTag);
  }

  const contratantesXml = (infANTT.contratantes ?? [])
    .map((ct) => {
      let docTag = '';
      if (ct.idEstrangeiro) {
        docTag = tag('idEstrangeiro', cleanText(ct.idEstrangeiro, 20));
      } else {
        const cnpj = onlyDigits(ct.cnpj);
        const cpf = onlyDigits(ct.cpf);
        if (cnpj.length === 14) {
          docTag = tag('CNPJ', cnpj);
        } else if (cpf.length === 11) {
          docTag = tag('CPF', cpf);
        }
      }
      if (!docTag) return '';

      const infContrato =
        ct.numeroContrato && ct.valorContratoGlobal !== undefined
          ? tagGroup(
              'infContrato',
              tag('NroContrato', cleanText(ct.numeroContrato, 20)) +
                tag('vContratoGlobal', formatNumber(ct.valorContratoGlobal, 2))
            )
          : '';

      return tagGroup(
        'infContratante',
        (ct.nome ? tag('xNome', cleanText(ct.nome, 60)) : '') + docTag + infContrato
      );
    })
    .join('');

  const infPagXml = buildInfPagXml(infANTT.pagamentos);
  const inner =
    (rntrc ? tag('RNTRC', rntrc) : '') + ciotXml + valePedXml + contratantesXml + infPagXml;
  return inner ? tagGroup('infANTT', inner) : '';
}

function buildProprietarioXml(prop: ProprietarioVeiculoProps | undefined): string {
  if (!prop) return '';
  const cnpj = onlyDigits(prop.cnpj);
  const cpf = onlyDigits(prop.cpf);
  if (cnpj.length !== 14 && cpf.length !== 11) return '';

  const docTag = cnpj.length === 14 ? tag('CNPJ', cnpj) : tag('CPF', cpf);
  const ieUf =
    prop.inscricaoEstadual && prop.uf
      ? tag('IE', onlyDigits(prop.inscricaoEstadual)) +
        tag('UF', cleanText(prop.uf, 2).toUpperCase())
      : '';

  return tagGroup(
    'prop',
    docTag +
      tag('RNTRC', normalizeRntrc(prop.rntrc)) +
      tag('xNome', cleanText(prop.nome, 60)) +
      ieUf +
      tag('tpProp', cleanText(prop.tipoProprietario, 1))
  );
}

export function buildRodoXml(rodo: RodoviarioProps, ufEmitenteFallback: string): string {
  const infAnttXml = buildInfAnttXml(rodo.infANTT);

  const condutoresXml = rodo.condutores
    .map((c) =>
      tagGroup(
        'condutor',
        tag('xNome', cleanText(c.nome, 60)) + tag('CPF', padLeft(onlyDigits(c.cpf), 11))
      )
    )
    .join('');

  const ufTracao = cleanText(rodo.ufVeiculo ?? ufEmitenteFallback, 2).toUpperCase();
  const veicTracaoXml = tagGroup(
    'veicTracao',
    (rodo.codigoInterno ? tag('cInt', cleanText(rodo.codigoInterno, 10)) : '') +
      tag('placa', normalizePlaca(rodo.placa)) +
      (rodo.renavam ? tag('RENAVAM', cleanText(rodo.renavam, 11)) : '') +
      tag('tara', String(Math.max(0, Math.trunc(rodo.tara)))) +
      (rodo.capKg !== undefined && rodo.capKg > 0
        ? tag('capKG', String(Math.trunc(rodo.capKg)))
        : '') +
      (rodo.capM3 !== undefined && rodo.capM3 > 0
        ? tag('capM3', String(Math.trunc(rodo.capM3)))
        : '') +
      buildProprietarioXml(rodo.proprietario) +
      condutoresXml +
      tag('tpRod', normalizeTpRod(rodo.tipoRodado)) +
      tag('tpCar', normalizeTpCar(rodo.tipoCarroceria)) +
      tag('UF', ufTracao)
  );

  const reboquesXml = (rodo.reboques ?? [])
    .map((vr) => {
      const ufReb = cleanText(vr.uf ?? ufTracao, 2).toUpperCase();
      return tagGroup(
        'veicReboque',
        (vr.codigoInterno ? tag('cInt', cleanText(vr.codigoInterno, 10)) : '') +
          tag('placa', normalizePlaca(vr.placa)) +
          (vr.renavam ? tag('RENAVAM', cleanText(vr.renavam, 11)) : '') +
          tag('tara', String(Math.max(0, Math.trunc(vr.tara)))) +
          tag('capKG', String(Math.max(0, Math.trunc(vr.capKg)))) +
          (vr.capM3 !== undefined && vr.capM3 > 0
            ? tag('capM3', String(Math.trunc(vr.capM3)))
            : '') +
          buildProprietarioXml(vr.proprietario) +
          tag('tpCar', normalizeTpCar(vr.tipoCarroceria)) +
          tag('UF', ufReb)
      );
    })
    .join('');

  const lacRodoXml = (rodo.lacres ?? [])
    .map((l) => tagGroup('lacRodo', tag('nLacre', cleanText(l, 20))))
    .join('');

  return tagGroup(
    'rodo',
    infAnttXml +
      veicTracaoXml +
      reboquesXml +
      (rodo.codigoAgendamentoPorto
        ? tag('codAgPorto', cleanText(rodo.codigoAgendamentoPorto, 16))
        : '') +
      lacRodoXml
  );
}
