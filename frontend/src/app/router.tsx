import { createBrowserRouter } from 'react-router-dom';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { DispatchDashboard } from '../features/bookings/pages/DispatchDashboard';
import { ActiveBookingsPage } from '../features/bookings/pages/ActiveBookingsPage';
import { CompletedBookingsPage } from '../features/bookings/pages/CompletedBookingsPage';
import { AmbulancesPage } from '../features/ambulances/pages/AmbulancesPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <DashboardLayout />,
    children: [
      { index: true, element: <DispatchDashboard /> },
      { path: 'bookings', element: <ActiveBookingsPage /> },
      { path: 'ambulances', element: <AmbulancesPage /> },
      { path: 'completed', element: <CompletedBookingsPage /> },
    ],
  },
]);
