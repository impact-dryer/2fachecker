import { TwoFAService, TwoFAServiceImpl } from '../services/twoFAService';

describe('TwoFAService', () => {
  let service: TwoFAService;

  beforeEach(() => {
    service = new TwoFAServiceImpl();
  });

  it('should return JSON data on success', async () => {
    const mockData = { 'example.com': { methods: ['sms'] } };
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockData),
    }) as any;
    await expect(service.fetch2FAData()).resolves.toEqual(mockData);
  });

  it('should throw on non-ok response', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 500,
      statusText: 'Internal Server Error',
    }) as any;
    await expect(service.fetch2FAData()).rejects.toThrow('2FA API error: 500 Internal Server Error');
  });

  it('should throw on fetch error', async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error('network fail')) as any;
    await expect(service.fetch2FAData()).rejects.toThrow('Failed to fetch 2FA data: network fail');
  });
});
