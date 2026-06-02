import type { INodeProperties } from 'n8n-workflow';

const showOnly = {
	resource: ['thumbnail'],
	operation: ['generate'],
};

export const thumbnailGenerateDescription: INodeProperties[] = [
	{
		displayName: 'Title',
		name: 'title',
		type: 'string',
		default: 'From Title to Thumbnail in One API Call',
		required: true,
		description: 'The title to generate a thumbnail for (max 200 characters)',
		displayOptions: { show: showOnly },
		routing: {
			send: { type: 'body', property: 'title' },
		},
	},
	{
		displayName: 'Format',
		name: 'format',
		type: 'options',
		default: 'youtube',
		description:
			'Output dimensions for the thumbnail. Ignored when a Custom Assets ID is provided (the saved reference set\'s format is used instead).',
		options: [
			{ name: 'Blog Post (1200×630)', value: 'blogpost' },
			{ name: 'Instagram (1024×1024)', value: 'instagram' },
			{ name: 'LinkedIn (1200×627)', value: 'linkedin' },
			{ name: 'X / Twitter (1200×675)', value: 'x' },
			{ name: 'YouTube (1280×720)', value: 'youtube' },
		],
		displayOptions: { show: showOnly },
		routing: {
			send: { type: 'body', property: 'format' },
		},
	},
	{
		displayName: 'Category',
		name: 'category',
		type: 'options',
		default: 'auto',
		description:
			'Content niche. Biases reference search and final tone. Leave on Auto unless you know the niche.',
		options: [
			{ name: 'Auto (Default)', value: 'auto' },
			{ name: 'Business & Finance', value: 'business-finance' },
			{ name: 'Creative & Design', value: 'creative-design' },
			{ name: 'Education & Tutorial', value: 'education-tutorial' },
			{ name: 'Entertainment & Comedy', value: 'entertainment-comedy' },
			{ name: 'Fitness & Wellness', value: 'fitness-wellness' },
			{ name: 'Food & Cooking', value: 'food-cooking' },
			{ name: 'Gaming', value: 'gaming' },
			{ name: 'Lifestyle & Vlog', value: 'lifestyle-vlog' },
			{ name: 'Medical & Healthcare', value: 'medical-healthcare' },
			{ name: 'News & Commentary', value: 'news-commentary' },
			{ name: 'Tech & SaaS', value: 'tech-saas' },
			{ name: 'Travel', value: 'travel' },
		],
		displayOptions: { show: showOnly },
		routing: {
			send: { type: 'body', property: 'category' },
		},
	},
	{
		displayName: 'Model (Quality)',
		name: 'model',
		type: 'options',
		default: 'sd',
		description: 'SD is 1K render (10 credits). HD is 2K render (20 credits, Pro/Business plans only).',
		options: [
			{ name: 'SD — 1K (Default)', value: 'sd' },
			{ name: 'HD — 2K (Pro+)', value: 'hd' },
		],
		displayOptions: { show: showOnly },
		routing: {
			send: { type: 'body', property: 'model' },
		},
	},
	{
		displayName: 'Output Format',
		name: 'outputFormat',
		type: 'options',
		default: 'webp',
		options: [
			{ name: 'WebP (Default, Smaller)', value: 'webp' },
			{ name: 'PNG (Lossless)', value: 'png' },
		],
		displayOptions: { show: showOnly },
		routing: {
			send: { type: 'body', property: 'outputFormat' },
		},
	},
	{
		displayName: 'Use Saved Photo',
		name: 'usePhoto',
		type: 'boolean',
		default: false,
		description:
			'Whether to include your saved Personal Photo as the main subject. +2 credits.',
		displayOptions: { show: showOnly },
		routing: {
			send: { type: 'body', property: 'usePhoto' },
		},
	},
	{
		displayName:
			'Make sure your Personal Photo is uploaded in the <a href="https://app.thumbapi.dev/assets" target="_blank">ThumbAPI dashboard → Assets</a> first.',
		name: 'usePhotoNotice',
		type: 'notice',
		default: '',
		displayOptions: {
			show: {
				...showOnly,
				usePhoto: [true],
			},
		},
	},
	{
		displayName: 'Use Saved Logo',
		name: 'useLogo',
		type: 'boolean',
		default: false,
		description:
			'Whether to overlay your saved brand Logo in the corner. +2 credits.',
		displayOptions: { show: showOnly },
		routing: {
			send: { type: 'body', property: 'useLogo' },
		},
	},
	{
		displayName:
			'Make sure your Logo is uploaded in the <a href="https://app.thumbapi.dev/assets" target="_blank">ThumbAPI dashboard → Assets</a> first.',
		name: 'useLogoNotice',
		type: 'notice',
		default: '',
		displayOptions: {
			show: {
				...showOnly,
				useLogo: [true],
			},
		},
	},
	{
		displayName: 'Custom Assets ID',
		name: 'customAssetsId',
		type: 'string',
		default: '',
		placeholder: 'm6XhjtZNdF0N2AFXUOiq',
		description:
			'Optional. ID of a saved reference dataset (1–6 style images) to clone its visual style. The set\'s stored format wins — Format above is ignored when this is set. +2 credits. Pro/Business plans only.',
		displayOptions: { show: showOnly },
		routing: {
			send: {
				type: 'body',
				property: 'customAssetsId',
				value: '={{$value || undefined}}',
			},
		},
	},
	{
		displayName:
			'Create a reference dataset in the <a href="https://app.thumbapi.dev/assets" target="_blank">ThumbAPI dashboard → Assets → Reference Sets</a> (upload 1–6 style images) and paste its ID here. The AI will clone that style at 80–100% fidelity.',
		name: 'customAssetsIdNotice',
		type: 'notice',
		default: '',
		displayOptions: {
			show: showOnly,
		},
	},
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: { show: showOnly },
		options: [
			{
				displayName: 'Inline Photo (Base64)',
				name: 'photoImage',
				type: 'string',
				default: '',
				placeholder: 'data:image/jpeg;base64,/9j/4AAQ...',
				description:
					'Override the saved Personal Photo with an inline base64 data URI. Max 2MB. Requires Use Saved Photo to be enabled.',
				routing: {
					send: {
						type: 'body',
						property: 'photoImage',
						value: '={{$value || undefined}}',
					},
				},
			},
			{
				displayName: 'Inline Logo (Base64)',
				name: 'logoImage',
				type: 'string',
				default: '',
				placeholder: 'data:image/png;base64,iVBORw0KGgo...',
				description:
					'Override the saved Logo with an inline base64 data URI. Max 1MB. Requires Use Saved Logo to be enabled.',
				routing: {
					send: {
						type: 'body',
						property: 'logoImage',
						value: '={{$value || undefined}}',
					},
				},
			},
		],
	},
	{
		displayName: 'Put Output In Binary',
		name: 'putBinary',
		type: 'boolean',
		default: true,
		description:
			'Whether to decode the returned base64 image and attach it to the item as binary data (under property "data"). Disable to keep the raw base64 data URI in JSON.',
		displayOptions: { show: showOnly },
	},
	{
		displayName: 'Binary Property',
		name: 'binaryPropertyName',
		type: 'string',
		default: 'data',
		description: 'Name of the binary property to write the decoded image into',
		displayOptions: {
			show: {
				...showOnly,
				putBinary: [true],
			},
		},
	},
];
