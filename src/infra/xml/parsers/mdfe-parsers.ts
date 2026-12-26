import {
  AutorizadoXmlProps,
  CiotProps,
  ComponentePagamentoProps,
  CondutorProps,
  ContratanteProps,
  DispositivoValePedagioProps,
  DocumentoVinculadoProps,
  EmitenteProps,
  InfAnttProps,
  InformacaoPagamentoProps,
  InformacoesAdicionaisProps,
  LocalLotacaoProps,
  MDFeIdentificacao,
  MunicipioCarregamento,
  MunicipioDescarregamento,
  ParcelaPagamentoProps,
  PercursoProps,
  ProdutoPredominanteProps,
  ProprietarioVeiculoProps,
  ResponsavelTecnicoProps,
  RodoviarioProps,
  SeguroProps,
  TipoProprietario,
  VeiculoReboqueProps
} from '@mdfe/domain/entities';
import {
  ProtocoloMDFeParsed,
  SuplementarMDFeParsed,
  TotaisMDFeParsed
} from '@mdfe/contracts/XmlParser';
import { MDFeError } from '@mdfe/shared/errors/MDFeError';
import { child, children, int, num, parseXmlDate, text, textOrEmpty, XmlNode } from '../xml-reader';

export function parseInfPagNodes(nodes: readonly XmlNode[]): readonly InformacaoPagamentoProps[] {
  return nodes.map((node) => {
    const componentes: ComponentePagamentoProps[] = children(node, 'Comp').map((c) => ({
      tipo: textOrEmpty(c, 'tpComp'),
      valor: num(c, 'vComp') ?? 0,
      descricao: text(c, 'xComp')
    }));

    const parcelasNodes = children(node, 'infPrazo');
    const parcelas: readonly ParcelaPagamentoProps[] | undefined =
      parcelasNodes.length > 0
        ? parcelasNodes.map((p) => ({
            numeroParcela: int(p, 'nParcela') ?? 1,
            dataVencimento: textOrEmpty(p, 'dVenc'),
            valorParcela: num(p, 'vParcela') ?? 0
          }))
        : undefined;

    const bancNode = child(node, 'infBanc');
    const tpAnt = text(node, 'tpAntecip');

    return {
      nome: text(node, 'xNome'),
      cnpj: text(node, 'CNPJ'),
      cpf: text(node, 'CPF'),
      idEstrangeiro: text(node, 'idEstrangeiro'),
      componentes,
      valorContrato: num(node, 'vContrato') ?? 0,
      indAltoDesempenho: text(node, 'indAltoDesemp') === '1' ? true : undefined,
      indicadorPagamento: (int(node, 'indPag') === 1 ? 1 : 0) as 0 | 1,
      valorAdiantamento: num(node, 'vAdiant'),
      indAntecipaAdiantamento: text(node, 'indAntecipaAdiant') === '1' ? true : undefined,
      parcelas,
      tipoAntecipacao: tpAnt === '0' || tpAnt === '1' || tpAnt === '2' ? tpAnt : undefined,
      dadosBancarios: {
        pix: text(bancNode, 'PIX'),
        cnpjIpef: text(bancNode, 'CNPJIPEF'),
        codigoBanco: text(bancNode, 'codBanco'),
        codigoAgencia: text(bancNode, 'codAgencia')
      }
    };
  });
}

