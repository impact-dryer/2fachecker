export interface IBrowserAction {
  setIcon(options: { path: string; tabId: number }): void;
}

export class BrowserAction implements IBrowserAction {
  setIcon(options: { path: string; tabId: number }) {
    chrome.action.setIcon(options);
  }
}

export class ChromeBrowserAction extends BrowserAction {}
