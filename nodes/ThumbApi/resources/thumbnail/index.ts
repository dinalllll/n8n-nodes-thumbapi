import type { INodeProperties } from 'n8n-workflow';
import { thumbnailGenerateDescription } from './generate';

export const thumbnailDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: { resource: ['thumbnail'] },
		},
		options: [
			{
				name: 'Generate',
				value: 'generate',
				action: 'Generate a thumbnail',
				description: 'Generate a thumbnail from a title',
				routing: {
					request: {
						method: 'POST',
						url: '/v1/generate',
					},
				},
			},
		],
		default: 'generate',
	},
	...thumbnailGenerateDescription,
];
