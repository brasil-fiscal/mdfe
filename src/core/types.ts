export type StatusServicoResult = {
  /** cStat 107 = servico em operacao. */
  readonly online: boolean;
  readonly codigoStatus: string;
  readonly motivo: string;
  readonly versaoAplicativo?: string;
  readonly codigoUf?: string;
  readonly dataHoraRecebimento?: Date;
  /** tMed: tempo medio de resposta em segundos. */
  readonly tempoMedio?: number;
  readonly observacao?: string;
};

/** Rejeicao nao chega aqui: lanca SefazRejectError, seguindo o padrao de @brasil-fiscal/nfe e cte. */
export type TransmitResult = {
  readonly autorizado: boolean;
  readonly protocolo: string;
  readonly chaveAcesso: string;
  readonly codigoStatus: string;
  readonly motivo: string;
  readonly xmlAssinado: string;
  /** mdfeProc (MDFe assinado + protMDFe): XML autorizado para guarda fiscal. */
  readonly xmlProtocolado: string;
  readonly dataAutorizacao?: Date;
  readonly versaoAplicativo?: string;
};

export type ConsultaResult = {
  readonly codigoStatus: string;
  readonly motivo: string;
  /** cStat 100 = autorizado. */
  readonly autorizado: boolean;
  /** cStat 101 = cancelado. */
  readonly cancelado: boolean;
  /** cStat 132 = encerrado. */
  readonly encerrado: boolean;
  readonly chaveAcesso: string;
  readonly protocolo?: string;
  readonly dataAutorizacao?: Date;
  readonly protMDFe?: string;
  /** procEventoMDFe vinculados ao MDF-e. */
  readonly eventos: readonly string[];
};

export type MDFeNaoEncerradoRegistro = {
  readonly chaveAcesso: string;
  readonly protocolo: string;
};

export type NaoEncerradosResult = {
  readonly codigoStatus: string;
  readonly motivo: string;
  readonly versaoAplicativo?: string;
  readonly codigoUf?: string;
  readonly documentos: readonly MDFeNaoEncerradoRegistro[];
};

export type EventoResult = {
  readonly sucesso: boolean;
  readonly codigoStatus: string;
  readonly motivo: string;
  readonly protocolo?: string;
  readonly dataRegistro?: Date;
  readonly eventoXml: string;
  /** procEventoMDFe (eventoMDFe assinado + retEventoMDFe). */
  readonly xmlProtocolado: string;
};