export function parseIde(infMDFe: XmlNode): {
  readonly identificacao: MDFeIdentificacao;
  readonly municipiosCarregamento: readonly MunicipioCarregamento[];
  readonly percurso?: readonly PercursoProps[];
  readonly codigoNumerico?: string;
  readonly digitoVerificador?: string;
  readonly processoEmissao?: string;
  readonly versaoProcesso?: string;
} {
  const ide = child(infMDFe, 'ide');
  if (!ide) throw new MDFeError('XML MDF-e invalido: grupo <ide> nao encontrado');

  const modalNum = int(ide, 'modal') ?? 1;
  const tpEmitNum = int(ide, 'tpEmit') ?? 2;
  const tpTranspNum = int(ide, 'tpTransp');
  const tpEmisNum = int(ide, 'tpEmis') ?? 1;
  const tpAmbNum = int(ide, 'tpAmb');
  const dhEmiRaw = text(ide, 'dhEmi');
  const dhIniRaw = text(ide, 'dhIniViagem');

  const municipiosCarregamento: MunicipioCarregamento[] = children(ide, 'infMunCarrega').map(
    (m) => ({
      codigoMunicipio: textOrEmpty(m, 'cMunCarrega'),
      municipio: textOrEmpty(m, 'xMunCarrega')
    })
  );

  const percursoNodes = children(ide, 'infPercurso');
  const percurso: readonly PercursoProps[] | undefined =
    percursoNodes.length > 0
      ? percursoNodes.map((p) => ({ ufPercurso: textOrEmpty(p, 'UFPer') }))
      : undefined;

  const codigoNumerico = text(ide, 'cMDF');
  const digitoVerificador = text(ide, 'cDV');
  const processoEmissao = text(ide, 'procEmi');
  const versaoProcesso = text(ide, 'verProc');

  const identificacao: MDFeIdentificacao = {
    ufInicio: textOrEmpty(ide, 'UFIni'),
    ufFim: textOrEmpty(ide, 'UFFim'),
    modal: (modalNum >= 1 && modalNum <= 4 ? modalNum : 1) as 1 | 2 | 3 | 4,
    serie: int(ide, 'serie') ?? 1,
    numero: int(ide, 'nMDF') ?? 0,
    dataEmissao: parseXmlDate(dhEmiRaw) ?? dhEmiRaw,
    tipoEmissao: (tpEmisNum >= 1 && tpEmisNum <= 3 ? tpEmisNum : 1) as 1 | 2 | 3,
    ambiente: tpAmbNum === 1 || tpAmbNum === 2 ? tpAmbNum : undefined,
    tipoEmitente: (tpEmitNum >= 1 && tpEmitNum <= 3 ? tpEmitNum : 2) as 1 | 2 | 3,
    tipoTransportador:
      tpTranspNum === 1 || tpTranspNum === 2 || tpTranspNum === 3 ? tpTranspNum : undefined,
    codigoNumerico,
    versaoProcesso,
    dataHoraInicioViagem: parseXmlDate(dhIniRaw) ?? dhIniRaw,
    indCanalVerde: text(ide, 'indCanalVerde') === '1' ? true : undefined,
    indCarregaPosterior: text(ide, 'indCarregaPosterior') === '1' ? true : undefined
  };

  return {
    identificacao,
    municipiosCarregamento,
    percurso,
    codigoNumerico,
    digitoVerificador,
    processoEmissao,
    versaoProcesso
  };
}

export function parseEmit(infMDFe: XmlNode): EmitenteProps {
  const emit = child(infMDFe, 'emit');
  if (!emit) throw new MDFeError('XML MDF-e invalido: grupo <emit> nao encontrado');

  const end = child(emit, 'enderEmit');
  return {
    cnpj: text(emit, 'CNPJ'),
    cpf: text(emit, 'CPF'),
    inscricaoEstadual: textOrEmpty(emit, 'IE'),
    nome: textOrEmpty(emit, 'xNome'),
    nomeFantasia: text(emit, 'xFant'),
    endereco: {
      logradouro: textOrEmpty(end, 'xLgr'),
      numero: textOrEmpty(end, 'nro'),
      complemento: text(end, 'xCpl'),
      bairro: textOrEmpty(end, 'xBairro'),
      codigoMunicipio: textOrEmpty(end, 'cMun'),
      municipio: textOrEmpty(end, 'xMun'),
      uf: textOrEmpty(end, 'UF'),
      cep: textOrEmpty(end, 'CEP'),
      telefone: text(end, 'fone'),
      email: text(end, 'email')
    }
  };
}

