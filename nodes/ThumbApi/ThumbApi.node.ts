import {
	NodeApiError,
	NodeConnectionTypes,
	NodeOperationError,
	type IExecuteFunctions,
	type INodeExecutionData,
	type INodeType,
	type INodeTypeDescription,
	type JsonObject,
} from 'n8n-workflow';
import { thumbnailDescription } from './resources/thumbnail';

export class ThumbApi implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'ThumbAPI',
		name: 'thumbApi',
		icon: 'file:../../icons/thumbapi.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Generate platform-ready thumbnails from a title via ThumbAPI',
		defaults: {
			name: 'ThumbAPI',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'thumbApiApi',
				required: true,
				displayOptions: {
					show: {
						useTestKey: [false],
					},
				},
			},
		],
		requestDefaults: {
			baseURL: 'https://api.thumbapi.dev',
			headers: {
				'Content-Type': 'application/json',
				Accept: 'application/json',
			},
		},
		properties: [
			{
				displayName: 'Use Public Test Key',
				name: 'useTestKey',
				type: 'boolean',
				default: false,
				description:
					'Whether to use the public test key (thumbapi_test) instead of a saved credential. Returns a static placeholder image and does not consume any credits. Useful for verifying the workflow before adding a real API key.',
			},
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Thumbnail',
						value: 'thumbnail',
					},
				],
				default: 'thumbnail',
			},
			...thumbnailDescription,
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			try {
				const resource = this.getNodeParameter('resource', i) as string;
				const operation = this.getNodeParameter('operation', i) as string;

				if (resource !== 'thumbnail' || operation !== 'generate') {
					throw new NodeOperationError(
						this.getNode(),
						`Unsupported resource/operation: ${resource}/${operation}`,
						{ itemIndex: i },
					);
				}

				const title = this.getNodeParameter('title', i) as string;
				const format = this.getNodeParameter('format', i) as string;
				const category = this.getNodeParameter('category', i) as string;
				const model = this.getNodeParameter('model', i) as string;
				const outputFormat = this.getNodeParameter('outputFormat', i) as string;
				const usePhoto = this.getNodeParameter('usePhoto', i) as boolean;
				const useLogo = this.getNodeParameter('useLogo', i) as boolean;
				const customAssetsId = this.getNodeParameter('customAssetsId', i, '') as string;
				const additional = this.getNodeParameter('additionalOptions', i, {}) as {
					photoImage?: string;
					logoImage?: string;
				};
				const putBinary = this.getNodeParameter('putBinary', i, true) as boolean;
				const binaryPropertyName = this.getNodeParameter(
					'binaryPropertyName',
					i,
					'data',
				) as string;

				const body: Record<string, unknown> = { title };
				if (!customAssetsId) body.format = format;
				if (category && category !== 'auto') body.category = category;
				if (model && model !== 'sd') body.model = model;
				if (outputFormat && outputFormat !== 'webp') body.outputFormat = outputFormat;
				if (usePhoto) body.usePhoto = true;
				if (useLogo) body.useLogo = true;
				if (customAssetsId) body.customAssetsId = customAssetsId;
				if (additional.photoImage) body.photoImage = additional.photoImage;
				if (additional.logoImage) body.logoImage = additional.logoImage;

				const useTestKey = this.getNodeParameter('useTestKey', i, false) as boolean;

				const response = (useTestKey
					? await this.helpers.httpRequest({
							method: 'POST',
							url: 'https://api.thumbapi.dev/v1/generate',
							headers: {
								'x-api-key': 'thumbapi_test',
								'Content-Type': 'application/json',
							},
							body,
							json: true,
						})
					: await this.helpers.httpRequestWithAuthentication.call(this, 'thumbApiApi', {
							method: 'POST',
							url: 'https://api.thumbapi.dev/v1/generate',
							headers: { 'Content-Type': 'application/json' },
							body,
							json: true,
						})) as {
					image: string;
					format: string;
					outputFormat: string;
					// Added by the API on success. imageUrl is only present when the
					// generation was archived to the CDN, so both stay optional.
					generationId?: string;
					imageUrl?: string;
				};

				const item: INodeExecutionData = {
					json: {
						format: response.format,
						outputFormat: response.outputFormat,
						...(response.generationId ? { generationId: response.generationId } : {}),
						...(response.imageUrl ? { imageUrl: response.imageUrl } : {}),
						...(putBinary ? {} : { image: response.image }),
					},
					pairedItem: { item: i },
				};

				if (putBinary && response.image) {
					const match = response.image.match(/^data:(.+?);base64,(.+)$/);
					const mime =
						match?.[1] ?? (response.outputFormat === 'png' ? 'image/png' : 'image/webp');
					const base64 = match?.[2] ?? response.image;
					const buffer = Buffer.from(base64, 'base64');
					const ext = mime.split('/')[1] ?? response.outputFormat ?? 'webp';
					const safeTitle = (title || 'thumbnail').replace(/[^a-z0-9-_]+/gi, '-').slice(0, 60);

					item.binary = {
						[binaryPropertyName]: await this.helpers.prepareBinaryData(
							buffer,
							`${safeTitle}.${ext}`,
							mime,
						),
					};
				}

				returnData.push(item);
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: { error: (error as Error).message },
						pairedItem: { item: i },
					});
					continue;
				}
				throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i });
			}
		}

		return [returnData];
	}
}
