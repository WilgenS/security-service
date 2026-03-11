export interface JwtPayload {
    sub: number;
    email: string;
    jti: string;
    iat: number;
    exp: number;
}