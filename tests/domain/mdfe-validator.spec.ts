import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  assertValidMDFeProps,
  MDFeProps,
  MDFeValidationError,
  validateMDFeProps
} from '@mdfe/index';

function buildValidProps(): MDFeProps {
  return {
    identificacao: {
      ufInicio: 'SC',
      ufFim: 'SP',
      modal: 1,
      serie: 1,
      numero: 1,
      tipoEmitente: 1
    },
    emitente: {
      cnpj: '11222333000181',
      inscricaoEstadual: '254123456',
      nome: 'TRANSPORTADORA TESTE LTDA',
      endereco: {
        logradouro: 'AV BRASIL',
        numero: '100',
        bairro: 'CENTRO',
        codigoMunicipio: '4106902',
        municipio: 'CURITIBA',
        uf: 'PR',
        cep: '80010000'
      }
    },
    rodoviario: {
      placa: 'ABC1D23',
      tara: 7500,
      condutores: [{ nome: 'JOAO DA SILVA', cpf: '12345678901' }]
    },
    municipiosCarregamento: [{ codigoMunicipio: '4106902', municipio: 'CURITIBA' }],
    municipiosDescarregamento: [
      {
        codigoMunicipio: '3550308',
        municipio: 'SAO PAULO',
        documentos: [{ chaveAcesso: '42261211222333000181570010000000011000000019' }]
      }
    ]
  };
}

describe('domain/mdfe-validator', () => {
  it('should accept valid MDFeProps', () => {
    const errors = validateMDFeProps(buildValidProps());
    assert.equal(errors.length, 0);
  });

  it('should reject invalid UF, CNPJ, placa, condutor and reboques limit', () => {
    const invalid: MDFeProps = {
      ...buildValidProps(),
      identificacao: {
        ...buildValidProps().identificacao,
        ufInicio: 'XX',
        numero: 0
      },
      emitente: {
        ...buildValidProps().emitente,
        cnpj: '123'
      },
      rodoviario: {
        placa: 'AB1',
        tara: -1,
        condutores: [{ nome: '', cpf: '123' }],
        reboques: [
          { placa: 'AAA1111', tara: 1000, capKg: 2000 },
          { placa: 'BBB2222', tara: 1000, capKg: 2000 },
          { placa: 'CCC3333', tara: 1000, capKg: 2000 },
          { placa: 'DDD4444', tara: 1000, capKg: 2000 }
        ]
      }
    };

    assert.throws(
      () => assertValidMDFeProps(invalid),
      (err: unknown) => {
        assert.ok(err instanceof MDFeValidationError);
        const fields = err.campos.map((c) => c.campo);
        assert.ok(fields.includes('identificacao.ufInicio'));
        assert.ok(fields.includes('identificacao.numero'));
        assert.ok(fields.includes('emitente.cnpj'));
        assert.ok(fields.includes('rodoviario.placa'));
        assert.ok(fields.includes('rodoviario.reboques'));
        return true;
      }
    );
  });
});
