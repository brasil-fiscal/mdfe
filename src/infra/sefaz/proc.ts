import { MDFE_NAMESPACE, MDFE_VERSAO } from '@mdfe/shared/namespace';

const DECLARACAO = '<?xml version="1.0" encoding="UTF-8"?>';

function semDeclaracao(xml: string): string {
  return xml.replace(/<\?xml[^?]*\?>\s*/g, '');
}

/** mdfeProc = MDFe assinado + protMDFe da SVRS (documento fiscal com validade juridica). */
export function montarMDFeProc(mdfeAssinado: string, protMDFe: string): string {
  return (
    DECLARACAO +
    `<mdfeProc xmlns="${MDFE_NAMESPACE}" versao="${MDFE_VERSAO}">` +
    semDeclaracao(mdfeAssinado) +
    semDeclaracao(protMDFe) +
    '</mdfeProc>'
  );
}

/** procEventoMDFe = eventoMDFe assinado + retEventoMDFe da SVRS. */
export function montarProcEventoMDFe(eventoAssinado: string, retEventoMDFe: string): string {
  return (
    DECLARACAO +
    `<procEventoMDFe xmlns="${MDFE_NAMESPACE}" versao="${MDFE_VERSAO}">` +
    semDeclaracao(eventoAssinado) +
    semDeclaracao(retEventoMDFe) +
    '</procEventoMDFe>'
  );
}
