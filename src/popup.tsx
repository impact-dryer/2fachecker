import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { getDomain } from "./services/backgroundService";
import { find2faDomain } from "./find2faDomain";
import './popup.css'

interface TwoFAInfo {
  methods?: string[];
  documentation?: string;
  recovery?: string;
  notes?: string;
  [customMethod: string]: any;
}

const Popup = () => {
  const [currentURL, setCurrentURL] = useState<string>();
  const [twoFAInfo, setTwoFAInfo] = useState<TwoFAInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    chrome.tabs.query({ active: true, currentWindow: true }, async function (tabs) {
      const url = tabs[0].url;
      setCurrentURL(url);
      
      if (url) {
        const domain = getDomain(url);
        if (domain) {
          try {
            const response = await fetch('https://api.2fa.directory/v4/all.json');
            const data = await response.json();
            const matchedKey = find2faDomain(data, domain);
            
            if (matchedKey && data[matchedKey]) {
              setTwoFAInfo(data[matchedKey]);
            } else {
              setTwoFAInfo(null);
            }
          } catch (error) {
            console.error('Error fetching 2FA data:', error);
            setTwoFAInfo(null);
          }
        }
      }
      setLoading(false);
    });
  }, []);

  const renderTwoFAMethods = () => {
    if (!twoFAInfo || !twoFAInfo.methods || twoFAInfo.methods.length === 0) {
      return <p className="text-red-600">❌ No 2FA support found</p>;
    }

    return (
      <div className="space-y-2">
        <p className="text-green-600 font-semibold">✅ 2FA Available:</p>
        <ul className="list-disc list-inside space-y-1">
          {twoFAInfo.methods.map((method, index) => (
            <li key={index} className="text-sm">
              {method === 'sms' && '📱 SMS'}
              {method === 'totp' && '🔑 TOTP (Authenticator App)'}
              {method === 'email' && '📧 Email'}
              {method === 'call' && '📞 Phone Call'}
              {method === 'u2f' && '🔐 Hardware Key (U2F)'}
              {method === 'custom-software' && '📲 Custom App'}
              {method === 'custom-hardware' && '🔧 Custom Hardware'}
              {!['sms', 'totp', 'email', 'call', 'u2f', 'custom-software', 'custom-hardware'].includes(method) && `🔒 ${method}`}
            </li>
          ))}
        </ul>
        
        {twoFAInfo.documentation && (
          <div className="mt-3">
            <a 
              href={twoFAInfo.documentation} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-blue-600 hover:text-blue-800 text-sm underline"
            >
              📖 Setup Documentation
            </a>
          </div>
        )}
        
        {twoFAInfo.recovery && (
          <div className="mt-2">
            <a 
              href={twoFAInfo.recovery} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-blue-600 hover:text-blue-800 text-sm underline"
            >
              🔄 Recovery Information
            </a>
          </div>
        )}
        
        {twoFAInfo.notes && (
          <div className="mt-3 p-2 bg-yellow-50 border-l-4 border-yellow-400">
            <p className="text-sm text-yellow-800">
              ℹ️ <strong>Note:</strong> {twoFAInfo.notes}
            </p>
          </div>
        )}
      </div>
    );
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
    </div>
  );
};

const root = createRoot(document.getElementById("root")!);

root.render(
  <React.StrictMode>
    <Popup />
  </React.StrictMode>
);
