import { DFeError } from '@brasil-fiscal/core';

export class MDFeError extends DFeError {
  public readonly code: string;

  constructor(message: string, code = 'MDFE_ERROR', cause?: Error) {
    super(message, cause);
    this.name = 'MDFeError';
    this.code = code;
  }
}
