// src/components/Sidebar.tsx
//  < md (phones):  hidden; slides in as a drawer from the menu button
//  md – lg (tablets): slim icon rail, labels as tooltips
//  ≥ lg (desktop): full sidebar with labels
import React, { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, ShieldCheck, X } from 'lucide-react';
import { NAV_SECTIONS, isNavActive } from './nav';
import logo from '../assets/logo_wordmark.png';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    navigate('/');
  };

  // Close the drawer with Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  // In the drawer labels are always shown; on md they collapse to an icon rail until lg.
  const label = isOpen ? '' : 'md:hidden lg:inline';
  const block = isOpen ? '' : 'md:hidden lg:block';

  return (
    <>
      {/* Drawer overlay (phones) */}
      {isOpen && <div className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-[2px] md:hidden" onClick={onClose} aria-hidden="true" />}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform duration-300 ease-out md:w-20 md:translate-x-0 lg:w-64 ${
          isOpen ? 'translate-x-0 shadow-2xl md:w-72 md:shadow-2xl' : '-translate-x-full'
        }`}
        aria-label="Main navigation"
      >
        {/* Brand */}
        <div className={`flex h-16 shrink-0 items-center justify-between border-b border-slate-100 px-5 ${isOpen ? '' : 'md:justify-center md:px-0 lg:justify-between lg:px-5'}`}>
          <Link to="/admin" onClick={onClose} className="flex items-center" aria-label="BookMyCuts admin home">
            <img src={logo} alt="BookMyCuts" className={`h-9 w-auto ${block}`} />
            <span className={`hidden h-10 w-10 items-center justify-center rounded-xl bg-brand-500 text-lg font-extrabold text-white ${isOpen ? '' : 'md:flex lg:hidden'}`}>B</span>
          </Link>
          <button onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 md:hidden" aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <div className={`mx-4 mt-4 flex items-center gap-2 rounded-lg border border-brand-100 bg-brand-50 px-3 py-2 ${block}`}>
          <ShieldCheck size={16} className="text-brand-600" />
          <span className="text-xs font-semibold text-brand-700">Admin console</span>
        </div>

        {/* Navigation (scrolls on short screens, scrollbar hidden) */}
        <nav className="no-scrollbar flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {NAV_SECTIONS.map((section) => (
            <div key={section.title}>
              <p className={`mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400 ${block}`}>{section.title}</p>
              <div className={`mx-auto mb-2 hidden h-px w-8 bg-slate-200 ${isOpen ? '' : 'md:block lg:hidden'}`} />
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const active = isNavActive(pathname, item);
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={onClose}
                      title={item.label}
                      aria-current={active ? 'page' : undefined}
                      className={`group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                        isOpen ? '' : 'md:justify-center md:px-0 lg:justify-start lg:px-3'
                      } ${active ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
                    >
                      {active && <span className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-brand-600" />}
                      <Icon size={19} className={`shrink-0 ${active ? 'text-brand-600' : 'text-slate-400 group-hover:text-slate-600'}`} />
                      <span className={label}>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="shrink-0 border-t border-slate-100 p-3">
          <button
            onClick={handleLogout}
            title="Sign out"
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-red-50 hover:text-red-600 ${
              isOpen ? '' : 'md:justify-center md:px-0 lg:justify-start lg:px-3'
            }`}
          >
            <LogOut size={19} className="shrink-0" />
            <span className={label}>Sign out</span>
          </button>
          <p className={`mt-1 px-3 text-[11px] text-slate-400 ${block}`}>BookMyCuts Admin · v1.0</p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
