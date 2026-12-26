import { MDFe } from '@mdfe/domain/entities';

export type MDFeBuildTotais = {
  readonly quantidadeCTe: number;
  readonly quantidadeNFe: number;
  readonly quantidadeMDFe: number;
  readonly valorCarga: number;
  readonly pesoCarga: number;
};

export type MDFeBuildOptions = {
  readonly incluirInfMDFeSupl?: boolean;
  readonly ordenarDocumentos?: boolean;
  readonly qrCodeSign?: string;
};

export type MDFeBuildResult = {
  readonly xml: string;
  readonly chaveAcesso: string;
  readonly codigoNumerico: string;
  readonly digitoVerificador: string;
  readonly ambiente: 1 | 2;
  readonly qrCodeUrl: string;
  readonly totais: MDFeBuildTotais;
};

export interface XmlBuilder {
  build(mdfe: MDFe, options?: MDFeBuildOptions): MDFeBuildResult;
}
