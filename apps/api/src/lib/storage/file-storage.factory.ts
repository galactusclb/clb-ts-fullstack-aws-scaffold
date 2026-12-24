import { S3FileStorageProvider } from './providers/s3.provider';

type FileStorageProviderName = 's3';

export function createFileStorageProvider(name: FileStorageProviderName) {
    switch (name) {
        case 's3':
            return new S3FileStorageProvider();
        default:
            throw new Error(`Unknown file storage provider: ${name}`);
    }
}
