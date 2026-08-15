import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, Menu, X, FileText, Briefcase, Mic, BarChart2, Layout } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { session, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  if (!session) return null;

  const email = session.user?.email || '';
  const initial = email.substring(0, 2).toUpperCase();

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  const navLinks = [
    { path: '/dashboard', label: 'Dashboard', icon: <i className="fa-solid fa-chart-simple text-sm"></i> },
    { path: '/profile', label: 'Profile', icon: <User className="h-4 w-4" /> },
    { path: '/resume/templates', label: 'Templates', icon: <Layout className="h-4 w-4" /> },
    { path: '/resume/list', label: 'Resumes', icon: <FileText className="h-4 w-4" /> },
    { path: '/job-search', label: 'Job Matcher', icon: <Briefcase className="h-4 w-4" /> },
    { path: '/interview/new', label: 'Mock Interview', icon: <Mic className="h-4 w-4" /> },
    { path: '/results', label: 'Metrics', icon: <BarChart2 className="h-4 w-4" /> },
  ];

  const isActive = (path: string) => {
    if (path === '/resume/list' && (location.pathname === '/resume/list' || location.pathname.startsWith('/resume/new') || location.pathname.startsWith('/resume/edit'))) return true;
    if (path === '/resume/templates') return location.pathname === '/resume/templates';
    if (path === '/job-search' && location.pathname.startsWith('/job-match')) return true;
    if (path === '/interview/new' && location.pathname.startsWith('/interview/session')) return true;
    return location.pathname === path;
  };

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 justify-between">
          <div className="flex flex-1">
            {/* Logo */}
            <div className="flex shrink-0 items-center">
              <Link to="/dashboard" className="flex items-center gap-2 font-bold text-indigo-600">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
                  <i className="fa-solid fa-graduation-cap"></i>
                </div>
                <span className="text-slate-900 tracking-tight font-extrabold text-lg">CareerGateway AI</span>
              </Link>
            </div>

            {/* Desktop Links */}
            <div className="hidden sm:ml-8 sm:flex sm:space-x-4">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`inline-flex items-center gap-1.5 px-3 pt-1 border-b-2 text-sm font-medium transition duration-150 ${
                    isActive(link.path)
                      ? 'border-indigo-600 text-indigo-600 font-semibold'
                      : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'
                  }`}
                >
                  {link.icon}
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Right profile button */}
          <div className="hidden sm:ml-6 sm:flex sm:items-center">
            <div className="relative">
              <button
                type="button"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 rounded-full bg-slate-50 p-1 text-sm border border-slate-200 pr-3 hover:bg-slate-100 transition"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white uppercase">
                  {initial}
                </div>
                <span className="text-xs font-semibold text-slate-700">{email.split('@')[0]}</span>
              </button>
              
              {dropdownOpen && (
                <div className="absolute right-0 z-50 mt-2 w-48 origin-top-right rounded-xl border border-slate-200 bg-white py-1 shadow-lg focus:outline-none">
                  <Link
                    to="/profile"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 rounded-t-xl"
                  >
                    <User className="h-4 w-4 text-slate-400" />
                    My Profile
                  </Link>
                  <button
                    onClick={() => {
                      setDropdownOpen(false);
                      handleLogout();
                    }}
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-red-600 hover:bg-slate-50 border-t border-slate-100 rounded-b-xl"
                  >
                    <LogOut className="h-4 w-4 text-red-400" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="-mr-2 flex items-center sm:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="inline-flex items-center justify-center rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-500 focus:outline-none"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="sm:hidden border-t border-slate-100 bg-white px-2 pb-3 pt-2 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-2 rounded-xl px-3 py-2 text-base font-medium ${
                isActive(link.path)
                  ? 'bg-indigo-50 text-indigo-600 font-semibold'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-800'
              }`}
            >
              {link.icon}
              {link.label}
            </Link>
          ))}
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              handleLogout();
            }}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-base font-medium text-red-600 hover:bg-red-50 border-t border-slate-100 mt-2"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      )}
    </nav>
  );
};
