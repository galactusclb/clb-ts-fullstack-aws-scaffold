import path from 'path';

import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
    output: 'standalone',
    cacheComponents: true,
    cacheHandlers: {
        default: path.resolve('./src/lib/redis/index.mjs'),
    },
    reactCompiler: true,
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: '*.cloudfront.net',
                port: '',
                pathname: '**',
            },
        ],
    },
};

export default nextConfig;
