import { MDFeDeps } from '@mdfe/application/deps';
import { EventoMDFeParsed, MDFeParsed } from '@mdfe/contracts/XmlParser';

export class ParseXmlMDFeUseCase {
  constructor(private readonly deps: MDFeDeps) {}

  execute(xml: string): MDFeParsed {
    return this.deps.xmlParser.parseMDFe(xml);
  }

  parseEvento(xml: string): EventoMDFeParsed {
    return this.deps.xmlParser.parseEvento(xml);
  }
}
