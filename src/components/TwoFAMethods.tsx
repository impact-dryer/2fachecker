import React from 'react';

interface TwoFAInfo {
  methods?: string[];
  documentation?: string;
  recovery?: string;
  notes?: string;
  [customMethod: string]: any;
}

interface TwoFAMethodsProps {
  twoFAInfo: TwoFAInfo | null;
}

const TwoFAMethods: React.FC<TwoFAMethodsProps> = ({ twoFAInfo }) => {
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

export default TwoFAMethods;
