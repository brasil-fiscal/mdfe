import assert from 'node:assert/strict';
import { generateKeyPairSync } from 'node:crypto';
import { describe, it } from 'node:test';
import {
  buildMDFeQrCodeUrl,
  generateMDFeAccessKey,
  gunzipBase64,
  gzipBase64,
  isCStatMDFeNaoEncerrado,
  montarMensagemMDFeNaoEncerrado,
  normalizeCep8,
  normalizePlaca,
  normalizeRntrc,
  normalizeTpCar,
  normalizeTpRod,
  parseMDFeAccessKey
} from '@mdfe/index';

describe('shared/helpers', () => {
  it('should generate valid 44-digit MDFe access key with mod 11', () => {
    const res = generateMDFeAccessKey({
      uf: 'SC',
      dataEmissao: '2026-12-20T15:30:00-03:00',
      documentoEmitente: '11.222.333/0001-81',
      serie: 1,
      numero: 1050,
      tipoEmissao: 1,
      codigoNumerico: '54321'
    });

    assert.equal(res.chaveAcesso.length, 44);
    assert.equal(res.chaveAcesso.slice(0, 2), '42');
    assert.equal(res.chaveAcesso.slice(2, 6), '2612');
    assert.equal(res.chaveAcesso.slice(6, 20), '11222333000181');
    assert.equal(res.chaveAcesso.slice(20, 22), '58');
    assert.equal(res.chaveAcesso.slice(22, 25), '001');
    assert.equal(res.chaveAcesso.slice(25, 34), '000001050');
    assert.equal(res.codigoNumerico, '00054321');

    const parsed = parseMDFeAccessKey(res.chaveAcesso);
    assert.ok(parsed);
    assert.equal(parsed.modelo, '58');
    assert.equal(parsed.serie, 1);
    assert.equal(parsed.numero, 1050);
    assert.equal(parsed.digitoVerificador, res.digitoVerificador);
  });

  it('should normalize RNTRC to 8 digits, placa, CEP and vehicle codes', () => {
    assert.equal(normalizeRntrc('012345678'), '12345678');
    assert.equal(normalizeRntrc('12345'), '00012345');
    assert.equal(normalizeRntrc(''), '');
    assert.equal(normalizePlaca('abc-1d23'), 'ABC1D23');
    assert.equal(normalizeCep8('89010-000'), '89010000');
    assert.equal(normalizeCep8('1001000'), '01001000');
    assert.equal(normalizeTpRod('2'), '02');
    assert.equal(normalizeTpRod('99'), '01');
    assert.equal(normalizeTpCar('5'), '05');
    assert.equal(normalizeTpCar('99'), '00');
  });

  it('should build QR Code URL for normal and contingency modes', () => {
    const chave = '42261211222333000181580010000010501000543210';
    const urlNormal = buildMDFeQrCodeUrl({ chaveAcesso: chave, ambiente: 'homologacao' });
    assert.equal(
      urlNormal,
      `https://dfe-portal.svrs.rs.gov.br/mdfe/qrCode?chMDFe=${chave}&tpAmb=2`
    );

    const { privateKey } = generateKeyPairSync('rsa', {
      modulusLength: 2048,
      privateKeyEncoding: { type: 'pkcs1', format: 'pem' },
      publicKeyEncoding: { type: 'spki', format: 'pem' }
    });
    const urlCont = buildMDFeQrCodeUrl({
      chaveAcesso: chave,
      ambiente: 1,
      tipoEmissao: 2,
      privateKey
    });
    assert.ok(urlCont.includes(`chMDFe=${chave}&tpAmb=1&sign=`));
  });

  it('should compress and decompress XML via gzipBase64', () => {
    const sample = '<MDFe xmlns="http://www.portalfiscal.inf.br/mdfe"><infMDFe/></MDFe>';
    const encoded = gzipBase64(sample);
    assert.equal(gunzipBase64(encoded), sample);
  });

  it('should parse and format rejection 610/611/686 helper message', () => {
    assert.equal(isCStatMDFeNaoEncerrado('611'), true);
    assert.equal(isCStatMDFeNaoEncerrado(686), true);
    assert.equal(isCStatMDFeNaoEncerrado('100'), false);

    const info = montarMensagemMDFeNaoEncerrado(
      611,
      'Rejeicao: Existe MDF-e nao encerrado [chMDFe:41261211222333000181580010000009231000123456][Protocolo:941260000012345]'
    );
    assert.equal(info.chaveAcesso, '41261211222333000181580010000009231000123456');
    assert.equal(info.protocolo, '941260000012345');
    assert.equal(info.serie, 1);
    assert.equal(info.numero, 923);
    assert.ok(info.mensagem.includes('11.222.333/0001-81'));
    assert.ok(info.mensagem.includes('Rejeicao SEFAZ 611'));
  });
});
