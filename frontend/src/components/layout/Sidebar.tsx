import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ClipboardList, Truck, CheckCircle } from 'lucide-react';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Overview' },
  { to: '/bookings', icon: ClipboardList, label: 'Active Bookings' },
  { to: '/ambulances', icon: Truck, label: 'Ambulances' },
  { to: '/completed', icon: CheckCircle, label: 'Completed' },
];

export function Sidebar() {
  return (
    <aside className="w-56 bg-slate-800 text-white flex flex-col min-h-0">
      <nav className="flex-1 py-4">
        <ul className="space-y-1 px-3">
          {navItems.map(({ to, icon: Icon, label }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white font-medium'
                      : 'text-slate-300 hover:bg-slate-700 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-4 border-t border-slate-700">
        <p className="text-xs text-slate-500 text-center">RapidDispatch v1.0</p>
      </div>
    </aside>
  );
}
