import { find2faDomain } from '../utils/find2faDomain';

describe('find2faDomain', () => {
  const data = {
    'example.com': { methods: ['sms'] },
    'sub.example.com': { methods: ['totp'] },
    'another.com': {},
    'test.org': { methods: ['email'] },
  };

  it('should match exact domain', () => {
    expect(find2faDomain(data, 'example.com')).toBe('example.com');
    expect(find2faDomain(data, 'test.org')).toBe('test.org');
  });

  it('should match subdomain', () => {
    expect(find2faDomain(data, 'foo.example.com')).toBe('example.com');
    expect(find2faDomain(data, 'bar.sub.example.com')).toBe('example.com');
  });

  it('should return null if no match', () => {
    expect(find2faDomain(data, 'notfound.com')).toBeNull();
    expect(find2faDomain(data, 'foo.bar')).toBeNull();
  });
});