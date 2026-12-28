import { describeEnvNamesInDocs } from '@turystack/nestjs-config/testing'

describeEnvNamesInDocs({
	notEnv: [
		'OBSERVABILITY_ADAPTER',
	],
	testFileUrl: import.meta.url,
})
