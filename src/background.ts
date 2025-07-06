import { find2faDomain } from './find2faDomain';
import { BrowserAction } from './browserAction';
import { BrowserTabs } from './browserTabs';

function polling() {
  // console.log("polling");
  setTimeout(polling, 1000 * 30);
}

polling();

export function getDomain(url: string): string | null {
  try {
    const { hostname } = new URL(url);
    return hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
}

const browserAction = new BrowserAction();
const browserTabs = new BrowserTabs();

async function check2FAAndSetIcon(tabId: number, url: string) {
  const domain = getDomain(url);
  if (!domain) return;
  try {
    const response = await fetch('https://api.2fa.directory/v4/all.json');
    const data = await response.json();
    let found: boolean | null = null;
    // Use extracted logic
    const matchedKey = find2faDomain(data, domain);
    if (matchedKey) {
      const entry = data[matchedKey];
      found = Array.isArray(entry.methods) && entry.methods.length > 0;
    }
    let iconPath;
    if (found === true) {
      iconPath = '../icons/icon-green-100.png';
    } else if (found === false) {
      iconPath = '../icons/icon-red-100.png';
    } else {
      iconPath = '../icons/icon-gray-100.png';
    }
    browserAction.setIcon({ path: iconPath, tabId });
  } catch (e) {
    console.log('Error fetching 2FA data:', e);
    // fallback to gray icon on error
    browserAction.setIcon({
      path: '../icons/icon-gray-100.png',
      tabId,
    });
  }
}

browserTabs.onActivated.addListener(activeInfo => {
  browserTabs.get(activeInfo.tabId, tab => {
    if (tab.url) check2FAAndSetIcon(activeInfo.tabId, tab.url);
  });
});

browserTabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (tab.active && tab.url && changeInfo.status === 'complete') {
    check2FAAndSetIcon(tabId, tab.url);
  }
});
