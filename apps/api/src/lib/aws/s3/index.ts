import { S3Client } from '@aws-sdk/client-s3';

import { constants } from '@/utils/constant';

let client: S3Client | null = null;

const {
    region: AWS_S3_REGION,
    endpoint: AWS_S3_ENDPOINT,
    bucketName: AWS_S3_BUCKETNAME,
} = constants.aws.s3;

export const getS3Client = () => {
    if (client) {
        return client;
    }

    return (client = new S3Client({
        region: AWS_S3_REGION,
        ...(AWS_S3_ENDPOINT && {
            endpoint: AWS_S3_ENDPOINT,
            forcePathStyle: true,
        }),
    }));
};

export const s3BucketName = AWS_S3_BUCKETNAME;
export const s3Endpoint = AWS_S3_ENDPOINT;
export const s3Region = AWS_S3_REGION;
