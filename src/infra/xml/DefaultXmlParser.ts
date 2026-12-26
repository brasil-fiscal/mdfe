import { EventoMDFeParsed, MDFeParsed, XmlParser } from '@mdfe/contracts/XmlParser';
import { MDFeProps } from '@mdfe/domain/entities';
import { MDFeError } from '@mdfe/shared/errors/MDFeError';
import { attr, child, findFirst, parseXmlDocument } from './xml-reader';
import { parseEventoMDFeNode } from './parsers/evento-parser';
import {
  parseAutorizadosXml,
  parseEmit,
  parseIde,
  parseInfAdic,
  parseInfDoc,
  parseLacres,
  parseProdPred,
  parseProtocolo,
  parseRespTec,
  parseRodoviario,
  parseSeguros,
  parseSuplementar,
  parseTotais
} from './parsers/mdfe-parsers';

export class DefaultXmlParser implements XmlParser {
  parseMDFe(xml: string): MDFeParsed {
    const root = parseXmlDocument(xml);
    const mdfeNode = root.name === 'MDFe' ? root : findFirst(root, 'MDFe');
    if (!mdfeNode) {
      throw new MDFeError('XML MDF-e invalido: elemento <MDFe> nao encontrado');
    }

    const infMDFe = child(mdfeNode, 'infMDFe');
    if (!infMDFe) {
      throw new MDFeError('XML MDF-e invalido: elemento <infMDFe> nao encontrado');
    }

    const rawId = attr(infMDFe, 'Id') ?? '';
    const chaveAcesso = rawId.replace(/^MDFe/i, '');
    const versao = attr(infMDFe, 'versao') ?? attr(root, 'versao') ?? '3.00';

    const ideData = parseIde(infMDFe);
    const emitente = parseEmit(infMDFe);
    const rodoviario = parseRodoviario(infMDFe);
    const municipiosDescarregamento = parseInfDoc(infMDFe);
    const seguros = parseSeguros(infMDFe);
    const produtoPredominante = parseProdPred(infMDFe);
    const totais = parseTotais(infMDFe);
    const lacres = parseLacres(infMDFe);
    const autorizadosXml = parseAutorizadosXml(infMDFe);
    const informacoesAdicionais = parseInfAdic(infMDFe);
    const responsavelTecnico = parseRespTec(infMDFe);
    const protocolo = parseProtocolo(root);
    const suplementar = parseSuplementar(mdfeNode);

    const mdfe: MDFeProps = {
      identificacao: ideData.identificacao,
      emitente,
      rodoviario,
      municipiosCarregamento: ideData.municipiosCarregamento,
      municipiosDescarregamento,
      percurso: ideData.percurso,
      seguros,
      produtoPredominante,
      totais,
      lacres,
      autorizadosXml,
      informacoesAdicionais,
      informacoesComplementares: informacoesAdicionais?.complementares,
      responsavelTecnico
    };

    return {
      versao,
      chaveAcesso,
      mdfe,
      totais,
      protocolo,
      suplementar,
      codigoNumerico: ideData.codigoNumerico,
      digitoVerificador: ideData.digitoVerificador,
      processoEmissao: ideData.processoEmissao,
      versaoProcesso: ideData.versaoProcesso
    };
  }

  parseEvento(xml: string): EventoMDFeParsed {
    const root = parseXmlDocument(xml);
    return parseEventoMDFeNode(root);
  }
}

const defaultParser = new DefaultXmlParser();

export function parseMDFe(xml: string): MDFeParsed {
  return defaultParser.parseMDFe(xml);
}

export function parseEventoMDFe(xml: string): EventoMDFeParsed {
  return defaultParser.parseEvento(xml);
}
