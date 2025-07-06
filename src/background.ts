import { ChromeBrowserAction } from './api/browserAction';
import { ChromeBrowserTabs } from './api/browserTabs'
import { BackgroundService } from './services/backgroundService';
import { TwoFAServiceImpl } from './services/twoFAService';


const browserAction = new ChromeBrowserAction();
const browserTabs = new ChromeBrowserTabs();
const twoFAService = new TwoFAServiceImpl();
const backgroundService = new BackgroundService(browserAction, browserTabs, twoFAService);
backgroundService.start();
