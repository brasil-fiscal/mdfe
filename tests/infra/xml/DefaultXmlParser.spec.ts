import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildEventoMDFeXml,
  DefaultXmlBuilder,
  MDFe,
  MDFE_EVENT_TYPES,
  MDFeError,
  montarMDFeProc,
  montarProcEventoMDFe,
  parseEventoMDFe,
  parseMDFe
} from '@mdfe/index';
import {
  buildDetCancMDFe,
  buildDetEncMDFe,
  buildDetIncCondutorMDFe,
  buildDetIncDFeMDFe,
  buildDetPagtoOperMDFe
} from '@mdfe/infra/xml/evento';
import { buildCompleteMDFeProps } from '../../fixtures';

describe('infra/xml/DefaultXmlParser', () => {
  it('should round-trip DefaultXmlBuilder -> parseMDFe -> new MDFe with mdfeProc', () => {
    const built = new DefaultXmlBuilder().build(new MDFe(buildCompleteMDFeProps()));
    const protXml =
      '<protMDFe versao="3.00"><infProt><tpAmb>2</tpAmb><verAplic>SVRS2026</verAplic>' +
      `<chMDFe>${built.chaveAcesso}</chMDFe><dhRecbto>2026-12-20T12:31:00-03:00</dhRecbto>` +
      '<nProt>942260000012345</nProt><digVal>abc==</digVal><cStat>100</cStat>' +
      '<xMotivo>Autorizado o uso do MDF-e</xMotivo></infProt></protMDFe>';

    const mdfeProc = montarMDFeProc(built.xml, protXml);
    const parsed = parseMDFe(mdfeProc);

    assert.equal(parsed.versao, '3.00');
    assert.equal(parsed.chaveAcesso, built.chaveAcesso);
    assert.equal(parsed.mdfe.identificacao.numero, 1050);
    assert.equal(parsed.mdfe.identificacao.ufInicio, 'SC');
    assert.equal(parsed.mdfe.identificacao.ufFim, 'SP');
    assert.equal(parsed.mdfe.emitente.cnpj, '11222333000181');
    assert.equal(parsed.mdfe.rodoviario?.placa, 'ABC1D23');
    assert.equal(parsed.mdfe.rodoviario?.infANTT?.rntrc, '12345678');
    assert.equal(parsed.mdfe.rodoviario?.infANTT?.ciots?.[0]?.ciot, '123456789012');
    assert.equal(
      parsed.mdfe.rodoviario?.infANTT?.pagamentos?.[0]?.dadosBancarios.pix,
      'financeiro@exemplo.test'
    );
    assert.equal(parsed.mdfe.rodoviario?.reboques?.[0]?.placa, 'XYZ9E88');
    assert.equal(parsed.mdfe.municipiosDescarregamento[0].documentos.length, 3);
    assert.equal(parsed.mdfe.seguros?.[0]?.numeroApolice, 'APOL998877');
    assert.equal(parsed.mdfe.produtoPredominante?.ncm, '84713012');
    assert.equal(parsed.totais.valorCarga, 15200.5);
    assert.equal(parsed.totais.pesoCarga, 12500.25);
    assert.equal(parsed.protocolo?.numeroProtocolo, '942260000012345');
    assert.equal(parsed.protocolo?.codigoStatus, '100');
    assert.ok(parsed.suplementar?.qrCode.includes(built.chaveAcesso));

    // Reconstrucao de entidade MDFe a partir do objeto deserializado
    const rebuilt = new DefaultXmlBuilder().build(new MDFe(parsed.mdfe));
    assert.equal(rebuilt.chaveAcesso, built.chaveAcesso);
  });

  it('should parse procEventoMDFe for all 5 supported event types', () => {
    const chave = '42261211222333000181580010000010501000543210';
    const retXml =
      '<retEventoMDFe versao="3.00"><infEvento><tpAmb>2</tpAmb><verAplic>SVRS2026</verAplic>' +
      `<cOrgao>42</cOrgao><cStat>135</cStat><xMotivo>Evento registrado</xMotivo><chMDFe>${chave}</chMDFe>` +
      '<dhRegEvento>2026-12-20T13:00:00-03:00</dhRegEvento><nProt>942260000099999</nProt></infEvento></retEventoMDFe>';

    // 110111 Cancelamento
    const canc = buildEventoMDFeXml({
      chaveAcesso: chave,
      cnpj: '11222333000181',
      tipoEvento: MDFE_EVENT_TYPES.CANCELAMENTO,
      ambiente: 2,
      detEventoInnerXml: buildDetCancMDFe('942260000012345', 'ERRO DE DIGITACAO NO MANIFESTO')
    });
    const parsedCanc = parseEventoMDFe(montarProcEventoMDFe(canc.xml, retXml));
    assert.equal(parsedCanc.tipoEvento, '110111');
    assert.equal(parsedCanc.detalhe.justificativa, 'ERRO DE DIGITACAO NO MANIFESTO');
    assert.equal(parsedCanc.retorno?.numeroProtocolo, '942260000099999');

    // 110112 Encerramento
    const enc = buildEventoMDFeXml({
      chaveAcesso: chave,
      cnpj: '11222333000181',
      tipoEvento: MDFE_EVENT_TYPES.ENCERRAMENTO,
      ambiente: 2,
      detEventoInnerXml: buildDetEncMDFe({
        protocolo: '942260000012345',
        dataEncerramento: '2026-12-21',
        uf: 'SP',
        codigoMunicipio: '3550308'
      })
    });
    const parsedEnc = parseEventoMDFe(enc.xml);
    assert.equal(parsedEnc.tipoEvento, '110112');
    assert.equal(parsedEnc.detalhe.codigoUf, '35');
    assert.equal(parsedEnc.detalhe.codigoMunicipio, '3550308');

    // 110114 Inclusao Condutor
    const cond = buildEventoMDFeXml({
      chaveAcesso: chave,
      cnpj: '11222333000181',
      tipoEvento: MDFE_EVENT_TYPES.INCLUSAO_CONDUTOR,
      ambiente: 2,
      detEventoInnerXml: buildDetIncCondutorMDFe('MARIA MOTORISTA', '98765432100')
    });
    const parsedCond = parseEventoMDFe(cond.xml);
    assert.equal(parsedCond.detalhe.condutor?.nome, 'MARIA MOTORISTA');
    assert.equal(parsedCond.detalhe.condutor?.cpf, '98765432100');

    // 110115 Inclusao DF-e
    const dfe = buildEventoMDFeXml({
      chaveAcesso: chave,
      cnpj: '11222333000181',
      tipoEvento: MDFE_EVENT_TYPES.INCLUSAO_DFE,
      ambiente: 2,
      detEventoInnerXml: buildDetIncDFeMDFe({
        protocolo: '942260000012345',
        codigoMunicipioCarregamento: '4106902',
        municipioCarregamento: 'CURITIBA',
        documentos: [
          {
            codigoMunicipioDescarregamento: '3550308',
            municipioDescarregamento: 'SAO PAULO',
            chaveNFe: '42261211222333000181550010000000011000000015'
          }
        ]
      })
    });
    const parsedDfe = parseEventoMDFe(dfe.xml);
    assert.equal(
      parsedDfe.detalhe.documentos?.[0]?.chaveNFe,
      '42261211222333000181550010000000011000000015'
    );

    // 110116 Pagamento Operacao
    const pag = buildEventoMDFeXml({
      chaveAcesso: chave,
      cnpj: '11222333000181',
      tipoEvento: MDFE_EVENT_TYPES.PAGAMENTO_OPERACAO,
      ambiente: 2,
      detEventoInnerXml: buildDetPagtoOperMDFe({
        protocolo: '942260000012345',
        quantidadeViagens: 2,
        numeroViagem: 1,
        pagamentos: [
          {
            cnpj: '22333444000155',
            componentes: [{ tipo: '04', valor: 2500 }],
            valorContrato: 2500,
            indicadorPagamento: 0,
            dadosBancarios: { codigoBanco: '341', codigoAgencia: '0001' }
          }
        ]
      })
    });
    const parsedPag = parseEventoMDFe(pag.xml);
    assert.equal(parsedPag.detalhe.viagens?.quantidadeViagens, 2);
    assert.equal(parsedPag.detalhe.pagamentos?.[0]?.valorContrato, 2500);
  });

  it('should throw MDFeError on malformed or empty XML', () => {
    assert.throws(() => parseMDFe(''), MDFeError);
    assert.throws(() => parseMDFe('<root><unclosed></root>'), MDFeError);
    assert.throws(() => parseMDFe('<NFe><infNFe/></NFe>'), MDFeError);
  });
});
