import {
  EventoIncluirDFeDocParsed,
  EventoMDFeDetalheParsed,
  EventoMDFeParsed,
  EventoMDFeRetornoParsed
} from '@mdfe/contracts/XmlParser';
import { MDFeError } from '@mdfe/shared/errors/MDFeError';
import {
  attr,
  child,
  children,
  findFirst,
  int,
  parseXmlDate,
  text,
  textOrEmpty,
  XmlNode
} from '../xml-reader';
import { parseInfPagNodes } from './mdfe-parsers';

function parseDetEvento(detEvento: XmlNode | undefined): EventoMDFeDetalheParsed {
  if (!detEvento) return { descricao: '' };

  const evCanc = child(detEvento, 'evCancMDFe');
  if (evCanc) {
    return {
      descricao: textOrEmpty(evCanc, 'descEvento'),
      numeroProtocolo: text(evCanc, 'nProt'),
      justificativa: text(evCanc, 'xJust')
    };
  }

  const evEnc = child(detEvento, 'evEncMDFe');
  if (evEnc) {
    return {
      descricao: textOrEmpty(evEnc, 'descEvento'),
      numeroProtocolo: text(evEnc, 'nProt'),
      dataEncerramento: text(evEnc, 'dtEnc'),
      codigoUf: text(evEnc, 'cUF'),
      codigoMunicipio: text(evEnc, 'cMun')
    };
  }

  const evCond = child(detEvento, 'evIncCondutorMDFe');
  if (evCond) {
    const cond = child(evCond, 'condutor');
    return {
      descricao: textOrEmpty(evCond, 'descEvento'),
      condutor: cond
        ? {
            nome: textOrEmpty(cond, 'xNome'),
            cpf: textOrEmpty(cond, 'CPF')
          }
        : undefined
    };
  }

  const evDFe = child(detEvento, 'evIncDFeMDFe');
  if (evDFe) {
    const docs: EventoIncluirDFeDocParsed[] = children(evDFe, 'infDoc').map((d) => ({
      codigoMunicipioDescarregamento: textOrEmpty(d, 'cMunDescarga'),
      municipioDescarregamento: textOrEmpty(d, 'xMunDescarga'),
      chaveNFe: textOrEmpty(d, 'chNFe')
    }));
    return {
      descricao: textOrEmpty(evDFe, 'descEvento'),
      numeroProtocolo: text(evDFe, 'nProt'),
      codigoMunicipioCarregamento: text(evDFe, 'cMunCarrega'),
      municipioCarregamento: text(evDFe, 'xMunCarrega'),
      documentos: docs
    };
  }

  const evPag = child(detEvento, 'evPagtoOperMDFe');
  if (evPag) {
    const viag = child(evPag, 'infViagens');
    const pagNodes = children(evPag, 'infPag');
    return {
      descricao: textOrEmpty(evPag, 'descEvento'),
      numeroProtocolo: text(evPag, 'nProt'),
      viagens: viag
        ? {
            quantidadeViagens: int(viag, 'qtdViagens') ?? 0,
            numeroViagem: int(viag, 'nroViagem') ?? 0
          }
        : undefined,
      pagamentos: pagNodes.length > 0 ? parseInfPagNodes(pagNodes) : undefined
    };
  }

  const firstChild = detEvento.children[0];
  return {
    descricao: text(firstChild, 'descEvento') ?? textOrEmpty(detEvento, 'descEvento'),
    numeroProtocolo: text(firstChild, 'nProt') ?? text(detEvento, 'nProt'),
    justificativa: text(firstChild, 'xJust') ?? text(detEvento, 'xJust')
  };
}

function parseRetEvento(root: XmlNode): EventoMDFeRetornoParsed | undefined {
  const retEvento = findFirst(root, 'retEventoMDFe');
  const infEvento = child(retEvento, 'infEvento');
  if (!infEvento) return undefined;

  const amb = int(infEvento, 'tpAmb');
  return {
    ambiente: amb === 1 || amb === 2 ? amb : undefined,
    versaoAplicativo: text(infEvento, 'verAplic'),
    codigoOrgao: text(infEvento, 'cOrgao'),
    codigoStatus: textOrEmpty(infEvento, 'cStat'),
    motivo: textOrEmpty(infEvento, 'xMotivo'),
    chaveAcesso: text(infEvento, 'chMDFe'),
    tipoEvento: text(infEvento, 'tpEvento'),
    descricaoEvento: text(infEvento, 'xEvento'),
    sequencia: int(infEvento, 'nSeqEvento'),
    dataRegistro: parseXmlDate(text(infEvento, 'dhRegEvento')),
    numeroProtocolo: text(infEvento, 'nProt')
  };
}

export function parseEventoMDFeNode(root: XmlNode): EventoMDFeParsed {
  const eventoNode = root.name === 'eventoMDFe' ? root : findFirst(root, 'eventoMDFe');
  if (!eventoNode) {
    throw new MDFeError('XML de evento MDF-e invalido: elemento <eventoMDFe> nao encontrado');
  }

  const infEvento = child(eventoNode, 'infEvento');
  if (!infEvento) {
    throw new MDFeError('XML de evento MDF-e invalido: grupo <infEvento> nao encontrado');
  }

  const detEvento = child(infEvento, 'detEvento');
  const ambNum = int(infEvento, 'tpAmb') === 1 ? 1 : 2;

  return {
    id: attr(infEvento, 'Id'),
    versao: attr(eventoNode, 'versao') ?? attr(root, 'versao') ?? '3.00',
    codigoOrgao: textOrEmpty(infEvento, 'cOrgao'),
    ambiente: ambNum,
    cnpj: text(infEvento, 'CNPJ'),
    cpf: text(infEvento, 'CPF'),
    chaveAcesso: textOrEmpty(infEvento, 'chMDFe'),
    dataEvento: parseXmlDate(text(infEvento, 'dhEvento')) ?? new Date(0),
    tipoEvento: textOrEmpty(infEvento, 'tpEvento'),
    sequencia: int(infEvento, 'nSeqEvento') ?? 1,
    versaoEvento: attr(detEvento, 'versaoEvento'),
    detalhe: parseDetEvento(detEvento),
    retorno: parseRetEvento(root)
  };
}
