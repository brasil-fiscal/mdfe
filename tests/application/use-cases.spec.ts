import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  CertificateProvider,
  SchemaValidationError,
  SchemaValidator,
  SefazRejectError,
  SefazRequest,
  SefazResponse,
  SefazTransport
} from '@brasil-fiscal/core';
import {
  getMDFeSoapAction,
  getMDFeUrl,
  gunzipBase64,
  isCStatMDFeNaoEncerrado,
  MDFeCore,
  MDFeEnvioIncertoError,
  MDFeTimeoutError
} from '@mdfe/index';
import { buildCompleteMDFeProps, createInMemoryTestCert } from '../fixtures';

function createMockCore(
  responder: (req: SefazRequest) => Promise<SefazResponse>,
  schemaValidator?: SchemaValidator
): { readonly core: MDFeCore; readonly requests: SefazRequest[] } {
  const { cert } = createInMemoryTestCert();
  const requests: SefazRequest[] = [];
  const certificate: CertificateProvider = {
    load: async () => cert
  };
  const transport: SefazTransport = {
    send: async (req) => {
      requests.push(req);
      return responder(req);
    }
  };
  const core = MDFeCore.create({
    pfx: Buffer.alloc(0),
    senha: '',
    ambiente: 'homologacao',
    uf: 'SC',
    certificate,
    transport,
    schemaValidator
  });
  return { core, requests };
}

