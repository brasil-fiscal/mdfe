import { generateKeyPairSync } from 'node:crypto';
import { CertificateData } from '@brasil-fiscal/core';
import { MDFeProps } from '@mdfe/index';

export function createInMemoryTestCert(): {
  readonly cert: CertificateData;
  readonly publicKey: string;
} {
  const { privateKey, publicKey } = generateKeyPairSync('rsa', {
    modulusLength: 2048,
    privateKeyEncoding: { type: 'pkcs1', format: 'pem' },
    publicKeyEncoding: { type: 'spki', format: 'pem' }
  });

  const fakeCertPem =
    '-----BEGIN CERTIFICATE-----\n' +
    Buffer.from('TEST-MDFE-CERT-DATA').toString('base64') +
    '\n-----END CERTIFICATE-----';

  return {
    publicKey,
    cert: {
      pfx: Buffer.from('mock-pfx'),
      password: 'mock-password',
      notAfter: new Date(Date.now() + 86400_000),
      privateKey,
      certPem: fakeCertPem
    }
  };
}

export function buildCompleteMDFeProps(): MDFeProps {
  return {
    identificacao: {
      ufInicio: 'SC',
      ufFim: 'SP',
      modal: 1,
      serie: 1,
      numero: 1050,
      dataEmissao: '2026-12-20T12:30:00-03:00',
      tipoEmissao: 1,
      ambiente: 2,
      tipoEmitente: 1,
      tipoTransportador: 1,
      codigoNumerico: '54321',
      versaoProcesso: 'V3.00'
    },
    emitente: {
      cnpj: '11.222.333/0001-81',
      inscricaoEstadual: '254123456',
      nome: 'TRANSPORTADORA EXEMPLO LTDA',
      nomeFantasia: 'TRANSP EXEMPLO',
      endereco: {
        logradouro: 'AV PRINCIPAL',
        numero: '1000',
        complemento: 'SALA 2',
        bairro: 'CENTRO',
        codigoMunicipio: '4106902',
        municipio: 'CURITIBA',
        uf: 'PR',
        cep: '80010-000',
        telefone: '(41) 3333-4444',
        email: 'fiscal@exemplo.test'
      }
    },
    rodoviario: {
      codigoInterno: '10',
      placa: 'ABC-1D23',
      renavam: '123456789',
      tara: 7500,
      capKg: 18000,
      capM3: 45,
      tipoRodado: '02',
      tipoCarroceria: '02',
      ufVeiculo: 'SC',
      proprietario: {
        cnpj: '44555666000177',
        rntrc: '087654321',
        nome: 'PROPRIETARIO TERCEIRO LTDA',
        inscricaoEstadual: '250000111',
        uf: 'SC',
        tipoProprietario: '0'
      },
      condutores: [{ nome: 'JOAO DA SILVA', cpf: '123.456.789-01' }],
      reboques: [
        {
          codigoInterno: '11',
          placa: 'XYZ9E88',
          tara: 4200,
          capKg: 15000,
          capM3: 60,
          tipoCarroceria: '02',
          uf: 'SC'
        }
      ],
      infANTT: {
        rntrc: '012345678',
        ciots: [{ ciot: '123456789012', cnpj: '22.333.444/0001-55' }],
        valePedagio: {
          dispositivos: [
            {
              cnpjFornecedor: '33444555000122',
              cnpjPagador: '22333444000155',
              numeroCompra: '98765',
              valor: 150.5,
              tipoValePedagio: '01'
            }
          ],
          categoriaCombVeic: '04'
        },
        contratantes: [
          {
            nome: 'INDUSTRIA CONTRATANTE SA',
            cnpj: '22.333.444/0001-55',
            numeroContrato: 'CTR-001',
            valorContratoGlobal: 50000
          }
        ],
        pagamentos: [
          {
            nome: 'INDUSTRIA CONTRATANTE SA',
            cnpj: '22333444000155',
            componentes: [
              { tipo: '01', valor: 1200, descricao: 'VALE PEDAGIO' },
              { tipo: '04', valor: 3800, descricao: 'FRETE BASE' }
            ],
            valorContrato: 5000,
            indicadorPagamento: 1,
            valorAdiantamento: 1000,
            parcelas: [{ numeroParcela: 1, dataVencimento: '2027-01-15', valorParcela: 4000 }],
            dadosBancarios: { pix: 'financeiro@exemplo.test' }
          }
        ]
      },
      codigoAgendamentoPorto: 'AGP123',
      lacres: ['LACRODO1']
    },
    municipiosCarregamento: [{ codigoMunicipio: '4106902', municipio: 'CURITIBA' }],
    municipiosDescarregamento: [
      {
        codigoMunicipio: '3550308',
        municipio: 'SAO PAULO',
        documentos: [
          { chaveAcesso: '42261211222333000181550010000000021000000023' },
          { chaveAcesso: '42261211222333000181570010000000011000000019' },
          { chaveAcesso: '42261211222333000181550010000000011000000015' }
        ]
      }
    ],
    percurso: [{ ufPercurso: 'PR' }],
    seguros: [
      {
        responsavel: 1,
        cnpjResponsavel: '11222333000181',
        seguradora: { nome: 'SEGURADORA EXEMPLO SA', cnpj: '33444555000199' },
        numeroApolice: 'APOL998877',
        numerosAverbacao: ['AVERB123456']
      }
    ],
    produtoPredominante: {
      tipoCarga: '05',
      descricao: 'CARGA GERAL DIVERSA',
      ncm: '84713012',
      localCarregamento: { cep: '80010-000' },
      localDescarregamento: { cep: '01001-000' }
    },
    totais: {
      valorCarga: 15200.5,
      unidadeMedida: '01',
      pesoCarga: 12500.25
    },
    lacres: ['LACRE01'],
    autorizadosXml: [{ cnpj: '55666777000188' }],
    informacoesAdicionais: {
      fisco: 'ISENTO CONFORME CONVENIO',
      complementares: 'CARGA CONFERIDA NO EMBARQUE'
    },
    responsavelTecnico: {
      cnpj: '99888777000166',
      contato: 'SUPORTE TECNICO EXEMPLO',
      email: 'suporte@exemplo.test',
      telefone: '4133330000'
    }
  };
}
