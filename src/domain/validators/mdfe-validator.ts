import { UF_CODES } from '@brasil-fiscal/core';
import { MDFeProps } from '@mdfe/domain/entities';
import { CampoInvalido, MDFeValidationError } from '@mdfe/shared/errors/MDFeValidationError';
import { normalizePlaca, onlyDigits } from '@mdfe/shared/helpers/normalizacao';

function isValidUf(uf: string | undefined): boolean {
  if (!uf) return false;
  const upper = uf.trim().toUpperCase();
  return upper === 'EX' || UF_CODES[upper] !== undefined;
}

/**
 * Valida regras estruturais e de dominio de um MDF-e antes da geracao do XML.
 * Nao depende de bibliotecas externas (zero runtime dependencies).
 */
export function validateMDFeProps(props: MDFeProps): readonly CampoInvalido[] {
  const erros: CampoInvalido[] = [];

  if (!props || typeof props !== 'object') {
    return [{ campo: 'mdfe', mensagem: 'Dados do MDF-e sao obrigatorios' }];
  }

  const ide = props.identificacao;
  if (!ide) {
    erros.push({ campo: 'identificacao', mensagem: 'Identificacao eh obrigatoria' });
  } else {
    if (!isValidUf(ide.ufInicio)) {
      erros.push({ campo: 'identificacao.ufInicio', mensagem: 'UF de inicio invalida' });
    }
    if (!isValidUf(ide.ufFim)) {
      erros.push({ campo: 'identificacao.ufFim', mensagem: 'UF de fim invalida' });
    }
    if (![1, 2, 3, 4].includes(ide.modal)) {
      erros.push({ campo: 'identificacao.modal', mensagem: 'Modal deve ser 1, 2, 3 ou 4' });
    }
    if (!Number.isInteger(ide.serie) || ide.serie < 0 || ide.serie > 999) {
      erros.push({
        campo: 'identificacao.serie',
        mensagem: 'Serie deve ser inteiro entre 0 e 999'
      });
    }
    if (!Number.isInteger(ide.numero) || ide.numero < 1 || ide.numero > 999999999) {
      erros.push({
        campo: 'identificacao.numero',
        mensagem: 'Numero deve ser inteiro entre 1 e 999999999'
      });
    }
    if (![1, 2, 3].includes(ide.tipoEmitente)) {
      erros.push({
        campo: 'identificacao.tipoEmitente',
        mensagem: 'Tipo de emitente deve ser 1, 2 ou 3'
      });
    }
  }

  const emit = props.emitente;
  if (!emit) {
    erros.push({ campo: 'emitente', mensagem: 'Emitente eh obrigatorio' });
  } else {
    const cnpj = onlyDigits(emit.cnpj);
    const cpf = onlyDigits(emit.cpf);
    if (cnpj.length !== 14 && cpf.length !== 11) {
      erros.push({
        campo: 'emitente.cnpj',
        mensagem: 'Informe CNPJ (14 digitos) ou CPF (11 digitos) valido para o emitente'
      });
    }
    if (!emit.nome || !emit.nome.trim()) {
      erros.push({
        campo: 'emitente.nome',
        mensagem: 'Razao social/nome do emitente eh obrigatorio'
      });
    }
    if (!emit.endereco) {
      erros.push({ campo: 'emitente.endereco', mensagem: 'Endereco do emitente eh obrigatorio' });
    } else {
      if (!isValidUf(emit.endereco.uf) || emit.endereco.uf.trim().toUpperCase() === 'EX') {
        erros.push({ campo: 'emitente.endereco.uf', mensagem: 'UF do emitente invalida' });
      }
      if (onlyDigits(emit.endereco.codigoMunicipio).length !== 7) {
        erros.push({
          campo: 'emitente.endereco.codigoMunicipio',
          mensagem: 'Codigo IBGE do municipio do emitente deve ter 7 digitos'
        });
      }
    }
  }

  if (!props.municipiosCarregamento || props.municipiosCarregamento.length === 0) {
    erros.push({
      campo: 'municipiosCarregamento',
      mensagem: 'Informe ao menos um municipio de carregamento'
    });
  } else {
    props.municipiosCarregamento.forEach((m, i) => {
      if (onlyDigits(m.codigoMunicipio).length !== 7) {
        erros.push({
          campo: `municipiosCarregamento[${i}].codigoMunicipio`,
          mensagem: 'Codigo IBGE deve ter 7 digitos'
        });
      }
      if (!m.municipio || !m.municipio.trim()) {
        erros.push({
          campo: `municipiosCarregamento[${i}].municipio`,
          mensagem: 'Nome do municipio de carregamento eh obrigatorio'
        });
      }
    });
  }

  if (!props.municipiosDescarregamento || props.municipiosDescarregamento.length === 0) {
    erros.push({
      campo: 'municipiosDescarregamento',
      mensagem: 'Informe ao menos um municipio de descarregamento'
    });
  } else {
    props.municipiosDescarregamento.forEach((m, i) => {
      if (onlyDigits(m.codigoMunicipio).length !== 7) {
        erros.push({
          campo: `municipiosDescarregamento[${i}].codigoMunicipio`,
          mensagem: 'Codigo IBGE deve ter 7 digitos'
        });
      }
      if (!m.municipio || !m.municipio.trim()) {
        erros.push({
          campo: `municipiosDescarregamento[${i}].municipio`,
          mensagem: 'Nome do municipio de descarregamento eh obrigatorio'
        });
      }
      (m.documentos ?? []).forEach((doc, j) => {
        if (onlyDigits(doc.chaveAcesso).length !== 44) {
          erros.push({
            campo: `municipiosDescarregamento[${i}].documentos[${j}].chaveAcesso`,
            mensagem: 'Chave de acesso deve ter 44 digitos'
          });
        }
      });
    });
  }

  if (ide?.modal === 1) {
    const rodo = props.rodoviario;
    if (!rodo) {
      erros.push({
        campo: 'rodoviario',
        mensagem: 'Dados do modal rodoviario sao obrigatorios quando modal = 1'
      });
    } else {
      const placa = normalizePlaca(rodo.placa);
      if (placa.length !== 7) {
        erros.push({ campo: 'rodoviario.placa', mensagem: 'Placa do veiculo de tracao invalida' });
      }
      if (rodo.tara === undefined || rodo.tara < 0) {
        erros.push({ campo: 'rodoviario.tara', mensagem: 'Tara do veiculo deve ser >= 0' });
      }
      if (!rodo.condutores || rodo.condutores.length === 0) {
        erros.push({
          campo: 'rodoviario.condutores',
          mensagem: 'Informe ao menos um condutor no modal rodoviario'
        });
      } else if (rodo.condutores.length > 10) {
        erros.push({
          campo: 'rodoviario.condutores',
          mensagem: 'Maximo de 10 condutores permitidos no modal rodoviario'
        });
      } else {
        rodo.condutores.forEach((c, i) => {
          if (onlyDigits(c.cpf).length !== 11) {
            erros.push({
              campo: `rodoviario.condutores[${i}].cpf`,
              mensagem: 'CPF do condutor deve ter 11 digitos'
            });
          }
          if (!c.nome || !c.nome.trim()) {
            erros.push({
              campo: `rodoviario.condutores[${i}].nome`,
              mensagem: 'Nome do condutor eh obrigatorio'
            });
          }
        });
      }
      if (rodo.reboques && rodo.reboques.length > 3) {
        erros.push({
          campo: 'rodoviario.reboques',
          mensagem: 'Maximo de 3 veiculos reboque permitidos'
        });
      }
    }
  }

  return erros;
}

export function assertValidMDFeProps(props: MDFeProps): void {
  const erros = validateMDFeProps(props);
  if (erros.length > 0) {
    throw new MDFeValidationError(erros);
  }
}
