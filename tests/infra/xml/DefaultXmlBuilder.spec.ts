import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DefaultXmlBuilder, MDFe, MDFE_VERSAO } from '@mdfe/index';
import { buildCompleteMDFeProps } from '../../fixtures';

describe('infra/xml/DefaultXmlBuilder', () => {
  it('should build complete MDFe v3.00 XML in strict XSD element order', () => {
    const builder = new DefaultXmlBuilder();
    const mdfe = new MDFe(buildCompleteMDFeProps());
    const result = builder.build(mdfe, { ordenarDocumentos: true });

    assert.equal(result.chaveAcesso.length, 44);
    assert.equal(result.totais.quantidadeCTe, 1);
    assert.equal(result.totais.quantidadeNFe, 2);

    const snippets = [
      `<infMDFe Id="MDFe${result.chaveAcesso}" versao="${MDFE_VERSAO}">`,
      '<infMunCarrega><cMunCarrega>4106902</cMunCarrega><xMunCarrega>CURITIBA</xMunCarrega></infMunCarrega>',
      '<infPercurso><UFPer>PR</UFPer></infPercurso>',
      '<infModal versaoModal="3.00">',
      '<infANTT><RNTRC>12345678</RNTRC>',
      '<infCIOT><CIOT>123456789012</CIOT><CNPJ>22333444000155</CNPJ></infCIOT>',
      '<valePed><disp><CNPJForn>33444555000122</CNPJForn><CNPJPg>22333444000155</CNPJPg><nCompra>98765</nCompra><vValePed>150.50</vValePed><tpValePed>01</tpValePed></disp><categCombVeic>04</categCombVeic></valePed>',
      '<infContratante><xNome>INDUSTRIA CONTRATANTE SA</xNome><CNPJ>22333444000155</CNPJ><infContrato><NroContrato>CTR-001</NroContrato><vContratoGlobal>50000.00</vContratoGlobal></infContrato></infContratante>',
      '<infPag><xNome>INDUSTRIA CONTRATANTE SA</xNome><CNPJ>22333444000155</CNPJ><Comp><tpComp>01</tpComp><vComp>1200.00</vComp><xComp>VALE PEDAGIO</xComp></Comp>',
      '<infBanc><PIX>financeiro@exemplo.test</PIX></infBanc></infPag>',
      '<veicTracao><cInt>10</cInt><placa>ABC1D23</placa>',
      '<condutor><xNome>JOAO DA SILVA</xNome><CPF>12345678901</CPF></condutor>',
      '<veicReboque><cInt>11</cInt><placa>XYZ9E88</placa>',
      '<infCTe><chCTe>42261211222333000181570010000000011000000019</chCTe></infCTe><infNFe><chNFe>42261211222333000181550010000000011000000015</chNFe></infNFe><infNFe><chNFe>42261211222333000181550010000000021000000023</chNFe></infNFe>',
      '<seg><infResp><respSeg>1</respSeg><CNPJ>11222333000181</CNPJ></infResp>',
      '<prodPred><tpCarga>05</tpCarga><xProd>CARGA GERAL DIVERSA</xProd><NCM>84713012</NCM><infLotacao><infLocalCarrega><CEP>80010000</CEP></infLocalCarrega><infLocalDescarrega><CEP>01001000</CEP></infLocalDescarrega></infLotacao></prodPred>',
      '<tot><qCTe>1</qCTe><qNFe>2</qNFe><vCarga>15200.50</vCarga><cUnid>01</cUnid><qCarga>12500.2500</qCarga></tot>',
      '<lacres><nLacre>LACRE01</nLacre></lacres>',
      '<autXML><CNPJ>55666777000188</CNPJ></autXML>',
      '<infAdic><infAdFisco>ISENTO CONFORME CONVENIO</infAdFisco><infCpl>CARGA CONFERIDA NO EMBARQUE</infCpl></infAdic>',
      '<infRespTec><CNPJ>99888777000166</CNPJ>',
      '<infMDFeSupl><qrCodMDFe><![CDATA[https://dfe-portal.svrs.rs.gov.br/mdfe/qrCode?'
    ];

    let lastIdx = -1;
    for (const snippet of snippets) {
      const idx = result.xml.indexOf(snippet);
      assert.ok(idx > lastIdx, `Tag ausente ou fora de ordem: ${snippet}`);
      lastIdx = idx;
    }
  });
});