function parseProprietario(node: XmlNode | undefined): ProprietarioVeiculoProps | undefined {
  if (!node) return undefined;
  const tpPropRaw = textOrEmpty(node, 'tpProp');
  const tpProp: TipoProprietario =
    tpPropRaw === '0' || tpPropRaw === '1' || tpPropRaw === '2' ? tpPropRaw : '2';

  return {
    cnpj: text(node, 'CNPJ'),
    cpf: text(node, 'CPF'),
    rntrc: textOrEmpty(node, 'RNTRC'),
    nome: textOrEmpty(node, 'xNome'),
    inscricaoEstadual: text(node, 'IE'),
    uf: text(node, 'UF'),
    tipoProprietario: tpProp
  };
}

export function parseRodoviario(infMDFe: XmlNode): RodoviarioProps | undefined {
  const infModal = child(infMDFe, 'infModal');
  const rodo = child(infModal, 'rodo');
  if (!rodo) return undefined;

  const anttNode = child(rodo, 'infANTT');
  let infANTT: InfAnttProps | undefined;
  if (anttNode) {
    const ciotNodes = children(anttNode, 'infCIOT');
    const ciots: readonly CiotProps[] | undefined =
      ciotNodes.length > 0
        ? ciotNodes.map((c) => ({
            ciot: textOrEmpty(c, 'CIOT'),
            cnpj: text(c, 'CNPJ'),
            cpf: text(c, 'CPF')
          }))
        : undefined;

    const valeNode = child(anttNode, 'valePed');
    const dispNodes = children(valeNode, 'disp');
    const dispositivos: readonly DispositivoValePedagioProps[] = dispNodes.map((d) => ({
      cnpjFornecedor: textOrEmpty(d, 'CNPJForn'),
      cnpjPagador: text(d, 'CNPJPg'),
      cpfPagador: text(d, 'CPFPg'),
      numeroCompra: textOrEmpty(d, 'nCompra'),
      valor: num(d, 'vValePed') ?? 0,
      tipoValePedagio: text(d, 'tpValePed')
    }));

    const contrNodes = children(anttNode, 'infContratante');
    const contratantes: readonly ContratanteProps[] | undefined =
      contrNodes.length > 0
        ? contrNodes.map((ct) => {
            const infContr = child(ct, 'infContrato');
            return {
              nome: text(ct, 'xNome'),
              cnpj: text(ct, 'CNPJ'),
              cpf: text(ct, 'CPF'),
              idEstrangeiro: text(ct, 'idEstrangeiro'),
              numeroContrato: text(infContr, 'NroContrato'),
              valorContratoGlobal: num(infContr, 'vContratoGlobal')
            };
          })
        : undefined;

    const pagNodes = children(anttNode, 'infPag');
    infANTT = {
      rntrc: text(anttNode, 'RNTRC'),
      ciots,
      valePedagio:
        valeNode && dispositivos.length > 0
          ? {
              dispositivos,
              categoriaCombVeic: text(valeNode, 'categCombVeic')
            }
          : undefined,
      contratantes,
      pagamentos: pagNodes.length > 0 ? parseInfPagNodes(pagNodes) : undefined
    };
  }

  const tracao = child(rodo, 'veicTracao');
  const condutores: CondutorProps[] = children(tracao, 'condutor').map((c) => ({
    nome: textOrEmpty(c, 'xNome'),
    cpf: textOrEmpty(c, 'CPF')
  }));

  const rebNodes = children(rodo, 'veicReboque');
  const reboques: readonly VeiculoReboqueProps[] | undefined =
    rebNodes.length > 0
      ? rebNodes.map((r) => ({
          codigoInterno: text(r, 'cInt'),
          placa: textOrEmpty(r, 'placa'),
          renavam: text(r, 'RENAVAM'),
          tara: int(r, 'tara') ?? 0,
          capKg: int(r, 'capKG') ?? 0,
          capM3: int(r, 'capM3'),
          proprietario: parseProprietario(child(r, 'prop')),
          tipoCarroceria: text(r, 'tpCar'),
          uf: text(r, 'UF')
        }))
      : undefined;

  const lacRodoNodes = children(rodo, 'lacRodo');
  const lacres: readonly string[] | undefined =
    lacRodoNodes.length > 0 ? lacRodoNodes.map((l) => textOrEmpty(l, 'nLacre')) : undefined;

  return {
    codigoInterno: text(tracao, 'cInt'),
    placa: textOrEmpty(tracao, 'placa'),
    renavam: text(tracao, 'RENAVAM'),
    tara: int(tracao, 'tara') ?? 0,
    capKg: int(tracao, 'capKG'),
    capM3: int(tracao, 'capM3'),
    proprietario: parseProprietario(child(tracao, 'prop')),
    condutores,
    tipoRodado: text(tracao, 'tpRod'),
    tipoCarroceria: text(tracao, 'tpCar'),
    ufVeiculo: text(tracao, 'UF'),
    reboques,
    infANTT,
    codigoAgendamentoPorto: text(rodo, 'codAgPorto'),
    lacres
  };
}

