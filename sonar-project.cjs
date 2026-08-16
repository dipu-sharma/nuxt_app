const scanner = require('sonarqube-scanner').default

if (!process.env.SONAR_TOKEN) {
	console.error('SONAR_TOKEN is not set. Set it before running `yarn sonar`.')
	process.exit(1)
}

scanner(
	{
		serverUrl: process.env.SONAR_SERVER_URL || 'http://localhost:9000',
		token: process.env.SONAR_TOKEN,
		options: {
			'sonar.projectKey': 'nuxt_project',
			'sonar.projectName': 'Nuxt Frontend',
			'sonar.projectVersion': '1.0.0',
			'sonar.sources': 'src',
			'sonar.exclusions': 'node_modules/**, .nuxt/**, dist/**',
			'sonar.javascript.lcov.reportPaths': 'coverage/lcov.info',
		},
	},
	() => process.exit(),
)
