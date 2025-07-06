import { BrowserAction, ChromeBrowserAction } from "../browser/browserAction";
import { BrowserTabs, ChromeBrowserTabs } from "../browser/browserTabs";
import { find2faDomain } from "../find2faDomain";
import { ITwoFAService } from "./twoFAService";

export function getDomain(url: string): string | null {
    try {
        const { hostname } = new URL(url);
        return hostname.replace(/^www\./, '');
    } catch {
        return null;
    }
}

export class BackgroundService {
    private browserAction: BrowserAction;
    private browserTabs: BrowserTabs;
    private twoFAService: ITwoFAService;

    constructor(browserAction: BrowserAction, browserTabs: BrowserTabs, twoFAService: ITwoFAService) {
        this.browserAction = browserAction;
        this.browserTabs = browserTabs;
        this.twoFAService = twoFAService;
    }

    start() {
        this.browserTabs.onActivated.addListener(activeInfo => {
            this.browserTabs.get(activeInfo.tabId, tab => {
                if (tab.url) this.check2FAAndSetIcon(activeInfo.tabId, tab.url);
            });
        });
        this.browserTabs.onUpdated.addListener((tabId, changeInfo, tab) => {
            if (tab.active && tab.url && changeInfo.status === 'complete') {
                this.check2FAAndSetIcon(tabId, tab.url);
            }
        });
    }
    async check2FAAndSetIcon(tabId: number, url: string) {
        const domain = getDomain(url);
        if (!domain) return;
        try {
            const data = await this.twoFAService.fetch2FAData();
            let found: boolean | null = null;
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
            this.browserAction.setIcon({ path: iconPath, tabId });
        } catch (e) {
            console.log('Error fetching 2FA data:', e);
            this.browserAction.setIcon({
                path: '../icons/icon-gray-100.png',
                tabId,
            });
        }
    }
}