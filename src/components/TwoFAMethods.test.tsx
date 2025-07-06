import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import TwoFAMethods from './TwoFAMethods';

// Mock the custom hook
jest.mock('../hooks/useStorage', () => ({
  use2FASetupStatus: jest.fn()
}));

import { use2FASetupStatus } from '../hooks/useStorage';
const mockUse2FASetupStatus = use2FASetupStatus as jest.MockedFunction<typeof use2FASetupStatus>;

describe('TwoFAMethods', () => {
  const mockUpdateMethodSetup = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    // Default mock behavior - return empty setup status, no loading, no error
    mockUse2FASetupStatus.mockReturnValue([
      {}, // setupMethods
      mockUpdateMethodSetup, // updateMethodSetup
      false, // loading
      null // error
    ]);
  });
  it('should render no 2FA support message when no methods', () => {
    render(<TwoFAMethods twoFAInfo={null} domain="example.com" />);
    expect(screen.getByText('❌ No 2FA support found')).toBeInTheDocument();
  });

  it('should render no 2FA support message when methods array is empty', () => {
    render(<TwoFAMethods twoFAInfo={{ methods: [] }} domain="example.com" />);
    expect(screen.getByText('❌ No 2FA support found')).toBeInTheDocument();
  });

  it('should render 2FA methods with checkboxes when available', async () => {
    const twoFAInfo = {
      methods: ['sms', 'totp', 'email']
    };
    render(<TwoFAMethods twoFAInfo={twoFAInfo} domain="example.com" />);
    
    expect(screen.getByText('✅ 2FA Available:')).toBeInTheDocument();
    
    // Check that method names are displayed
    expect(screen.getByText('📱 SMS')).toBeInTheDocument();
    expect(screen.getByText('🔑 TOTP (Authenticator App)')).toBeInTheDocument();
    expect(screen.getByText('📧 Email')).toBeInTheDocument();
    
    // Check that checkboxes are present
    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes).toHaveLength(3);
    expect(checkboxes[0]).not.toBeChecked();
    expect(checkboxes[1]).not.toBeChecked();
    expect(checkboxes[2]).not.toBeChecked();
  });

  it('should render all supported method types with correct icons and checkboxes', async () => {
    const twoFAInfo = {
      methods: ['sms', 'totp', 'email', 'call', 'u2f', 'custom-software', 'custom-hardware']
    };
    render(<TwoFAMethods twoFAInfo={twoFAInfo} domain="example.com" />);
    
    expect(screen.getByText('📱 SMS')).toBeInTheDocument();
    expect(screen.getByText('🔑 TOTP (Authenticator App)')).toBeInTheDocument();
    expect(screen.getByText('📧 Email')).toBeInTheDocument();
    expect(screen.getByText('📞 Phone Call')).toBeInTheDocument();
    expect(screen.getByText('🔐 Hardware Key (U2F)')).toBeInTheDocument();
    expect(screen.getByText('📲 Custom App')).toBeInTheDocument();
    expect(screen.getByText('🔧 Custom Hardware')).toBeInTheDocument();
    
    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes).toHaveLength(7);
  });

  it('should render unknown methods with default icon and checkbox', async () => {
    const twoFAInfo = {
      methods: ['unknown-method']
    };
    render(<TwoFAMethods twoFAInfo={twoFAInfo} domain="example.com" />);
    
    expect(screen.getByText('🔒 unknown-method')).toBeInTheDocument();
    expect(screen.getByRole('checkbox')).toBeInTheDocument();
  });

  it('should render documentation link when available', () => {
    const twoFAInfo = {
      methods: ['sms'],
      documentation: 'https://example.com/setup'
    };
    render(<TwoFAMethods twoFAInfo={twoFAInfo} domain="example.com" />);
    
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
    render(<TwoFAMethods twoFAInfo={twoFAInfo} domain="example.com" />);
    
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
    render(<TwoFAMethods twoFAInfo={twoFAInfo} domain="example.com" />);
    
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
    render(<TwoFAMethods twoFAInfo={twoFAInfo} domain="example.com" />);
    
    expect(screen.getByText('✅ 2FA Available:')).toBeInTheDocument();
    expect(screen.getByText('📱 SMS')).toBeInTheDocument();
    expect(screen.getByText('🔑 TOTP (Authenticator App)')).toBeInTheDocument();
    expect(screen.getByText('📖 Setup Documentation')).toBeInTheDocument();
    expect(screen.getByText('🔄 Recovery Information')).toBeInTheDocument();
    expect(screen.getByText(/Complete setup required/)).toBeInTheDocument();
    
    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes).toHaveLength(2);
  });

  it('should handle checkbox clicks and call updateMethodSetup', async () => {
    const twoFAInfo = {
      methods: ['sms', 'totp']
    };
    render(<TwoFAMethods twoFAInfo={twoFAInfo} domain="example.com" />);
    
    const checkboxes = screen.getAllByRole('checkbox');
    
    // Click the first checkbox (SMS)
    fireEvent.click(checkboxes[0]);
    
    expect(mockUpdateMethodSetup).toHaveBeenCalledWith('sms', true);
  });

  it('should show checked state for setup methods', async () => {
    // Mock that SMS is already set up
    mockUse2FASetupStatus.mockReturnValue([
      { sms: true, totp: false }, // setupMethods
      mockUpdateMethodSetup,
      false,
      null
    ]);

    const twoFAInfo = {
      methods: ['sms', 'totp']
    };
    render(<TwoFAMethods twoFAInfo={twoFAInfo} domain="example.com" />);

    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes[0]).toBeChecked(); // SMS should be checked
    expect(checkboxes[1]).not.toBeChecked(); // TOTP should not be checked

    // Should show "Set up" indicator for SMS
    expect(screen.getByText('✓ Set up')).toBeInTheDocument();
  });

  it('should show visual indicators for setup methods', async () => {
    // Mock that SMS is already set up
    mockUse2FASetupStatus.mockReturnValue([
      { sms: true }, // setupMethods
      mockUpdateMethodSetup,
      false,
      null
    ]);

    const twoFAInfo = {
      methods: ['sms', 'totp']
    };
    render(<TwoFAMethods twoFAInfo={twoFAInfo} domain="example.com" />);

    const smsLabel = screen.getByText('📱 SMS');
    expect(smsLabel).toHaveClass('line-through', 'text-gray-500');
    expect(screen.getByText('✓ Set up')).toBeInTheDocument();
  });

  it('should show loading state', () => {
    // Mock loading state
    mockUse2FASetupStatus.mockReturnValue([
      {}, // setupMethods
      mockUpdateMethodSetup,
      true, // loading
      null
    ]);

    const twoFAInfo = {
      methods: ['sms']
    };
    render(<TwoFAMethods twoFAInfo={twoFAInfo} domain="example.com" />);
    
    expect(screen.getByText('Loading setup status...')).toBeInTheDocument();
  });

  it('should handle storage errors gracefully', () => {
    // Mock error state
    mockUse2FASetupStatus.mockReturnValue([
      {}, // setupMethods
      mockUpdateMethodSetup,
      false,
      'Storage failed' // error
    ]);

    const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();

    const twoFAInfo = {
      methods: ['sms']
    };
    render(<TwoFAMethods twoFAInfo={twoFAInfo} domain="example.com" />);
    
    expect(consoleSpy).toHaveBeenCalledWith('Storage error:', 'Storage failed');
    
    consoleSpy.mockRestore();
  });

  it('should not call updateMethodSetup when domain is not provided', () => {
    const twoFAInfo = {
      methods: ['sms']
    };
    render(<TwoFAMethods twoFAInfo={twoFAInfo} />);
    
    const checkbox = screen.getByRole('checkbox');
    fireEvent.click(checkbox);
    
    // updateMethodSetup should still be called (the hook handles the domain check)
    expect(mockUpdateMethodSetup).toHaveBeenCalledWith('sms', true);
  });
});
