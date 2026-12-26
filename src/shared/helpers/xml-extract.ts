/** Extrai o primeiro elemento completo `<tag ...>...</tag>` (suporta prefixo de namespace). */
export function extrairElemento(xml: string, nome: string): string | undefined {
  const regex = new RegExp(`<(?:[\\w-]+:)?${nome}\\b[^>]*>[\\s\\S]*?<\\/(?:[\\w-]+:)?${nome}>`);
  const match = xml.match(regex);
  return match ? match[0] : undefined;
}

/** Extrai todas as ocorrencias de `<tag ...>...</tag>` no XML. */
export function extrairTodos(xml: string, nome: string): string[] {
  const regex = new RegExp(
    `<(?:[\\w-]+:)?${nome}\\b[^>]*>[\\s\\S]*?<\\/(?:[\\w-]+:)?${nome}>`,
    'g'
  );
  return xml.match(regex) ?? [];
}

/** Extrai o conteudo textual de uma tag simples `<tag>valor</tag>`. */
export function valorTag(xml: string, nome: string): string | undefined {
  const regex = new RegExp(`<(?:[\\w-]+:)?${nome}\\b[^>]*>([\\s\\S]*?)<\\/(?:[\\w-]+:)?${nome}>`);
  const match = xml.match(regex);
  return match ? match[1].trim() : undefined;
}

/** Remove prefixos de namespace de um fragmento XML (ex: `<ns0:protMDFe>` -> `<protMDFe>`). */
export function semPrefixo(xml: string): string {
  return xml
    .replace(/<(\/?)[a-zA-Z0-9_-]+:([a-zA-Z0-9_-]+)/g, '<$1$2')
    .replace(/\s+xmlns:[a-zA-Z0-9_-]+="[^"]*"/g, '');
}
