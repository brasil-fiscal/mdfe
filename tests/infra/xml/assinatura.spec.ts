import assert from 'node:assert/strict';
import { createVerify } from 'node:crypto';
import { describe, it } from 'node:test';
import { canonicalize, DefaultXmlSigner } from '@brasil-fiscal/core';
import {
  buildEventoMDFeXml,
  DefaultXmlBuilder,
  MDFe,
  MDFE_EVENT_TYPES,
  MDFE_SIGNABLE_ELEMENTS,
  signEventoMDFeXml,
  signMDFeXml
} from '@mdfe/index';
import { buildCompleteMDFeProps, createInMemoryTestCert } from '../../fixtures';

describe('infra/xml/assinatura', () => {
  it('should sign <infMDFe> preserving </infMDFe><infMDFeSupl><Signature> order and valid RSA-SHA1', () => {
    const { cert, publicKey } = createInMemoryTestCert();
    const signer = new DefaultXmlSigner(MDFE_SIGNABLE_ELEMENTS);
    const built = new DefaultXmlBuilder().build(new MDFe(buildCompleteMDFeProps()));

    const signed = signMDFeXml(built.xml, cert, signer);

    const idxEndInf = signed.indexOf('</infMDFe>');
    const idxSupl = signed.indexOf('<infMDFeSupl>');
    const idxSig = signed.indexOf('<Signature xmlns="http://www.w3.org/2000/09/xmldsig#">');
    assert.ok(idxEndInf > 0 && idxSupl > idxEndInf && idxSig > idxSupl);

    const signedInfoMatch = signed.match(/<SignedInfo[^>]*>[\s\S]*?<\/SignedInfo>/);
    const sigValMatch = signed.match(/<SignatureValue>([^<]+)<\/SignatureValue>/);
    assert.ok(signedInfoMatch && sigValMatch);

    const verifier = createVerify('RSA-SHA1');
    verifier.update(canonicalize(signedInfoMatch[0]));
    assert.equal(verifier.verify(publicKey, sigValMatch[1], 'base64'), true);
  });

  it('should sign <eventoMDFe> placing <Signature> right after </infEvento>', () => {
    const { cert, publicKey } = createInMemoryTestCert();
    const signer = new DefaultXmlSigner(MDFE_SIGNABLE_ELEMENTS);

    const built = buildEventoMDFeXml({
      chaveAcesso: '42261211222333000181580010000010501000543210',
      cnpj: '11222333000181',
      tipoEvento: MDFE_EVENT_TYPES.CANCELAMENTO,
      ambiente: 2,
      detEventoInnerXml:
        '<evCancMDFe><descEvento>Cancelamento</descEvento><nProt>942260000012345</nProt><xJust>TESTE DE CANCELAMENTO OFFLINE</xJust></evCancMDFe>'
    });

    const signed = signEventoMDFeXml(built.xml, cert, signer);
    assert.ok(signed.includes('</infEvento><Signature '));

    const signedInfoMatch = signed.match(/<SignedInfo[^>]*>[\s\S]*?<\/SignedInfo>/);
    const sigValMatch = signed.match(/<SignatureValue>([^<]+)<\/SignatureValue>/);
    assert.ok(signedInfoMatch && sigValMatch);

    const verifier = createVerify('RSA-SHA1');
    verifier.update(canonicalize(signedInfoMatch[0]));
    assert.equal(verifier.verify(publicKey, sigValMatch[1], 'base64'), true);
  });
});
