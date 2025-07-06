import { find2faDomain } from './find2faDomain';
import { ChromeBrowserAction } from './browser/browserAction';
import { ChromeBrowserTabs } from './browser/browserTabs'
import { BackgroundService } from './services/backgroundService';


const browserAction = new ChromeBrowserAction();
const browserTabs = new ChromeBrowserTabs();

const backgroundService = new BackgroundService(browserAction, browserTabs);
backgroundService.start();
