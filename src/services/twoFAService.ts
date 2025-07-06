export interface TwoFAService {
  fetch2FAData(): Promise<Record<string, any>>;
}

export type TwoFAResponse = {
  [domain: string]: {
    methods?: string[];
    documentation?: string;
    recovery?: string;
    notes?: string;
    [customMethod: string]: any; // for custom-software, custom-hardware, etc.
  };
};

export class TwoFAServiceImpl implements TwoFAService {
  async fetch2FAData(): Promise<TwoFAResponse> {
    try {
      const response = await fetch('https://api.2fa.directory/v4/all.json');
      if (!response.ok) {
        throw new Error(`2FA API error: ${response.status} ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      // Optionally log or handle error here
      throw new Error('Failed to fetch 2FA data: ' + (error instanceof Error ? error.message : error));
    }
  }
}
