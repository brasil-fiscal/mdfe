import { padLeft, tag, tagGroup } from '@brasil-fiscal/core';
import { EmitenteProps } from '@mdfe/domain/entities';
import { cleanText, normalizeCep8, onlyDigits } from '@mdfe/shared/helpers/normalizacao';

export function buildEmitXml(emit: EmitenteProps): string {
  const cnpj = onlyDigits(emit.cnpj);
  const cpf = onlyDigits(emit.cpf);
  const docTag = cnpj.length === 14 ? tag('CNPJ', cnpj) : tag('CPF', padLeft(cpf, 11));

  const ieRaw = cleanText(emit.inscricaoEstadual, 20);
  const ieVal = ieRaw.toUpperCase() === 'ISENTO' ? 'ISENTO' : onlyDigits(ieRaw);

  const end = emit.endereco;
  const cep = normalizeCep8(end.cep);
  const fone = onlyDigits(end.telefone).slice(0, 12);

  const enderEmit = tagGroup(
    'enderEmit',
    tag('xLgr', cleanText(end.logradouro, 60)) +
      tag('nro', cleanText(end.numero || 'S/N', 60)) +
      (end.complemento ? tag('xCpl', cleanText(end.complemento, 60)) : '') +
      tag('xBairro', cleanText(end.bairro, 60)) +
      tag('cMun', padLeft(onlyDigits(end.codigoMunicipio), 7)) +
      tag('xMun', cleanText(end.municipio, 60)) +
      tag('CEP', cep) +
      tag('UF', cleanText(end.uf, 2).toUpperCase()) +
      (fone ? tag('fone', fone) : '') +
      (end.email ? tag('email', cleanText(end.email, 60)) : '')
  );

  return tagGroup(
    'emit',
    docTag +
      tag('IE', ieVal) +
      tag('xNome', cleanText(emit.nome, 60)) +
      (emit.nomeFantasia ? tag('xFant', cleanText(emit.nomeFantasia, 60)) : '') +
      enderEmit
  );
}
