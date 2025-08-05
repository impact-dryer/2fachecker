import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import './popup.css';
import { getDomain } from "./services/backgroundService";
import { find2faDomain } from "./utils/find2faDomain";
import { TwoFAServiceImpl } from "./services/twoFAService";
import TwoFAMethods from "./components/TwoFAMethods";
import { IndexedDbCacheService } from "./services/cacheService";

interface TwoFAInfo {
  methods?: string[];
  documentation?: string;
  recovery?: string;
  notes?: string;
  [customMethod: string]: any;
}

const twoFAService = new TwoFAServiceImpl(new IndexedDbCacheService<TwoFAInfo>(
  '2fa-checker-cache',
  'twofa-data',
  1
));

const Popup = () => {
  const [currentURL, setCurrentURL] = useState<string>();
  const [currentDomain, setCurrentDomain] = useState<string>();
  const [twoFAInfo, setTwoFAInfo] = useState<TwoFAInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    chrome.tabs.query({ active: true, currentWindow: true }, async function (tabs) {
      const url = tabs[0].url;
      setCurrentURL(url);
      if (url) {
        const domain = getDomain(url);
        setCurrentDomain(domain || undefined);
        if (domain) {
          try {
            const data = await twoFAService.fetch2FAData();
            const matchedKey = find2faDomain(data, domain);
            if (matchedKey && data[matchedKey]) {
              setTwoFAInfo(data[matchedKey]);
            } else {
              setTwoFAInfo(null);
            }
          } catch (error) {
            setTwoFAInfo(null);
          }
        }
      }
      setLoading(false);
    });
  }, []);

  const renderTwoFAMethods = () => {
    return <TwoFAMethods twoFAInfo={twoFAInfo} domain={currentDomain} />;
  };

  return (
    <div className="p-4 min-w-80 max-w-96">
      <h2 className="text-lg font-bold mb-3">🔐 2FA Checker</h2>
      {currentURL && (
        <div className="mb-4">
          <p className="text-sm text-gray-600 mb-1">Current site:</p>
          <p className="text-sm font-mono bg-gray-100 p-2 rounded break-all">
            {getDomain(currentURL) || currentURL}
          </p>
        </div>
      )}
      {loading ? (
        <div className="text-center py-4">
          <p>Loading...</p>
        </div>
      ) : (
        <div className="space-y-3">
          {renderTwoFAMethods()}
        </div>
      )}
      <div className="mt-6 text-xs text-gray-400 text-center">
        Credits: <a href="https://2fa.directory" target="_blank" rel="noopener noreferrer" className="underline">2FA Directory</a>
      </div>
    </div>
  );
};

const root = createRoot(document.getElementById("root")!);

root.render(
  <React.StrictMode>
    <Popup />
  </React.StrictMode>
);
