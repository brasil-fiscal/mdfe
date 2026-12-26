# @brasil-fiscal/mdfe

Lib open-source em TypeScript para emissao, eventos, consultas e leitura de XML do **MDF-e v3.00 (Manifesto Eletronico de Documentos Fiscais — modelo 58)** no Brasil. Parte do ecossistema [`@brasil-fiscal`](https://github.com/brasil-fiscal).

## Instalacao

```bash
npm install @brasil-fiscal/mdfe
```

## Recursos suportados (MDF-e v3.00 — SVRS)

- **Geracao de XML (`DefaultXmlBuilder`):** `ide`, `emit`, `infModal` (modal rodoviario completo: `infANTT`, `RNTRC`, `infCIOT`, `valePed`, `infContratante`, `infPag`, `veicTracao`, `condutor`, `veicReboque`, `prop`, `codAgPorto`, `lacRodo`), `infDoc` (`infCTe`, `infNFe`, `infMDFeTransp`), `seg`, `prodPred`, `tot`, `lacres`, `autXML`, `infAdic`, `infRespTec` e `infMDFeSupl` (QR Code SVRS).
- **Chave de acesso (44 digitos, modelo 58, mod 11)** e assinatura **XMLDSig** (`<infMDFe>` e `<infEvento>`) via `@brasil-fiscal/core` preservando a ordem `</infMDFe><infMDFeSupl><Signature>`.
- **Emissao sincrona (`MDFeRecepcaoSinc`):** envio SOAP 1.2 com compactacao GZip + Base64 e montagem de `mdfeProc`.
- **Consulta protocolo (`MDFeConsulta`):** situacao do MDF-e e eventos vinculados.
- **Status do servico (`MDFeStatusServico`):** consulta direta `consStatServMDFe`.
- **Consulta MDF-e nao encerrados (`MDFeConsNaoEnc`):** consulta por CNPJ/CPF para diagnostico das rejeicoes `610`, `611` e `686`.
- **Eventos (`MDFeRecepcaoEvento`):**
  - Cancelamento (`110111`)
  - Encerramento (`110112`)
  - Inclusao de Condutor (`110114`)
  - Inclusao de DF-e (`110115`)
  - Pagamento Operacao MDF-e (`110116`)
- **Leitura / Parse de XML (`DefaultXmlParser` / `parseMDFe` / `parseEventoMDFe`):** deserializacao pura de `MDFe`, `mdfeProc`, `eventoMDFe` e `procEventoMDFe` (sem dependencias externas).
- **Extensivel:** injeccao opcional de `certificate`, `transport`, `xmlSigner`, `xmlBuilder`, `xmlParser` e `schemaValidator` (nao exige `xmllint` por padrao).

## Uso basico

```typescript
import { MDFeCore, parseMDFe } from '@brasil-fiscal/mdfe';
import { readFileSync } from 'node:fs';

const mdfe = MDFeCore.create({
  pfx: readFileSync('./certificado.pfx'),
  senha: 'senha-do-certificado',
  ambiente: 'homologacao',
  uf: 'PR'
});

// 1. Status do servico SVRS
const status = await mdfe.statusServico();

// 2. Emissao sincrona (gera, assina, compacta GZip+Base64 e monta mdfeProc)
const emissao = await mdfe.emitir({
  identificacao: {
    ufInicio: 'PR',
    ufFim: 'SP',
    modal: 1,
    serie: 1,
    numero: 1,
    tipoEmitente: 1
  },
  emitente: {
    cnpj: '11222333000181',
    inscricaoEstadual: '254123456',
    nome: 'TRANSPORTADORA EXEMPLO LTDA',
    endereco: {
      logradouro: 'AV PRINCIPAL',
      numero: '1000',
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
    tipoRodado: '02',
    tipoCarroceria: '02',
    ufVeiculo: 'PR',
    infANTT: { rntrc: '12345678' },
    condutores: [{ nome: 'JOAO DA SILVA', cpf: '12345678901' }]
  },
  municipiosCarregamento: [{ codigoMunicipio: '4106902', municipio: 'CURITIBA' }],
  municipiosDescarregamento: [
    {
      codigoMunicipio: '3550308',
      municipio: 'SAO PAULO',
      documentos: [{ chaveAcesso: '42261211222333000181570010000000011000000019' }]
    }
  ],
  totais: { valorCarga: 15000, pesoCarga: 12000 }
});

// 3. Consultas e eventos
const consulta = await mdfe.consultar(emissao.chaveAcesso);
const pendentes = await mdfe.consultarNaoEncerrados('11222333000181');
await mdfe.encerrar({
  chaveAcesso: emissao.chaveAcesso,
  cnpj: '11222333000181',
  protocolo: emissao.protocolo,
  uf: 'SP',
  codigoMunicipio: '3550308'
});

// 4. Parse de XML
const parsed = parseMDFe(emissao.xmlProtocolado);
```

## Dependencias

- [`@brasil-fiscal/core`](https://github.com/brasil-fiscal/core) — certificado digital, assinatura XML, transporte mTLS e helpers compartilhados. Zero dependencias adicionais de runtime.

## Requisitos

- Node.js >= 18
- Certificado digital A1 (`.pfx` ou `.p12`)

## Licenca

[MIT](LICENSE)
