import { Service } from '@moarvex/cordis'

/** Service whose public annotations are intentionally absent. */
export class WritableService extends Service {
  value = 1

  echo(input = 'value') {
    return input
  }
}

declare module '@moarvex/cordis' {
  interface Context {
    writable: WritableService
  }
}

export default WritableService