export function parseInfDoc(infMDFe: XmlNode): readonly MunicipioDescarregamento[] {
  const infDoc = child(infMDFe, 'infDoc');
  return children(infDoc, 'infMunDescarga').map((mun) => {
    const docs: DocumentoVinculadoProps[] = [];

    for (const c of children(mun, 'infCTe')) {
      docs.push({
        chaveAcesso: textOrEmpty(c, 'chCTe'),
        tipo: 'cte',
        segCodBarra: text(c, 'SegCodBarra'),
        indReentrega: text(c, 'indReentrega') === '1' ? 1 : undefined
      });
    }

    for (const n of children(mun, 'infNFe')) {
      docs.push({
        chaveAcesso: textOrEmpty(n, 'chNFe'),
        tipo: 'nfe',
        segCodBarra: text(n, 'SegCodBarra'),
        indReentrega: text(n, 'indReentrega') === '1' ? 1 : undefined
      });
    }

    for (const m of children(mun, 'infMDFeTransp')) {
      docs.push({
        chaveAcesso: textOrEmpty(m, 'chMDFe'),
        tipo: 'mdfe',
        indReentrega: text(m, 'indReentrega') === '1' ? 1 : undefined
      });
    }

    return {
      codigoMunicipio: textOrEmpty(mun, 'cMunDescarga'),
      municipio: textOrEmpty(mun, 'xMunDescarga'),
      documentos: docs
    };
  });
}

export function parseSeguros(infMDFe: XmlNode): readonly SeguroProps[] | undefined {
  const segNodes = children(infMDFe, 'seg');
  if (segNodes.length === 0) return undefined;

  return segNodes.map((s) => {
    const infResp = child(s, 'infResp');
    const infSeg = child(s, 'infSeg');
    const averbs = children(s, 'nAver')
      .map((a) => a.text)
      .filter((v) => v.length > 0);
    const respNum = int(infResp, 'respSeg') === 2 ? 2 : 1;

    return {
      responsavel: respNum,
      cnpjResponsavel: text(infResp, 'CNPJ'),
      cpfResponsavel: text(infResp, 'CPF'),
      seguradora: infSeg
        ? {
            nome: textOrEmpty(infSeg, 'xSeg'),
            cnpj: textOrEmpty(infSeg, 'CNPJ')
          }
        : undefined,
      numeroApolice: text(s, 'nApol'),
      numerosAverbacao: averbs.length > 0 ? averbs : undefined
    };
  });
}

function parseLocalLotacao(node: XmlNode | undefined): LocalLotacaoProps | undefined {
  if (!node) return undefined;
  const cep = text(node, 'CEP');
  const latitude = text(node, 'latitude');
  const longitude = text(node, 'longitude');
  if (!cep && !latitude && !longitude) return undefined;
  return { cep, latitude, longitude };
}

