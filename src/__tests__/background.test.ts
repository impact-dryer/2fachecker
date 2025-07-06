import { getDomain } from '../background';


describe('getDomain', () => {

  it('should extract domain without www', () => {
    expect(getDomain('https://www.example.com')).toBe('example.com');
    expect(getDomain('https://example.com')).toBe('example.com');
    expect(getDomain('http://sub.example.com')).toBe('sub.example.com');
  });

  it('should return null for invalid URLs', () => {
    expect(getDomain('not a url')).toBeNull();
    expect(getDomain('')).toBeNull();
  });
});

// Note: check2FAAndSetIcon is async and uses chrome/fetch, so it should be tested with mocks in a real test environment.
// Here is a basic structure for such a test (pseudo, not runnable without proper mocks):
/*
describe('check2FAAndSetIcon', () => {
  it('should set icon to green if 2FA is supported', async () => {
    // mock fetch and chrome.action.setIcon
    // call check2FAAndSetIcon(tabId, url)
    // expect chrome.action.setIcon to be called with green icon
  });

  it('should set icon to red if 2FA is not supported', async () => {
    // mock fetch and chrome.action.setIcon
    // call check2FAAndSetIcon(tabId, url)
    // expect chrome.action.setIcon to be called with red icon
  });
});
*/
