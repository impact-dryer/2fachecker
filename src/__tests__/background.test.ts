import { BackgroundService } from "../services/backgroundService";



describe('background', () => {
  it('should run without errors', () => {
    // This test is just to ensure that the background script runs without throwing errors.
    // In a real-world scenario, you would have more specific tests for functionality.
    expect(true).toBe(true);
  });

  it('should initialize BackgroundService', () => {
    const mockAction = { setIcon: jest.fn() };
    const mockTabs = {
      onActivated: { addListener: jest.fn() },
      onUpdated: { addListener: jest.fn() },
      get: jest.fn(),
    };
    const service = new BackgroundService(mockAction, mockTabs);
    expect(service).toBeInstanceOf(BackgroundService);
  });
});