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

async function check2FAAndSetIcon(tabId: number, url: string) {
  const domain = getDomain(url);
  if (!domain) return;
  try {
    const response = await fetch('https://api.2fa.directory/v4/all.json');
    const data = await response.json();
    let found: boolean | null = null;
    // Try to find the best matching domain key
    let matchedKey = null;
    for (const key in data) {
      if (domain === key || domain.endsWith('.' + key)) {
        matchedKey = key;
        break;
      }
    }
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
    chrome.action.setIcon({ path: iconPath, tabId });
  } catch (e) {
    console.log('Error fetching 2FA data:', e);
    // fallback to gray icon on error
    chrome.action.setIcon({
      path: '../icons/icon-gray-100.png',
      tabId,
    });
  }
}

chrome.tabs.onActivated.addListener(activeInfo => {
  chrome.tabs.get(activeInfo.tabId, tab => {
    if (tab.url) check2FAAndSetIcon(activeInfo.tabId, tab.url);
  });
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (tab.active && tab.url && changeInfo.status === 'complete') {
    check2FAAndSetIcon(tabId, tab.url);
  }
});
