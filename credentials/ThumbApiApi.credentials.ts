import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class ThumbApiApi implements ICredentialType {
	name = 'thumbApiApi';

	displayName = 'ThumbAPI API';

	icon: Icon = 'file:../icons/thumbapi.svg';

	documentationUrl = 'https://thumbapi.dev/docs/authentication';

	properties: INodeProperties[] = [
		{
			displayName:
				'Get your API key from the <a href="https://app.thumbapi.dev/api-setup" target="_blank">ThumbAPI dashboard → API Setup</a> and paste it below. New here? <a href="https://thumbapi.dev" target="_blank">Sign up free</a> — 50 credits/month, no credit card.',
			name: 'dashboardNotice',
			type: 'notice',
			default: '',
		},
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			placeholder: 'tb_live_...',
			description:
				'Tip: use "thumbapi_test" to verify the connection without burning credits — it returns a static placeholder image.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				'x-api-key': '={{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://api.thumbapi.dev',
			url: '/v1/generate',
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: {
				title: 'credential-test',
				format: 'youtube',
			},
		},
	};
}
