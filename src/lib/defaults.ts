// ============================================================
// src/lib/defaults.ts
// Default household, room, and neighborhood challenge seeds
// ============================================================

import type { CommunityPledge, HouseholdProfile, IAQRoomConfig } from '@/types';

export const DEFAULT_HOUSEHOLD: HouseholdProfile = {
  locationName: 'New Delhi',
  neighborhood: 'Central District',
  latitude: 28.6139,
  longitude: 77.209,
  householdSize: 3,
  hasChildren: true,
  hasElderly: false,
  hasRespiratorySensitivity: true,
  homeType: 'apartment',
  approxRoomSqM: 22,
  outdoorPreference: 'midday',
  budgetTier: 'low',
  transportOptions: ['metro', 'walking', 'bus'],
  onboardingCompleted: false,
};

export const DEFAULT_ROOMS: IAQRoomConfig[] = [
  {
    roomId: 'R-1',
    roomName: 'Primary Bedroom / Nursery',
    areaSqMeters: 18,
    ceilingHeightMeters: 2.8,
    hasAirPurifier: true,
    purifierCadrM3H: 260,
  },
  {
    roomId: 'R-2',
    roomName: 'Living Room',
    areaSqMeters: 28,
    ceilingHeightMeters: 2.9,
    hasAirPurifier: false,
    purifierCadrM3H: 0,
  },
  {
    roomId: 'R-3',
    roomName: 'Kitchen & Dining',
    areaSqMeters: 14,
    ceilingHeightMeters: 2.8,
    hasAirPurifier: false,
    purifierCadrM3H: 120,
  },
];

export const DEFAULT_PLEDGES: CommunityPledge[] = [
  {
    id: 'C-1',
    title: 'School-Run Carpool & No-Idling',
    description: 'Coordinate shared school drop-offs and turn off engines while waiting near school gates.',
    category: 'carpool',
    impactPerPersonKg: 2.4,
    currentParticipants: 38,
    targetParticipants: 100,
    userPledged: false,
  },
  {
    id: 'C-2',
    title: 'Zero Leaf or Waste Burning',
    description: 'Compost or bag dry winter leaves instead of open burning in residential lanes.',
    category: 'clean-heating',
    impactPerPersonKg: 3.1,
    currentParticipants: 52,
    targetParticipants: 100,
    userPledged: false,
  },
  {
    id: 'C-3',
    title: 'Morning Wet-Sweeping',
    description: 'Dampen dusty sidewalks and driveways before sweeping to prevent PM10 resuspension.',
    category: 'dust-control',
    impactPerPersonKg: 0.4,
    currentParticipants: 29,
    targetParticipants: 80,
    userPledged: false,
  },
  {
    id: 'C-4',
    title: 'Vulnerable Neighbor Check-In',
    description: 'Help elderly or asthmatic neighbors with groceries during AQI > 150 smog episodes.',
    category: 'vulnerable-check',
    impactPerPersonKg: 0.2,
    currentParticipants: 21,
    targetParticipants: 60,
    userPledged: false,
  },
];
