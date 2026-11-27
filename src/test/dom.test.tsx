// ============================================================
// src/test/dom.test.tsx
// User Event & Interaction Tests for Taaji Hawa
// ============================================================

import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from '@/App';
import { AppContextProvider } from '@/context/AppContext';
import { TodayView } from '@/components/Today/TodayView';
import { IndoorView } from '@/components/Indoor/IndoorView';
import { ImpactView } from '@/components/Impact/ImpactView';
import { CommunityView } from '@/components/Community/CommunityView';

describe('Tab Navigation Workflow', () => {
  it('switches between Today, Indoor, Impact, and Community views', async () => {
    render(<App />);

    // Click Home & Indoor tab
    const indoorTab = screen.getByRole('tab', { name: /Home & Indoor/i });
    fireEvent.click(indoorTab);
    expect(await screen.findByText(/Indoor Clean-Air Advisor/i)).toBeInTheDocument();

    // Click Impact & Routine tab
    const impactTab = screen.getByRole('tab', { name: /Impact & Routine/i });
    fireEvent.click(impactTab);
    expect(await screen.findByText(/Impact & Low-Emission Routine/i)).toBeInTheDocument();

    // Click Neighborhood tab
    const communityTab = screen.getByRole('tab', { name: /Neighborhood/i });
    fireEvent.click(communityTab);
    expect(await screen.findByText(/Neighborhood Clean-Air Intelligence/i)).toBeInTheDocument();

    // Click Today tab
    const todayTab = screen.getByRole('tab', { name: /Today/i });
    fireEvent.click(todayTab);
    expect(await screen.findByText(/Today’s Household Action Plan/i)).toBeInTheDocument();
  });
});

describe('Household Profile Dialog', () => {
  it('opens dialog when clicking location pill and allows skipping or saving', async () => {
    render(<App />);

    const locationBtn = screen.getByLabelText(/Edit household profile/i);
    fireEvent.click(locationBtn);

    const dialog = screen.getByRole('dialog', { name: /Personalize Your Household Profile/i });
    expect(dialog).toBeInTheDocument();

    const skipBtn = screen.getByRole('button', { name: /Skip \/ Close/i });
    fireEvent.click(skipBtn);

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });
});

describe('Today View Interactions', () => {
  it('toggles daily action task completion state', () => {
    render(
      <AppContextProvider>
        <TodayView />
      </AppContextProvider>
    );

    const checkbox = screen.getAllByRole('checkbox')[0];
    const initialChecked = (checkbox as HTMLInputElement).checked;
    fireEvent.click(checkbox);
    expect((checkbox as HTMLInputElement).checked).toBe(!initialChecked);
  });

  it('populates recommendation when clicking a quick-select question', async () => {
    render(
      <AppContextProvider>
        <TodayView />
      </AppContextProvider>
    );

    const quickBtn = screen.getByRole('button', { name: /When should I ventilate my room\?/i });
    fireEvent.click(quickBtn);

    expect(await screen.findByText(/“When should I ventilate my room\?”/i)).toBeInTheDocument();
    expect(screen.getByText(/Why this was recommended/i)).toBeInTheDocument();
  });
});

describe('Indoor View Interactions', () => {
  it('updates required CADR and room volume when floor area changes', () => {
    render(
      <AppContextProvider>
        <IndoorView />
      </AppContextProvider>
    );

    const areaInput = screen.getByLabelText(/Floor Area \(m²\)/i);
    fireEvent.change(areaInput, { target: { value: '30' } });

    // With area 30 and height 2.8: V = 84 m³, CADR = 84 * 4 = 336 m³/h
    expect(screen.getByText('336 m³/h')).toBeInTheDocument();
  });
});

describe('Impact View Interactions', () => {
  it('updates commute swap counter via range input', () => {
    render(
      <AppContextProvider>
        <ImpactView />
      </AppContextProvider>
    );

    const rangeInput = screen.getByLabelText(/Solo car trips swapped to transit\/carpool/i);
    fireEvent.change(rangeInput, { target: { value: '5' } });

    expect(screen.getByText(/From .* completed tasks & 5 trip swaps/i)).toBeInTheDocument();
  });
});

describe('Community View Interactions', () => {
  it('toggles joining a neighborhood challenge', () => {
    render(
      <AppContextProvider>
        <CommunityView />
      </AppContextProvider>
    );

    const joinBtn = screen.getAllByRole('button', { name: /Join Challenge/i })[0];
    fireEvent.click(joinBtn);
    expect(screen.getByRole('button', { name: /Joined Challenge/i })).toBeInTheDocument();
  });
});
