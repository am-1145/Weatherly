// ============================================================
// src/test/rendering.test.tsx
// Accessibility & Component Rendering Tests for Taaji Hawa
// ============================================================

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '@/App';
import { AppContextProvider } from '@/context/AppContext';
import { TodayView } from '@/components/Today/TodayView';
import { IndoorView } from '@/components/Indoor/IndoorView';
import { ImpactView } from '@/components/Impact/ImpactView';
import { CommunityView } from '@/components/Community/CommunityView';

describe('Taaji Hawa App Layout Rendering', () => {
  it('renders App shell with header landmark, primary tablist, and footer', () => {
    render(<App />);

    expect(screen.getByRole('banner', { name: /Taaji Hawa navigation header/i })).toBeInTheDocument();
    expect(screen.getByRole('tablist', { name: /Taaji Hawa views/i })).toBeInTheDocument();
    expect(screen.getByRole('contentinfo', { name: /application footer/i })).toBeInTheDocument();
    expect(screen.getAllByText('Taaji Hawa').length).toBeGreaterThan(0);
  });
});

describe('TodayView Rendering', () => {
  it('renders air quality briefing, AI decision assistant, and daily action planner', () => {
    render(
      <AppContextProvider>
        <TodayView />
      </AppContextProvider>
    );

    expect(screen.getByLabelText(/Local air-quality briefing/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/AI daily decision assistant/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Smart household action planner/i)).toBeInTheDocument();
    expect(screen.getByText(/Today’s Household Action Plan/i)).toBeInTheDocument();
  });

  it('renders screen reader twin (.sr-only) for hourly trend sparkline', () => {
    render(
      <AppContextProvider>
        <TodayView />
      </AppContextProvider>
    );

    const srTwin = screen.getByText(/Hourly AQI trend values:/i);
    expect(srTwin).toBeInTheDocument();
    expect(srTwin).toHaveClass('sr-only');
  });
});

describe('IndoorView Rendering', () => {
  it('renders CADR calculator, room selector, and budget tiers', () => {
    render(
      <AppContextProvider>
        <IndoorView />
      </AppContextProvider>
    );

    expect(screen.getByLabelText(/Room clean-air calculator/i)).toBeInTheDocument();
    expect(screen.getByText(/Indoor Clean-Air Advisor/i)).toBeInTheDocument();
    expect(screen.getByText(/Practical Options by Budget/i)).toBeInTheDocument();
    expect(screen.getByText(/Zero-Cost Habits/i)).toBeInTheDocument();
    expect(screen.getByText(/DIY Box-Fan MERV-13 Filter/i)).toBeInTheDocument();
  });
});

describe('ImpactView Rendering', () => {
  it('renders impact progress counters, what-if simulator, and commute comparison', () => {
    render(
      <AppContextProvider>
        <ImpactView />
      </AppContextProvider>
    );

    expect(screen.getByLabelText(/Household environmental impact summary/i)).toBeInTheDocument();
    expect(screen.getByText(/Impact & Low-Emission Routine/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Commute swap simulator/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Commute mode comparison/i)).toBeInTheDocument();
    expect(screen.getByRole('table')).toBeInTheDocument();
  });
});

describe('CommunityView Rendering', () => {
  it('renders neighborhood challenges, carpool concepts, and advisory button', () => {
    render(
      <AppContextProvider>
        <CommunityView />
      </AppContextProvider>
    );

    expect(screen.getByLabelText(/Neighborhood collective action/i)).toBeInTheDocument();
    expect(screen.getByText(/Neighborhood Clean-Air Intelligence/i)).toBeInTheDocument();
    expect(screen.getByText(/School-Run Carpool & No-Idling/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Draft Advisory/i })).toBeInTheDocument();
  });
});