describe('application/MDFeCore use cases (100% offline)', () => {
  it('should query SVRS statusServico', async () => {
    const { core, requests } = createMockCore(async () => ({
      statusCode: 200,
      xml:
        '<soap12:Envelope xmlns:soap12="http://www.w3.org/2003/05/soap-envelope"><soap12:Body>' +
        '<retConsStatServMDFe versao="3.00"><tpAmb>2</tpAmb><verAplic>SVRS2026</verAplic>' +
        '<cStat>107</cStat><xMotivo>Servico em Operacao</xMotivo><cUF>43</cUF>' +
        '<dhRecbto>2026-12-20T12:00:00-03:00</dhRecbto><tMed>1</tMed></retConsStatServMDFe>' +
        '</soap12:Body></soap12:Envelope>'
    }));

    const res = await core.statusServico();
    assert.equal(res.online, true);
    assert.equal(res.codigoStatus, '107');
    assert.equal(res.tempoMedio, 1);
    assert.equal(requests[0].url, getMDFeUrl('MDFeStatusServico', 'homologacao'));
    assert.equal(requests[0].soapAction, getMDFeSoapAction('MDFeStatusServico'));
  });

  it('should emit MDFe via MDFeRecepcaoSinc (GZip+Base64) and assemble mdfeProc', async () => {
    const props = buildCompleteMDFeProps();
    let capturedBase64 = '';
    const { core, requests } = createMockCore(async (req) => {
      const m = req.xml.match(/<mdfeDadosMsg[^>]*>([^<]+)<\/mdfeDadosMsg>/);
      capturedBase64 = m ? m[1] : '';
      const unzipped = gunzipBase64(capturedBase64);
      const ch = unzipped.match(/Id="MDFe(\d{44})"/)?.[1] ?? '';
      return {
        statusCode: 200,
        xml:
          '<soap12:Envelope xmlns:soap12="http://www.w3.org/2003/05/soap-envelope"><soap12:Body>' +
          '<retMDFe versao="3.00"><cStat>100</cStat><xMotivo>Autorizado</xMotivo>' +
          `<protMDFe versao="3.00"><infProt><tpAmb>2</tpAmb><verAplic>SVRS2026</verAplic><chMDFe>${ch}</chMDFe>` +
          '<dhRecbto>2026-12-20T12:35:00-03:00</dhRecbto><nProt>942260000055555</nProt>' +
          '<cStat>100</cStat><xMotivo>Autorizado o uso do MDF-e</xMotivo></infProt></protMDFe></retMDFe>' +
          '</soap12:Body></soap12:Envelope>'
      };
    });

    const res = await core.emitir(props);
    assert.equal(res.autorizado, true);
    assert.equal(res.protocolo, '942260000055555');
    assert.ok(res.xmlProtocolado.includes('<mdfeProc'));
    assert.ok(res.xmlProtocolado.includes('<protMDFe'));
    assert.equal(requests[0].url, getMDFeUrl('MDFeRecepcaoSinc', 'homologacao'));
    assert.ok(gunzipBase64(capturedBase64).includes('<Signature '));

    const parsed = core.parseXml(res.xmlProtocolado);
    assert.equal(parsed.protocolo?.numeroProtocolo, '942260000055555');
  });

  it('should throw SefazRejectError on rejection 611 and MDFeEnvioIncertoError on timeout', async () => {
    const props = buildCompleteMDFeProps();

    const { core: core611 } = createMockCore(async () => ({
      statusCode: 200,
      xml: '<retMDFe><cStat>611</cStat><xMotivo>Rejeicao: Existe MDF-e nao encerrado para esta placa</xMotivo></retMDFe>'
    }));

    await assert.rejects(
      () => core611.transmitir(props),
      (err: unknown) => {
        assert.ok(err instanceof SefazRejectError);
        assert.equal(err.cStat, '611');
        assert.equal(isCStatMDFeNaoEncerrado(err.cStat), true);
        return true;
      }
    );

    const { core: coreTimeout } = createMockCore(async () => {
      throw new Error('Request timeout ETIMEDOUT');
    });

    await assert.rejects(() => coreTimeout.emitir(props), MDFeEnvioIncertoError);
    await assert.rejects(() => coreTimeout.statusServico(), MDFeTimeoutError);
  });

  it('should block emission when injected SchemaValidator reports invalid XML', async () => {
    const badValidator: SchemaValidator = {
      validate: () => ({
        valid: false,
        errors: [{ field: 'MDFe', message: 'Erro de schema simulado' }]
      })
    };
    const { core } = createMockCore(async () => ({ statusCode: 200, xml: '' }), badValidator);
    await assert.rejects(() => core.emitir(buildCompleteMDFeProps()), SchemaValidationError);
  });

  it('should query protocol (MDFeConsulta) and unclosed MDFes (MDFeConsNaoEnc)', async () => {
    const chave = '42261211222333000181580010000010501000543210';
    const { core, requests } = createMockCore(async (req) => {
      if (req.url.includes('MDFeConsulta')) {
        return {
          statusCode: 200,
          xml:
            '<retConsSitMDFe versao="3.00"><cStat>132</cStat><xMotivo>Encerramento homologado</xMotivo>' +
            `<protMDFe versao="3.00"><infProt><chMDFe>${chave}</chMDFe><nProt>942260000012345</nProt>` +
            '<dhRecbto>2026-12-20T12:35:00-03:00</dhRecbto></infProt></protMDFe>' +
            '<procEventoMDFe versao="3.00"><eventoMDFe/></procEventoMDFe></retConsSitMDFe>'
        };
      }
      return {
        statusCode: 200,
        xml:
          '<retConsMDFeNaoEnc versao="3.00"><tpAmb>2</tpAmb><verAplic>SVRS2026</verAplic>' +
          '<cStat>111</cStat><xMotivo>Consulta cadastro com uma ocorrencia</xMotivo><cUF>43</cUF>' +
          `<infMDFe><chMDFe>${chave}</chMDFe><nProt>942260000012345</nProt></infMDFe></retConsMDFeNaoEnc>`
      };
    });

    const sit = await core.consultar(chave);
    assert.equal(sit.encerrado, true);
    assert.equal(sit.protocolo, '942260000012345');
    assert.equal(sit.eventos.length, 1);

    const naoEnc = await core.consultarNaoEncerrados('11.222.333/0001-81');
    assert.equal(naoEnc.codigoStatus, '111');
    assert.equal(naoEnc.documentos.length, 1);
    assert.equal(naoEnc.documentos[0].chaveAcesso, chave);
    assert.ok(requests[1].xml.includes('<xServ>CONSULTAR NÃO ENCERRADOS</xServ>'));
    assert.ok(requests[1].xml.includes('<CNPJ>11222333000181</CNPJ>'));
  });

  it('should execute all 5 MDFe events with signed XML and procEventoMDFe', async () => {
    const chave = '42261211222333000181580010000010501000543210';
    const { core, requests } = createMockCore(async () => ({
      statusCode: 200,
      xml:
        '<retEventoMDFe versao="3.00"><infEvento><cStat>135</cStat><xMotivo>Evento registrado e vinculado</xMotivo>' +
        `<chMDFe>${chave}</chMDFe><dhRegEvento>2026-12-20T14:00:00-03:00</dhRegEvento><nProt>942260000077777</nProt></infEvento></retEventoMDFe>`
    }));

    const rCanc = await core.cancelar({
      chaveAcesso: chave,
      cnpj: '11222333000181',
      protocolo: '942260000012345',
      justificativa: 'CANCELAMENTO POR ERRO NO PERCURSO'
    });
    assert.equal(rCanc.sucesso, true);
    assert.ok(rCanc.xmlProtocolado.includes('<procEventoMDFe'));

    const rEnc = await core.encerrar({
      chaveAcesso: chave,
      cnpj: '11222333000181',
      protocolo: '942260000012345',
      uf: 'SP',
      codigoMunicipio: '3550308'
    });
    assert.equal(rEnc.codigoStatus, '135');

    const rCond = await core.incluirCondutor({
      chaveAcesso: chave,
      cnpj: '11222333000181',
      nome: 'CARLOS CONDUTOR',
      cpfCondutor: '11122233344'
    });
    assert.equal(rCond.sucesso, true);

    const rDfe = await core.incluirDFe({
      chaveAcesso: chave,
      cnpj: '11222333000181',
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
    });
    assert.equal(rDfe.sucesso, true);

    const rPag = await core.pagamentoOperacao({
      chaveAcesso: chave,
      cnpj: '11222333000181',
      protocolo: '942260000012345',
      quantidadeViagens: 1,
      numeroViagem: 1,
      pagamentos: [
        {
          cnpj: '22333444000155',
          componentes: [{ tipo: '04', valor: 3500 }],
          valorContrato: 3500,
          indicadorPagamento: 0,
          dadosBancarios: { pix: 'chave@pix.test' }
        }
      ]
    });
    assert.equal(rPag.sucesso, true);
    assert.equal(requests.length, 5);
    for (const req of requests) {
      assert.ok(req.xml.includes('<Signature '));
      assert.equal(req.url, getMDFeUrl('MDFeRecepcaoEvento', 'homologacao'));
    }
  });
});
