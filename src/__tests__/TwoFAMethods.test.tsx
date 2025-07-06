import React from 'react';
import { render, screen } from '@testing-library/react';
import TwoFAMethods from '../components/TwoFAMethods';
const { expect, describe, it } = require('@jest/globals');


describe('TwoFAMethods', () => {
  it('should render no 2FA support message when no methods', () => {
    render(<TwoFAMethods twoFAInfo={null} />);
    expect(screen.getByText('❌ No 2FA support found')).toBeInTheDocument();
  });

  it('should render no 2FA support message when methods array is empty', () => {
    render(<TwoFAMethods twoFAInfo={{ methods: [] }} />);
    expect(screen.getByText('❌ No 2FA support found')).toBeInTheDocument();
  });

  it('should render 2FA methods when available', () => {
    const twoFAInfo = {
      methods: ['sms', 'totp', 'email']
    };
    render(<TwoFAMethods twoFAInfo={twoFAInfo} />);
    
    expect(screen.getByText('✅ 2FA Available:')).toBeInTheDocument();
    expect(screen.getByText('📱 SMS')).toBeInTheDocument();
    expect(screen.getByText('🔑 TOTP (Authenticator App)')).toBeInTheDocument();
    expect(screen.getByText('📧 Email')).toBeInTheDocument();
  });

  it('should render all supported method types with correct icons', () => {
    const twoFAInfo = {
      methods: ['sms', 'totp', 'email', 'call', 'u2f', 'custom-software', 'custom-hardware']
    };
    render(<TwoFAMethods twoFAInfo={twoFAInfo} />);
    
    expect(screen.getByText('📱 SMS')).toBeInTheDocument();
    expect(screen.getByText('🔑 TOTP (Authenticator App)')).toBeInTheDocument();
    expect(screen.getByText('📧 Email')).toBeInTheDocument();
    expect(screen.getByText('📞 Phone Call')).toBeInTheDocument();
    expect(screen.getByText('🔐 Hardware Key (U2F)')).toBeInTheDocument();
    expect(screen.getByText('📲 Custom App')).toBeInTheDocument();
    expect(screen.getByText('🔧 Custom Hardware')).toBeInTheDocument();
  });

  it('should render unknown methods with default icon', () => {
    const twoFAInfo = {
      methods: ['unknown-method']
    };
    render(<TwoFAMethods twoFAInfo={twoFAInfo} />);
    
    expect(screen.getByText('🔒 unknown-method')).toBeInTheDocument();
  });

  it('should render documentation link when available', () => {
    const twoFAInfo = {
      methods: ['sms'],
      documentation: 'https://example.com/setup'
    };
    render(<TwoFAMethods twoFAInfo={twoFAInfo} />);
    
    const docLink = screen.getByText('📖 Setup Documentation');
    expect(docLink).toBeInTheDocument();
    expect(docLink.closest('a')).toHaveAttribute('href', 'https://example.com/setup');
    expect(docLink.closest('a')).toHaveAttribute('target', '_blank');
  });

  it('should render recovery link when available', () => {
    const twoFAInfo = {
      methods: ['sms'],
      recovery: 'https://example.com/recovery'
    };
    render(<TwoFAMethods twoFAInfo={twoFAInfo} />);
    
    const recoveryLink = screen.getByText('🔄 Recovery Information');
    expect(recoveryLink).toBeInTheDocument();
    expect(recoveryLink.closest('a')).toHaveAttribute('href', 'https://example.com/recovery');
    expect(recoveryLink.closest('a')).toHaveAttribute('target', '_blank');
  });

  it('should render notes when available', () => {
    const twoFAInfo = {
      methods: ['sms'],
      notes: 'This is a test note about 2FA setup'
    };
    render(<TwoFAMethods twoFAInfo={twoFAInfo} />);
    
    expect(screen.getByText('Note:')).toBeInTheDocument();
    expect(screen.getByText(/This is a test note about 2FA setup/)).toBeInTheDocument();
  });

  it('should render complete 2FA info with all fields', () => {
    const twoFAInfo = {
      methods: ['sms', 'totp'],
      documentation: 'https://example.com/setup',
      recovery: 'https://example.com/recovery',
      notes: 'Complete setup required'
    };
    render(<TwoFAMethods twoFAInfo={twoFAInfo} />);
    
    expect(screen.getByText('✅ 2FA Available:')).toBeInTheDocument();
    expect(screen.getByText('📱 SMS')).toBeInTheDocument();
    expect(screen.getByText('🔑 TOTP (Authenticator App)')).toBeInTheDocument();
    expect(screen.getByText('📖 Setup Documentation')).toBeInTheDocument();
    expect(screen.getByText('🔄 Recovery Information')).toBeInTheDocument();
    expect(screen.getByText(/Complete setup required/)).toBeInTheDocument();
  });
});
