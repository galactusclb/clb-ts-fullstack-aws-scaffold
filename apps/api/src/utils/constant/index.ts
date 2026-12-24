import { cacheConfig } from './cache';
import { RoleList } from './role';

export const constants = {
    NODE_ENV: process.env.NODE_ENV === 'production',
    PORT: process.env.PORT || 4000,
    auth: {
        ACCESS_SECRET: process.env.ACCESS_SECRET,
        REFRESH_SECRET: process.env.REFRESH_SECRET,
    },
    aws: {
        xray: {
            enabled: process.env.AWS_XRAY_ENABLED ?? false,
            serviceName: process.env.AWS_XRAY_SERVICE_NAME ?? 'scafold-api',
        },
        s3: {
            region: process.env.AWS_REGION,
            bucketName: process.env.AWS_S3_BUCKET_NAME,
            endpoint: process.env.AWS_ENDPOINT_OVERRIDE_URL,
        },
    },
    message: {
        validation: {
            required: 'This field is required',
            emailInvalid: 'Please enter a valid email',
            nameTooShort: 'Name must be at least 2 characters',
        },
    },
    role: RoleList,
    cache: cacheConfig,
};
