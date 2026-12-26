import { MDFeBuildOptions, MDFeBuildResult } from '@mdfe/contracts/XmlBuilder';
import { MDFe, MDFeProps } from '@mdfe/domain/entities';
import { MDFeDeps, tpAmbDe } from '@mdfe/application/deps';

export class GerarXmlMDFeUseCase {
  constructor(private readonly deps: MDFeDeps) {}

  execute(input: MDFe | MDFeProps, options?: MDFeBuildOptions): MDFeBuildResult {
    const ambientePadrao = tpAmbDe(this.deps.ambiente);
    const props: MDFeProps = {
      ...input,
      identificacao: {
        ...input.identificacao,
        ambiente: input.identificacao.ambiente ?? ambientePadrao
      }
    };
    const mdfe = new MDFe(props);
    return this.deps.xmlBuilder.build(mdfe, options);
  }
}
