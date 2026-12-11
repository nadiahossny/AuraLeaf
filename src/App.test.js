import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import App from './App';
import { getDeviceState } from './hooks/useAdaptiveDevice';

// Mock HTMLMediaElement methods in JSDOM
beforeAll(() => {
  window.HTMLMediaElement.prototype.play = jest.fn(() => Promise.resolve());
  window.HTMLMediaElement.prototype.pause = jest.fn();
});

const setViewport = (width, height, isCoarse = false) => {
  Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: width });
  Object.defineProperty(window, 'innerHeight', { writable: true, configurable: true, value: height });
  window.matchMedia = jest.fn().mockImplementation((query) => ({
    matches: query === '(pointer: coarse)' ? isCoarse : false,
    media: query,
    onchange: null,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  }));
  act(() => {
    window.dispatchEvent(new Event('resize'));
  });
};

describe('AuraLeaf Mobile-Adaptive Architecture', () => {
  test('getDeviceState classifies mobile, tablet, desktop, and landscape mobile viewports', () => {
    setViewport(375, 812, true);
    const mobileState = getDeviceState();
    expect(mobileState.deviceType).toBe('mobile');
    expect(mobileState.isMobile).toBe(true);
    expect(mobileState.isTouchDevice).toBe(true);

    setViewport(820, 1180, true);
    const tabletState = getDeviceState();
    expect(tabletState.deviceType).toBe('tablet');
    expect(tabletState.isTablet).toBe(true);
    expect(tabletState.isMobile).toBe(false);

    setViewport(1440, 900, false);
    const desktopState = getDeviceState();
    expect(desktopState.deviceType).toBe('desktop');
    expect(desktopState.isDesktop).toBe(true);
    expect(desktopState.isMobile).toBe(false);

    setViewport(812, 375, true);
    const landscapeMobileState = getDeviceState();
    expect(landscapeMobileState.isLandscapeMobile).toBe(true);
    expect(landscapeMobileState.isMobile).toBe(true);
  });

  test('adapts workspace to Mobile Bottom Sheets and anchored Timer on mobile viewports', () => {
    setViewport(375, 812, true);
    const { container } = render(<App />);

    // Start session from Landing Page
    const startBtn = screen.getByRole('button', { name: /start studying/i });
    fireEvent.click(startBtn);

    // Verify timer is anchored (non-draggable mode) and the ripple effect is disabled
    const focusCard = container.querySelector('.focus-card');
    expect(focusCard).toHaveAttribute('data-adaptive-mode', 'mobile-anchored');

    const rippleBg = container.querySelector('.water-ripple-bg');
    expect(rippleBg).toHaveAttribute('data-ripple-resolution', '0');
    expect(rippleBg).toHaveAttribute('data-ripple-enabled', 'false');

    // Verify mobile thumb-dock quick-access "Tasks" button opens a Mobile Bottom Sheet dialog
    const tasksBtn = screen.getByRole('button', { name: /tasks/i });
    fireEvent.click(tasksBtn);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(container.querySelector('.mobile-bottom-sheet')).toBeInTheDocument();
    expect(tasksBtn).toHaveClass('active');
    expect(tasksBtn.querySelector('.dock-active-indicator')).toBeInTheDocument();
    expect(screen.getByText('Ambience')).toBeInTheDocument();
    expect(screen.getByText('Mixer')).toBeInTheDocument();
    expect(screen.getByText('More')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /close panel/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Mixer' }));
    expect(screen.getByRole('dialog', { name: 'Mixer Menu' })).toBeInTheDocument();
    expect(screen.getByLabelText('Master Volume')).toBeInTheDocument();
    const muteButton = screen.getByRole('button', { name: 'Mute audio' });
    fireEvent.click(muteButton);
    expect(muteButton).toHaveAttribute('aria-pressed', 'true');
  });

  test('renders draggable Timer and right-hand slide-in Sidebar on desktop viewports', () => {
    setViewport(1440, 900, false);
    const { container } = render(<App />);

    const startBtn = screen.getByRole('button', { name: /start studying/i });
    fireEvent.click(startBtn);

    const focusCard = container.querySelector('.focus-card');
    expect(focusCard).toHaveAttribute('data-adaptive-mode', 'desktop-draggable');

    const rippleBg = container.querySelector('.water-ripple-bg');
    expect(rippleBg).toHaveAttribute('data-ripple-resolution', '384');

    fireEvent.click(screen.getByRole('button', { name: 'More' }));
    expect(screen.queryByRole('button', { name: /to do/i })).not.toBeInTheDocument();
    const notesOverflowBtn = screen.getByRole('button', { name: 'Notes' });
    expect(notesOverflowBtn).toHaveClass('overflow-menu-item');
    expect(notesOverflowBtn).not.toHaveClass('dock-btn');
    fireEvent.click(screen.getByRole('button', { name: 'More' }));

    // Open Tasks directly from the main dock
    const tasksBtn = screen.getByRole('button', { name: 'Tasks' });
    expect(tasksBtn.querySelector('.dock-icon-pill')).toBeInTheDocument();
    fireEvent.click(tasksBtn);
    expect(tasksBtn).toHaveClass('active');
    expect(tasksBtn.querySelector('.dock-active-indicator')).toBeInTheDocument();

    const sidebar = container.querySelector('.tools-sidebar');
    expect(sidebar).toHaveAttribute('data-adaptive-mode', 'desktop-sidebar');
  });
});
