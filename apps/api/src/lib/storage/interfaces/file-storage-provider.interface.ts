export interface UploadFileParams {
    key: string;
    body: Buffer | Uint8Array | string;
    contentType?: string;
}

export interface StoredFile {
    body: Uint8Array;
    contentType?: string;
}

export interface FileStorageProvider {
    uploadFile(params: UploadFileParams): Promise<string>;
    getFileUrl(key: string): string;
    getFile(key: string): Promise<StoredFile>;
    deleteFile(key: string): Promise<void>;
}
