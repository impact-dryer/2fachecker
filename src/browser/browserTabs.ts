export interface BrowserTabs {
  get(tabId: number, callback: (tab: any) => void): void;
  onActivated: { addListener(callback: (activeInfo: any) => void): void };
  onUpdated: { addListener(callback: (tabId: number, changeInfo: any, tab: any) => void): void };
}

export class ChromeBrowserTabs implements BrowserTabs {
  get(tabId: number, callback: (tab: any) => void) {
    chrome.tabs.get(tabId, callback);
  }
  onActivated = chrome.tabs.onActivated;
  onUpdated = chrome.tabs.onUpdated;
}
