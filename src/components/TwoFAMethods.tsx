import React from 'react';
import { use2FASetupStatus } from '../hooks/useStorage';

interface TwoFAInfo {
  methods?: string[];
  documentation?: string;
  recovery?: string;
  notes?: string;
  [customMethod: string]: any;
}

interface TwoFAMethodsProps {
  twoFAInfo: TwoFAInfo | null;
  domain?: string;
}

const TwoFAMethods: React.FC<TwoFAMethodsProps> = ({ twoFAInfo, domain }) => {
  const [setupMethods, updateMethodSetup, loading, error] = use2FASetupStatus(domain);

  const getMethodDisplayName = (method: string): string => {
    switch (method) {
      case 'sms': return '📱 SMS';
      case 'totp': return '🔑 TOTP (Authenticator App)';
      case 'email': return '📧 Email';
      case 'call': return '📞 Phone Call';
      case 'u2f': return '🔐 Hardware Key (U2F)';
      case 'custom-software': return '📲 Custom App';
      case 'custom-hardware': return '🔧 Custom Hardware';
      default: return `🔒 ${method}`;
    }
  };

  if (!twoFAInfo || !twoFAInfo.methods || twoFAInfo.methods.length === 0) {
    return <p className="text-red-600">❌ No 2FA support found</p>;
  }

  // Show error if storage operations failed
  if (error) {
    console.warn('Storage error:', error);
  }

  return (
    <div className="space-y-2">
      <p className="text-green-600 font-semibold">✅ 2FA Available:</p>
      {loading && (
        <div className="text-xs text-gray-500 mb-2">Loading setup status...</div>
      )}
      <div className="space-y-2">
        {twoFAInfo.methods.map((method, index) => (
          <div key={index} className="flex items-center space-x-2 p-2 bg-gray-50 rounded">
            <input
              type="checkbox"
              id={`method-${index}`}
              checked={setupMethods[method] || false}
              onChange={(e) => updateMethodSetup(method, e.target.checked)}
              className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
            />
            <label 
              htmlFor={`method-${index}`} 
              className={`text-sm cursor-pointer flex-1 ${
                setupMethods[method] ? 'line-through text-gray-500' : ''
              }`}
            >
              {getMethodDisplayName(method)}
            </label>
            {setupMethods[method] && (
              <span className="text-green-600 text-sm">✓ Set up</span>
            )}
          </div>
        ))}
      </div>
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

export default TwoFAMethods;
