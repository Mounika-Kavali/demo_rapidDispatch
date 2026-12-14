import { BookingStatus, BookingPriority, AmbulanceStatus } from '../types';

export function formatDate(date: string): string {
  return new Date(date).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatTime(date: string): string {
  return new Date(date).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getStatusColor(status: BookingStatus | AmbulanceStatus): string {
  const statusColors: Record<string, string> = {
    requested: 'text-blue-700 bg-blue-100',
    assigned: 'text-purple-700 bg-purple-100',
    en_route: 'text-indigo-700 bg-indigo-100',
    at_pickup: 'text-cyan-700 bg-cyan-100',
    to_hospital: 'text-orange-700 bg-orange-100',
    completed: 'text-green-700 bg-green-100',
    cancelled: 'text-gray-700 bg-gray-100',
    available: 'text-green-700 bg-green-100',
    busy: 'text-red-700 bg-red-100',
  };
  return statusColors[status] || 'text-gray-700 bg-gray-100';
}

export function getPriorityColor(priority: BookingPriority): string {
  const priorityColors: Record<BookingPriority, string> = {
    critical: 'text-red-700 bg-red-100',
    urgent: 'text-orange-700 bg-orange-100',
    normal: 'text-blue-700 bg-blue-100',
  };
  return priorityColors[priority];
}

export function formatStatusLabel(status: BookingStatus): string {
  const labels: Record<BookingStatus, string> = {
    requested: 'Requested',
    assigned: 'Assigned',
    en_route: 'En Route',
    at_pickup: 'At Pickup',
    to_hospital: 'To Hospital',
    completed: 'Completed',
    cancelled: 'Cancelled',
  };
  return labels[status];
}
