<div align="center">
  <a href="https://tury.dev"><img src="https://tury.dev/logo.svg" alt="Turystack" width="88" height="88" /></a>
  <h1>@turystack/nestjs-observability</h1>
  <p>CloudWatch metrics for NestJS, written to the log as EMF.</p>
  <p>
    <a href="https://www.npmjs.com/package/@turystack/nestjs-observability"><img src="https://img.shields.io/npm/v/@turystack/nestjs-observability" alt="npm version" /></a>
    <a href="https://github.com/turystack/nestjs-observability/actions/workflows/typecheck.yml"><img src="https://github.com/turystack/nestjs-observability/actions/workflows/typecheck.yml/badge.svg?branch=main" alt="Typecheck and Lint" /></a>
    <a href="https://github.com/turystack/nestjs-observability/actions/workflows/tests.yml"><img src="https://github.com/turystack/nestjs-observability/actions/workflows/tests.yml/badge.svg?branch=main" alt="Tests" /></a>
    <a href="https://github.com/turystack/nestjs-observability/actions/workflows/build.yml"><img src="https://github.com/turystack/nestjs-observability/actions/workflows/build.yml/badge.svg?branch=main" alt="Build" /></a>
    <a href="https://github.com/turystack/nestjs-observability/actions/workflows/tests.yml"><img src="https://img.shields.io/badge/coverage-%E2%89%A585%25%20per%20file-brightgreen" alt="Coverage of at least 85% in every file" /></a>
    <a href="https://www.typescriptlang.org"><img src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&amp;logoColor=white" alt="TypeScript" /></a>
    <a href="https://github.com/turystack/nestjs-observability/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT license" /></a>
  </p>
  <p>
    <a href="https://tury.dev/libs/nestjs-observability">Documentation</a> ·
    <a href="https://www.npmjs.com/package/@turystack/nestjs-observability">npm</a> ·
    <a href="https://github.com/turystack/nestjs-observability/issues">Issues</a>
  </p>
</div>

## What it solves

CloudWatch-first metrics for NestJS via EMF: fire-and-forget counters, gauges, durations, and a @Measure decorator. Local adapter built-in.

- **No call to AWS while a request runs:** a metric is a log line that CloudWatch reads.
- **Counters, gauges and durations**, from a service or the `@Measure` decorator.
- **Typed names and dimensions**, once the app declares its `MetricMap`.
- **A local adapter** for development.

## Installation

```bash
pnpm add @turystack/nestjs-observability
```

### Peer dependencies

The host application provides these:

```bash
pnpm add @nestjs/common @nestjs/core @turystack/nestjs-config @turystack/nestjs-logger reflect-metadata
```

Optional — install only the ones whose feature you use:

```bash
pnpm add @opentelemetry/api @turystack/nestjs-context
```

## Example

```ts
import { Injectable, Module } from '@nestjs/common'
import {
  Measure,
  MetricsService,
  ObservabilityModule,
} from '@turystack/nestjs-observability'

@Injectable()
export class CheckoutService {
  constructor(private readonly metrics: MetricsService) {}

  @Measure('Checkout')
  async run() {
    this.metrics.count('OrderCreated', 1, { payment_method: 'pix' })
  }
}

@Module({
  imports: [
    ObservabilityModule.register({
      adapter: 'cloudwatch',
      cloudwatch: { namespace: 'Acme' },
      defaultDimensions: { service: 'api' },
    }),
  ],
  providers: [CheckoutService],
})
export class AppModule {}
```

## Documentation

Options, API reference and examples:

**https://tury.dev/libs/nestjs-observability**

## Development

```bash
pnpm install
pnpm typecheck
pnpm check
pnpm test
pnpm build
```

## License

[MIT](https://github.com/turystack/nestjs-observability/blob/main/LICENSE) © Turystack
