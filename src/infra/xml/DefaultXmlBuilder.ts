import { formatDate, tagGroup } from '@brasil-fiscal/core';
import { MDFeBuildOptions, MDFeBuildResult, XmlBuilder } from '@mdfe/contracts/XmlBuilder';
import { MDFe } from '@mdfe/domain/entities';
import { assertValidMDFeProps } from '@mdfe/domain/validators/mdfe-validator';
import { MDFE_NAMESPACE, MDFE_VERSAO } from '@mdfe/shared/namespace';
import { generateMDFeAccessKey } from '@mdfe/shared/helpers/chave-acesso';
import { onlyDigits } from '@mdfe/shared/helpers/normalizacao';
import { buildInfMDFeSuplXml, buildMDFeQrCodeUrl } from '@mdfe/shared/helpers/qrcode';
import { buildEmitXml } from './builders/emit';
import {
  buildAutXml,
  buildInfAdicXml,
  buildInfRespTecXml,
  buildLacresXml,
  buildProdPredXml,
  buildSegXml,
  buildTotXml
} from './builders/extras';
import { buildIdeXml } from './builders/ide';
import { buildInfDocXml } from './builders/inf-doc';
import { buildRodoXml } from './builders/rodo';

export class DefaultXmlBuilder implements XmlBuilder {
  build(mdfe: MDFe, options?: MDFeBuildOptions): MDFeBuildResult {
    assertValidMDFeProps(mdfe);

    const ide = mdfe.identificacao;
    const ambiente: 1 | 2 = ide.ambiente ?? 2;
    const offset = ide.utcOffset ?? '-03:00';
    const dataEmissao = ide.dataEmissao ?? new Date();
    const dhEmi =
      typeof dataEmissao === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(dataEmissao)
        ? dataEmissao
        : formatDate(dataEmissao instanceof Date ? dataEmissao : new Date(dataEmissao), offset);

    const docEmit = onlyDigits(mdfe.emitente.cnpj) || onlyDigits(mdfe.emitente.cpf);
    const { chaveAcesso, codigoNumerico, digitoVerificador } = generateMDFeAccessKey({
      uf: mdfe.emitente.endereco.uf,
      dataEmissao: dhEmi,
      documentoEmitente: docEmit,
      serie: ide.serie,
      numero: ide.numero,
      tipoEmissao: ide.tipoEmissao ?? 1,
      codigoNumerico: ide.codigoNumerico,
      utcOffset: offset
    });

    const ideXml = buildIdeXml({
      mdfe,
      ambiente,
      codigoNumerico,
      digitoVerificador,
      dhEmi
    });

    const emitXml = buildEmitXml(mdfe.emitente);

    const modalInnerXml =
      ide.modal === 1 && mdfe.rodoviario
        ? buildRodoXml(mdfe.rodoviario, mdfe.emitente.endereco.uf)
        : '';
    const infModalXml = tagGroup('infModal', modalInnerXml, `versaoModal="${MDFE_VERSAO}"`);

    const infDocRes = buildInfDocXml(
      mdfe.municipiosDescarregamento,
      options?.ordenarDocumentos ?? false
    );

    const segXml = buildSegXml(mdfe.seguros);
    const prodPredXml = buildProdPredXml(mdfe.produtoPredominante);
    const totXml = buildTotXml(mdfe.totais, infDocRes);
    const lacresXml = buildLacresXml(mdfe.lacres);
    const autXml = buildAutXml(mdfe.autorizadosXml);
    const infAdicXml = buildInfAdicXml(mdfe.informacoesAdicionais, mdfe.informacoesComplementares);
    const infRespTecXml = buildInfRespTecXml(mdfe.responsavelTecnico);

    const infMDFeContent =
      ideXml +
      emitXml +
      infModalXml +
      infDocRes.xml +
      segXml +
      prodPredXml +
      totXml +
      lacresXml +
      autXml +
      infAdicXml +
      infRespTecXml;

    const infMDFeXml = tagGroup(
      'infMDFe',
      infMDFeContent,
      `Id="MDFe${chaveAcesso}" versao="${MDFE_VERSAO}"`
    );

    const qrCodeUrl = buildMDFeQrCodeUrl({
      chaveAcesso,
      ambiente,
      tipoEmissao: ide.tipoEmissao ?? 1,
      sign: options?.qrCodeSign
    });

    const incluirSupl = options?.incluirInfMDFeSupl ?? true;
    const infMDFeSuplXml = incluirSupl ? buildInfMDFeSuplXml(qrCodeUrl) : '';

    const xml = `<MDFe xmlns="${MDFE_NAMESPACE}">${infMDFeXml}${infMDFeSuplXml}</MDFe>`;

    return {
      xml,
      chaveAcesso,
      codigoNumerico,
      digitoVerificador,
      ambiente,
      qrCodeUrl,
      totais: {
        quantidadeCTe: mdfe.totais?.quantidadeCTe ?? infDocRes.quantidadeCTe,
        quantidadeNFe: mdfe.totais?.quantidadeNFe ?? infDocRes.quantidadeNFe,
        quantidadeMDFe: mdfe.totais?.quantidadeMDFe ?? infDocRes.quantidadeMDFe,
        valorCarga: mdfe.totais?.valorCarga ?? 0,
        pesoCarga: mdfe.totais?.pesoCarga ?? 0
      }
    };
  }
}