export function parseProdPred(infMDFe: XmlNode): ProdutoPredominanteProps | undefined {
  const prod = child(infMDFe, 'prodPred');
  if (!prod) return undefined;
  const lot = child(prod, 'infLotacao');
  return {
    tipoCarga: textOrEmpty(prod, 'tpCarga'),
    descricao: textOrEmpty(prod, 'xProd'),
    ean: text(prod, 'cEAN'),
    ncm: text(prod, 'NCM'),
    localCarregamento: parseLocalLotacao(child(lot, 'infLocalCarrega')),
    localDescarregamento: parseLocalLotacao(child(lot, 'infLocalDescarrega'))
  };
}

export function parseTotais(infMDFe: XmlNode): TotaisMDFeParsed {
  const tot = child(infMDFe, 'tot');
  const cUnid = text(tot, 'cUnid') === '02' ? '02' : '01';
  return {
    quantidadeCTe: int(tot, 'qCTe') ?? 0,
    quantidadeNFe: int(tot, 'qNFe') ?? 0,
    quantidadeMDFe: int(tot, 'qMDFe') ?? 0,
    valorCarga: num(tot, 'vCarga') ?? 0,
    unidadeMedida: cUnid,
    pesoCarga: num(tot, 'qCarga') ?? 0
  };
}

export function parseLacres(infMDFe: XmlNode): readonly string[] | undefined {
  const nodes = children(infMDFe, 'lacres');
  if (nodes.length === 0) return undefined;
  return nodes.map((l) => textOrEmpty(l, 'nLacre'));
}

export function parseAutorizadosXml(infMDFe: XmlNode): readonly AutorizadoXmlProps[] | undefined {
  const nodes = children(infMDFe, 'autXML');
  if (nodes.length === 0) return undefined;
  return nodes.map((a) => ({ cnpj: text(a, 'CNPJ'), cpf: text(a, 'CPF') }));
}

export function parseInfAdic(infMDFe: XmlNode): InformacoesAdicionaisProps | undefined {
  const node = child(infMDFe, 'infAdic');
  if (!node) return undefined;
  const fisco = text(node, 'infAdFisco');
  const complementares = text(node, 'infCpl');
  if (!fisco && !complementares) return undefined;
  return { fisco, complementares };
}

export function parseRespTec(infMDFe: XmlNode): ResponsavelTecnicoProps | undefined {
  const node = child(infMDFe, 'infRespTec');
  if (!node) return undefined;
  return {
    cnpj: textOrEmpty(node, 'CNPJ'),
    contato: textOrEmpty(node, 'xContato'),
    email: textOrEmpty(node, 'email'),
    telefone: textOrEmpty(node, 'fone'),
    idCsrt: text(node, 'idCSRT'),
    hashCsrt: text(node, 'hashCSRT')
  };
}

export function parseProtocolo(root: XmlNode): ProtocoloMDFeParsed | undefined {
  const prot = child(root, 'protMDFe');
  const infProt = child(prot, 'infProt');
  if (!infProt) return undefined;

  const ambNum = int(infProt, 'tpAmb') === 1 ? 1 : 2;
  const dhRecbto = parseXmlDate(text(infProt, 'dhRecbto')) ?? new Date(0);

  return {
    ambiente: ambNum,
    versaoAplicativo: textOrEmpty(infProt, 'verAplic'),
    chaveAcesso: textOrEmpty(infProt, 'chMDFe'),
    dataRecebimento: dhRecbto,
    numeroProtocolo: textOrEmpty(infProt, 'nProt'),
    digestValue: text(infProt, 'digVal'),
    codigoStatus: textOrEmpty(infProt, 'cStat'),
    motivo: textOrEmpty(infProt, 'xMotivo')
  };
}

export function parseSuplementar(mdfeNode: XmlNode): SuplementarMDFeParsed | undefined {
  const supl = child(mdfeNode, 'infMDFeSupl');
  const qrCode = text(supl, 'qrCodMDFe');
  if (!qrCode) return undefined;
  return { qrCode };
}
