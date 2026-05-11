import { signAccessToken, signRefreshToken, verifyAccessToken, verifyRefreshToken } from '../../src/utils/token';

process.env.JWT_SECRET = 'test_jwt_secret_64chars_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret_64chars_yyyyyyyyyyyyyyyyyyyyyyyyy';
process.env.JWT_EXPIRES_IN = '15m';
process.env.JWT_REFRESH_EXPIRES_IN = '7d';

describe('Token utilities', () => {
  const payload = { sub: '123', role: 'student', email: 'test@esprit.tn' };

  it('should sign and verify access tokens', () => {
    const token = signAccessToken(payload);
    const decoded = verifyAccessToken(token);
    expect(decoded.sub).toBe(payload.sub);
    expect(decoded.role).toBe(payload.role);
    expect(decoded.email).toBe(payload.email);
  });

  it('should sign and verify refresh tokens', () => {
    const token = signRefreshToken('123');
    const decoded = verifyRefreshToken(token);
    expect(decoded.sub).toBe('123');
  });

  it('should reject invalid access token', () => {
    expect(() => verifyAccessToken('invalid.token.here')).toThrow();
  });

  it('should reject tampered token', () => {
    const token = signAccessToken(payload);
    const [header, _payload, _sig] = token.split('.');
    const tampered = [header, _payload, 'invalidsig'].join('.');
    expect(() => verifyAccessToken(tampered)).toThrow();
  });
});
