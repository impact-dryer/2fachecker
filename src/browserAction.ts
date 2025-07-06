export interface BrowserAction {
  setIcon(options: { path: string; tabId: number }): void;
}

export class ChromeBrowserAction implements BrowserAction {
  setIcon(options: { path: string; tabId: number }) {
    chrome.action.setIcon(options);
  }
}
