export {
  onlyDigits,
  cleanText,
  normalizePlaca,
  normalizeCep8,
  normalizeRntrc,
  normalizeTpRod,
  normalizeTpCar,
  resolveUfCode
} from './normalizacao';
export { generateMDFeAccessKey, parseMDFeAccessKey } from './chave-acesso';
export type { MDFeAccessKeyParams, MDFeAccessKeyResult, MDFeAccessKeyParts } from './chave-acesso';
export { buildMDFeQrCodeUrl, buildInfMDFeSuplXml, insertInfMDFeSupl } from './qrcode';
export type { MDFeQrCodeParams } from './qrcode';
export { gzipBase64, gunzipBase64 } from './compressao';
export { extrairElemento, extrairTodos, valorTag, semPrefixo } from './xml-extract';
export { montarMensagemMDFeNaoEncerrado } from './formatar-nao-encerrado';
export type { MDFeNaoEncerradoInfo } from './formatar-nao-encerrado';
