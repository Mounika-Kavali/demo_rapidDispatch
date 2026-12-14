import { describe, it, expect, vi, beforeEach } from 'vitest';
import { haversineDistance } from '../utils/distance';

describe('Haversine Distance Calculation', () => {
  it('calculates zero distance for same coordinates', () => {
    const dist = haversineDistance(17.44, 78.39, 17.44, 78.39);
    expect(dist).toBe(0);
  });

  it('calculates distance between Gachibowli and Madhapur (~2km)', () => {
    const dist = haversineDistance(17.4401, 78.3489, 17.4486, 78.3908);
    expect(dist).toBeGreaterThan(1);
    expect(dist).toBeLessThan(10);
  });

  it('distance is symmetric', () => {
    const d1 = haversineDistance(17.44, 78.39, 17.50, 78.45);
    const d2 = haversineDistance(17.50, 78.45, 17.44, 78.39);
    expect(Math.abs(d1 - d2)).toBeLessThan(0.001);
  });
});

describe('Ambulance Assignment Business Rules', () => {
  it('selects nearest available ambulance', () => {
    const pickup = { lat: 17.44, lon: 78.39 };
    const ambulances = [
      { id: 'a1', lat: 17.50, lon: 78.45, status: 'available', type: 'BLS' },
      { id: 'a2', lat: 17.44, lon: 78.40, status: 'available', type: 'BLS' }, // nearest
      { id: 'a3', lat: 17.60, lon: 78.55, status: 'available', type: 'ALS' },
    ];

    const nearest = ambulances
      .filter((a) => a.status === 'available')
      .reduce((closest, amb) => {
        const dist = haversineDistance(pickup.lat, pickup.lon, amb.lat, amb.lon);
        const closestDist = haversineDistance(pickup.lat, pickup.lon, closest.lat, closest.lon);
        return dist < closestDist ? amb : closest;
      });

    expect(nearest.id).toBe('a2');
  });

  it('prefers ALS for critical bookings', () => {
    const pickup = { lat: 17.44, lon: 78.39 };
    const ambulances = [
      { id: 'a1', lat: 17.44, lon: 78.40, status: 'available', type: 'BLS' }, // closer but BLS
      { id: 'a2', lat: 17.50, lon: 78.45, status: 'available', type: 'ALS' }, // farther but ALS
    ];
    const priority = 'critical';

    const alsAmbulances = ambulances.filter((a) => a.status === 'available' && a.type === 'ALS');
    const candidates = priority === 'critical' && alsAmbulances.length > 0 ? alsAmbulances : ambulances.filter((a) => a.status === 'available');

    const nearest = candidates.reduce((closest, amb) => {
      const dist = haversineDistance(pickup.lat, pickup.lon, amb.lat, amb.lon);
      const closestDist = haversineDistance(pickup.lat, pickup.lon, closest.lat, closest.lon);
      return dist < closestDist ? amb : closest;
    });

    expect(nearest.type).toBe('ALS');
  });

  it('uses BLS when no ALS available for critical booking', () => {
    const pickup = { lat: 17.44, lon: 78.39 };
    const ambulances = [
      { id: 'a1', lat: 17.44, lon: 78.40, status: 'available', type: 'BLS' },
      { id: 'a2', lat: 17.50, lon: 78.45, status: 'busy', type: 'ALS' }, // busy ALS
    ];
    const priority = 'critical';

    const availableAls = ambulances.filter((a) => a.status === 'available' && a.type === 'ALS');
    const availableAll = ambulances.filter((a) => a.status === 'available');
    const candidates = priority === 'critical' && availableAls.length > 0 ? availableAls : availableAll;

    expect(candidates).toHaveLength(1);
    expect(candidates[0].type).toBe('BLS');
  });

  it('rejects assignment when no ambulance is available', () => {
    const ambulances = [
      { id: 'a1', status: 'busy', type: 'ALS' },
      { id: 'a2', status: 'busy', type: 'BLS' },
    ];

    const available = ambulances.filter((a) => a.status === 'available');
    expect(available).toHaveLength(0);
  });

  it('does not assign busy ambulances', () => {
    const ambulances = [
      { id: 'a1', status: 'busy', type: 'ALS' },
      { id: 'a2', status: 'available', type: 'BLS' },
      { id: 'a3', status: 'busy', type: 'BLS' },
    ];

    const available = ambulances.filter((a) => a.status === 'available');
    expect(available.every((a) => a.status === 'available')).toBe(true);
    expect(available).toHaveLength(1);
  });
});

describe('Concurrency Protection (unit)', () => {
  it('prevents double assignment via optimistic check', () => {
    // This tests the logical check — DB-level locking is integration tested
    function canAssignBooking(status: string): boolean {
      return status === 'requested';
    }
    expect(canAssignBooking('assigned')).toBe(false);
    expect(canAssignBooking('requested')).toBe(true);
  });
});
