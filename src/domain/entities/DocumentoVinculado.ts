export type TipoDocumentoVinculado = 'cte' | 'nfe' | 'mdfe';

export type DocumentoVinculadoProps = {
  readonly chaveAcesso: string;
  readonly tipo?: TipoDocumentoVinculado;
  readonly segCodBarra?: string;
  readonly indReentrega?: 0 | 1;
};

export type MunicipioCarregamento = {
  readonly codigoMunicipio: string;
  readonly municipio: string;
};

export type MunicipioDescarregamento = {
  readonly codigoMunicipio: string;
  readonly municipio: string;
  readonly documentos: readonly DocumentoVinculadoProps[];
};
