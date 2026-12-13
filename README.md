# @brasil-fiscal/mdfe

Lib open-source em TypeScript para emissao de **MDFe (Manifesto Eletronico de Documentos Fiscais)** no Brasil. Parte do ecossistema [`@brasil-fiscal`](https://github.com/brasil-fiscal).

> **Status: Em desenvolvimento.** Entidades base e estrutura criadas. Use cases e transmissao ainda nao implementados.

## Instalacao

```bash
npm install @brasil-fiscal/mdfe
```

## O que eh o MDFe?

O MDFe (modelo 58) eh o documento fiscal eletronico que vincula documentos fiscais (NFe, CTe) transportados em um mesmo veiculo. Eh obrigatorio para transportadoras e emitentes de NFe que realizam transporte proprio interestadual.

## Estrutura planejada

```typescript
import { MDFeCore } from '@brasil-fiscal/mdfe';
import { readFileSync } from 'node:fs';

const mdfe = MDFeCore.create({
  pfx: readFileSync('./certificado.pfx'),
  senha: 'senha-do-certificado',
  ambiente: 'homologacao',
  uf: 'MT'
});

// TODO: Em desenvolvimento
// await mdfe.transmitir({ ... });
// await mdfe.consultar('chave-44-digitos');
// await mdfe.cancelar({ ... });
// await mdfe.encerrar({ ... });
```

## Entidades disponiveis

| Entidade | Descricao |
|----------|-----------|
| `MDFe` | Documento principal com identificacao, emitente, rodoviario, percurso |
| `EmitenteProps` | Dados do emitente do manifesto |
| `CondutorProps` | Dados do condutor do veiculo (CPF, nome) |
| `PercursoProps` | UFs do percurso da viagem |
| `DocumentoVinculadoProps` | Chave de acesso dos documentos transportados |
| `MunicipioCarregamento` | Municipio de carregamento |
| `MunicipioDescarregamento` | Municipio de descarregamento com documentos vinculados |

## Dependencias

- [`@brasil-fiscal/core`](https://github.com/brasil-fiscal/core) — certificado digital, assinatura XML, transporte mTLS

## Ecossistema @brasil-fiscal

| Pacote | Status | Descricao |
|--------|--------|-----------|
| [@brasil-fiscal/core](https://github.com/brasil-fiscal/core) | Estavel | Infraestrutura compartilhada |
| [@brasil-fiscal/nfe](https://github.com/brasil-fiscal/nfe) | Estavel | NFe e NFC-e |
| [@brasil-fiscal/cte](https://github.com/brasil-fiscal/cte) | Beta (0.x) | CT-e normal, modal rodoviario |
| **@brasil-fiscal/mdfe** | Em desenvolvimento | MDFe (este pacote) |

## Requisitos

- Node.js >= 18
- Certificado digital A1 (.pfx ou .p12)
- OpenSSL instalado

## Contribuindo

Contribuicoes sao muito bem-vindas, especialmente para implementar os use cases de transmissao, consulta, cancelamento e encerramento.

## Licenca

[MIT](LICENSE)
