import { signAccessToken } from '@/lib/auth/access-jwt';

import {
    AccessTokenPayload,
    AccessTokenSigner,
} from '../../application/ports/access-token-signer.port';

export class JwtAccessTokenSigner implements AccessTokenSigner {
    sign(payload: AccessTokenPayload): string {
        return signAccessToken(payload);
    }
}
