import { ChromeBrowserAction } from './api/browserAction';
import { ChromeBrowserTabs } from './api/browserTabs'
import { BackgroundService } from './services/backgroundService';
import { IndexedDbCacheService } from './services/cacheService';
import { TwoFAServiceImpl } from './services/twoFAService';

interface TwoFAInfo {
  methods?: string[];
  documentation?: string;
  recovery?: string;
  notes?: string;
  [customMethod: string]: any;
}

const browserAction = new ChromeBrowserAction();
const browserTabs = new ChromeBrowserTabs();
const twoFAService = new TwoFAServiceImpl(new IndexedDbCacheService<TwoFAInfo>(
    '2fa-checker-cache',
    'twofa-data',
    1
    ));
const backgroundService = new BackgroundService(browserAction, browserTabs, twoFAService);
backgroundService.start();
