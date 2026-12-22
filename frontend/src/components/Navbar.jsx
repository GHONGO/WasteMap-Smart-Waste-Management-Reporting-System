import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { isAuthenticated, logout, isSuperAdmin, isMunicipal } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const links = isAuthenticated
    ? [['/map', 'Map'], ['/reports', 'My reports'], isMunicipal && ['/dashboard', 'Dashboard'], isSuperAdmin && ['/superadmin', 'Super admin']].filter(Boolean)
    : [['/login', 'Log in'], ['/register', 'Register']];

  const linkClass = ({ isActive }) =>
    `block rounded-md px-3 py-2 text-sm font-medium ${isActive ? 'bg-primary-50 text-primary-700' : 'text-slate-600 hover:text-slate-900'}`;

  return (
    <nav className="sticky top-0 z-[1100] border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between px-4 py-3">
        <Link to="/" className="text-lg font-bold text-primary-700" onClick={() => setOpen(false)}>WasteMap</Link>
        <button type="button" className="rounded-md border border-slate-300 px-3 py-1.5 text-sm sm:hidden" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Close' : 'Menu'}
        </button>
        <div className={`${open ? 'block' : 'hidden'} w-full pt-2 sm:flex sm:w-auto sm:items-center sm:gap-1 sm:pt-0`} onClick={() => setOpen(false)}>
          {links.map(([to, label]) => <NavLink key={to} to={to} className={linkClass}>{label}</NavLink>)}
          {isAuthenticated && (
            <button type="button" className="block px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-900" onClick={() => { logout(); navigate('/login'); }}>
              Log out
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
