import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';

import { s3 } from '@/lib/aws';

import {
    FileStorageProvider,
    StoredFile,
    UploadFileParams,
} from '../interfaces/file-storage-provider.interface';

const { getS3Client, s3BucketName, s3Endpoint, s3Region } = s3;

export class S3FileStorageProvider implements FileStorageProvider {
    private client = getS3Client();
    private bucket = s3BucketName;

    async uploadFile({ key, body, contentType }: UploadFileParams): Promise<string> {
        const command = new PutObjectCommand({
            Bucket: this.bucket,
            Key: key,
            Body: body,
            ContentType: contentType,
        });

        await this.client.send(command);

        return key;
    }

    getFileUrl(key: string): string {
        // A custom endpoint is path-style, so the bucket belongs in the path
        const base = s3Endpoint
            ? `${s3Endpoint}/${this.bucket}`
            : `https://${this.bucket}.s3.${s3Region}.amazonaws.com`;

        return `${base}/${key}`;
    }

    async getFile(key: string): Promise<StoredFile> {
        const command = new GetObjectCommand({ Bucket: this.bucket, Key: key });

        const response = await this.client.send(command);

        if (!response.Body) {
            throw new Error(`Empty S3 object body for key: ${key}`);
        }

        return {
            body: await response.Body.transformToByteArray(),
            contentType: response.ContentType,
        };
    }

    async deleteFile(key: string): Promise<void> {
        const command = new DeleteObjectCommand({
            Bucket: this.bucket,
            Key: key,
        });

        await this.client.send(command);
    }
}
