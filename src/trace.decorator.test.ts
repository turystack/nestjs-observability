import { trace } from '@opentelemetry/api'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { Trace } from '@/trace.decorator.js'
import { registerTraceContext } from '@/tracing.context.js'
import { getTracing, registerTracing } from '@/tracing.context.registry.js'
import { TracingService } from '@/tracing.service.js'

class ChargePaymentUseCase {
	private readonly _currency = 'BRL'

	@Trace('charge-payment', {
		provider: 'stripe',
	})
	async execute(total: number, invoice: string): Promise<string> {
		if (total <= 0) {
			throw new Error('nothing to charge')
		}

		return `${invoice}:${total}:${this._currency}`
	}
}

/** Stands for the SDK an application configures: it keeps each span opened. */
function tracer() {
	const spans: {
		attributes: Record<string, string>
		ended: boolean
		error?: Error
		name: string
	}[] = []

	vi.spyOn(trace, 'getTracer').mockReturnValue({
		startActiveSpan: (name: string, run: (span: unknown) => unknown) => {
			const span = {
				attributes: {} as Record<string, string>,
				ended: false,
				error: undefined as Error | undefined,
				name,
			}
			spans.push(span)

			return run({
				end: () => {
					span.ended = true
				},
				recordException: (error: Error) => {
					span.error = error
				},
				setAttribute: (key: string, value: string) => {
					span.attributes[key] = value
				},
				setStatus: () => undefined,
			})
		},
	} as never)

	return spans
}

afterEach(() => {
	registerTracing(undefined as never)
	registerTraceContext(undefined)
	vi.restoreAllMocks()
})

describe('@Trace', () => {
	it('says what is missing when the module never registered', async () => {
		expect(() => getTracing()).toThrow('ObservabilityModule.register()')
		expect(() => new ChargePaymentUseCase().execute(10, 'inv_1')).toThrow(
			'ObservabilityModule.register()',
		)
	})

	it('changes nothing until the application configures an SDK', async () => {
		registerTracing(new TracingService())
		const useCase = new ChargePaymentUseCase()

		await expect(useCase.execute(10, 'inv_1')).resolves.toBe('inv_1:10:BRL')
		await expect(useCase.execute(0, 'inv_1')).rejects.toThrow(
			'nothing to charge',
		)
	})

	it('runs the method in a span of its name, with its attributes and the correlation id', async () => {
		registerTracing(new TracingService())
		registerTraceContext(() => ({
			correlation_id: 'cor_1',
		}))
		const spans = tracer()

		await new ChargePaymentUseCase().execute(10, 'inv_1')

		expect(spans).toEqual([
			{
				attributes: {
					correlation_id: 'cor_1',
					provider: 'stripe',
				},
				ended: true,
				error: undefined,
				name: 'charge-payment',
			},
		])
	})

	it('records the failure on the span and lets it through', async () => {
		registerTracing(new TracingService())
		const spans = tracer()

		await expect(
			new ChargePaymentUseCase().execute(0, 'inv_1'),
		).rejects.toThrow('nothing to charge')

		expect(spans[0]).toMatchObject({
			ended: true,
			error: new Error('nothing to charge'),
		})
	})
})
