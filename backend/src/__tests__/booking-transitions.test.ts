import { describe, it, expect } from 'vitest';
import { isValidTransition, getTransitionError } from '../modules/bookings/booking.types';

describe('Booking Status Transitions', () => {
  describe('Valid forward transitions', () => {
    it('requested → assigned succeeds', () => {
      expect(isValidTransition('requested', 'assigned')).toBe(true);
    });

    it('assigned → en_route succeeds', () => {
      expect(isValidTransition('assigned', 'en_route')).toBe(true);
    });

    it('en_route → at_pickup succeeds', () => {
      expect(isValidTransition('en_route', 'at_pickup')).toBe(true);
    });

    it('at_pickup → to_hospital succeeds', () => {
      expect(isValidTransition('at_pickup', 'to_hospital')).toBe(true);
    });

    it('to_hospital → completed succeeds', () => {
      expect(isValidTransition('to_hospital', 'completed')).toBe(true);
    });
  });

  describe('Invalid transitions', () => {
    it('requested → completed fails', () => {
      expect(isValidTransition('requested', 'completed')).toBe(false);
    });

    it('assigned → at_pickup fails', () => {
      expect(isValidTransition('assigned', 'at_pickup')).toBe(false);
    });

    it('completed → anything fails', () => {
      expect(isValidTransition('completed', 'cancelled')).toBe(false);
      expect(isValidTransition('completed', 'requested')).toBe(false);
    });

    it('cancelled → anything fails', () => {
      expect(isValidTransition('cancelled', 'requested')).toBe(false);
      expect(isValidTransition('cancelled', 'assigned')).toBe(false);
    });
  });

  describe('Cancellations', () => {
    it('cancellation from requested succeeds', () => {
      expect(isValidTransition('requested', 'cancelled')).toBe(true);
    });

    it('cancellation from assigned succeeds', () => {
      expect(isValidTransition('assigned', 'cancelled')).toBe(true);
    });

    it('cancellation from en_route succeeds', () => {
      expect(isValidTransition('en_route', 'cancelled')).toBe(true);
    });

    it('cancellation from at_pickup succeeds', () => {
      expect(isValidTransition('at_pickup', 'cancelled')).toBe(true);
    });

    it('cancellation from to_hospital fails', () => {
      expect(isValidTransition('to_hospital', 'cancelled')).toBe(false);
    });
  });

  describe('Error messages', () => {
    it('provides meaningful error for completed booking', () => {
      const error = getTransitionError('completed', 'assigned');
      expect(error).toContain('completed');
    });

    it('provides meaningful error for cancelled booking', () => {
      const error = getTransitionError('cancelled', 'assigned');
      expect(error).toContain('cancelled');
    });

    it('provides meaningful error for to_hospital cancellation', () => {
      const error = getTransitionError('to_hospital', 'cancelled');
      expect(error).toContain('hospital');
    });
  });
});
