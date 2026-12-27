import NotificationBell from './NotificationBell.jsx';
import React from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Sprout,
  MapPin,
  TrendingUp,
  Layers,
  CheckCircle2,
  Cpu,
  SlidersHorizontal,
  ChevronDown,
  Sun,
  Zap,
  Search,
  User,
  Menu,
  X,
  Wheat,
  Fish,
  RotateCw,
  Archive,
  Droplets,
  Settings,
  Sparkles,
} from 'lucide-react';
import { useTia } from '@/features/tia/index.js';
import { useAppDispatch, useAppSelector } from '@/app/store/hooks.js';
import { selectIsMobileNavOpen } from '@/app/store/selectors/uiSelectors.js';
import { toggleMobileNav } from '@/app/store/slices/uiSlice.js';
import { Button } from '../ui/button.jsx';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu.jsx';
import { Badge } from '../ui/badge.jsx';
import { PATHS } from '../../app/router/paths.js';

export default function TopNavBar() {
  const { openTia } = useTia();
  const dispatch = useAppDispatch();
  const mobileMenuOpen = useAppSelector(selectIsMobileNavOpen);
  const setMobileMenuOpen = (next) => dispatch(toggleMobileNav(next));
  const location = useLocation();
  const navigate = useNavigate();

  const navLinks = [
    { name: 'Overview', path: PATHS.HOME, icon: Sprout },
    { name: 'Map', path: PATHS.MAP, icon: MapPin },
    { name: 'Production', path: PATHS.PRODUCTION, icon: TrendingUp },
    { name: 'Resources', path: PATHS.RESOURCES, icon: Layers },
    { name: 'Activities', path: PATHS.ACTIVITIES, icon: CheckCircle2 },
    { name: 'Intelligence', path: PATHS.INTELLIGENCE, icon: Cpu },
  ];

  const managementSubmodules = [
    {
      name: 'Cultivation',
      path: PATHS.MANAGEMENT.CULTIVATION,
      desc: 'Crops, Batches & Harvests',
      icon: Wheat,
    },
    {
      name: 'Livestock',
      path: PATHS.MANAGEMENT.LIVESTOCK,
      desc: 'Chickens, Boer Goats & Sheep',
      icon: Sprout,
    },
    {
      name: 'Aquaculture',
      path: PATHS.MANAGEMENT.AQUACULTURE,
      desc: 'Tilapia, Bio-Ponds & Water',
      icon: Fish,
    },
    {
      name: 'Circular',
      path: PATHS.MANAGEMENT.CIRCULAR,
      desc: 'BSF Maggots & Bokashi Compost',
      icon: RotateCw,
    },
    {
      name: 'Inventory',
      path: PATHS.MANAGEMENT.INVENTORY,
      desc: 'Warehouse Stock & Ledger',
      icon: Archive,
    },
    {
      name: 'Energy & Water',
      path: PATHS.MANAGEMENT.ENERGY_WATER,
      desc: 'Solar Microgrid & Cisterns',
      icon: Droplets,
    },
    {
      name: 'Catalog & Configuration',
      path: PATHS.MANAGEMENT.CATALOG,
      desc: 'Custom Types, Units & Settings',
      icon: Settings,
    },
  ];

  const isManagementActive = location.pathname.startsWith('/management') || location.pathname.startsWith('/operations');

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[hsl(var(--foreground)/0.08)] bg-background/90 backdrop-blur-md">
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 h-18 flex items-center justify-between gap-4">
        {/* Brand / Logo */}
        <div
          onClick={() => navigate(PATHS.HOME)}
          className="flex shrink-0 items-center gap-3 cursor-pointer group select-none"
        >
          <div className="w-10 h-10 rounded-md bg-gradient-to-br from-primary to-foreground flex items-center justify-center text-primary-foreground shadow-sm transition-transform group-hover:scale-105">
            <Sprout className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-base tracking-tight text-foreground">TERRA</span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-secondary text-foreground">
                HOME OS
              </span>
            </div>
            <p className="hidden sm:block text-[11px] font-medium text-muted-foreground">Vincent's Farm • 300 m² (ID)</p>
          </div>
        </div>

        {/* Central Horizontal Navigation (7 items) */}
        <nav aria-label="Main navigation" className="hidden min-w-0 flex-1 xl:flex items-center justify-between gap-1 bg-card p-1.5 rounded-md border border-[hsl(var(--foreground)/0.08)] shadow-sm">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const isActive = item.path === PATHS.HOME
              ? location.pathname === '/' || location.pathname === '/overview'
              : location.pathname.startsWith(item.path);

            return (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive: isMatch }) => {
                  const active = item.path === PATHS.HOME
                    ? (location.pathname === '/' || location.pathname === '/overview')
                    : isMatch;
                  return `flex items-center gap-1.5 px-2 py-1.5 rounded-md text-xs font-semibold transition-all ${
                    active
                      ? 'bg-primary text-primary-foreground shadow-sm border border-primary'
                      : 'text-muted-foreground hover:text-foreground hover:bg-card/50'
                  }`;
                }}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-primary-foreground' : 'text-muted-foreground'}`} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}

          {/* 7th Navigation Item: Management with Dropdown Submenu */}
          <DropdownMenu>
            <div className="flex items-center">
              <NavLink
                to={PATHS.MANAGEMENT.ROOT}
                className={`flex items-center gap-1.5 pl-2 pr-1.5 py-1.5 rounded-l-md text-xs font-semibold transition-all ${
                  isManagementActive
                    ? 'bg-primary text-primary-foreground shadow-sm border-l border-y border-primary'
                    : 'text-muted-foreground hover:text-foreground hover:bg-card/50'
                }`}
              >
                <SlidersHorizontal className={`w-3.5 h-3.5 ${isManagementActive ? 'text-primary-foreground' : 'text-muted-foreground'}`} />
                <span>Management</span>
              </NavLink>
              <DropdownMenuTrigger asChild>
                <button
                  className={`p-1.5 rounded-r-md text-xs font-semibold transition-all ${
                    isManagementActive
                      ? 'bg-primary text-primary-foreground shadow-sm border-r border-y border-primary'
                      : 'text-muted-foreground hover:text-foreground hover:bg-card/50'
                  }`}
                  aria-label="Management Submenu"
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
              </DropdownMenuTrigger>
            </div>

            <DropdownMenuContent align="end" className="w-72 p-2 rounded-md">
              <DropdownMenuLabel className="flex items-center justify-between text-xs font-bold text-foreground">
                <span>Management Modules</span>
                <Badge variant="secondary" className="text-[10px] rounded-md">7 Domains</Badge>
              </DropdownMenuLabel>
              <p className="px-3 pb-2 text-[11px] text-muted-foreground">
                Contextual operations embedded within each module.
              </p>
              <DropdownMenuSeparator />
              {managementSubmodules.map((sub) => {
                const SubIcon = sub.icon;
                return (
                  <DropdownMenuItem
                    key={sub.name}
                    onClick={() => navigate(sub.path)}
                    className="flex items-start gap-2.5 p-2 rounded-md cursor-pointer hover:bg-secondary"
                  >
                    <div className="p-1.5 rounded-md bg-secondary text-foreground mt-0.5">
                      <SubIcon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-foreground">{sub.name}</p>
                      <p className="text-[11px] text-muted-foreground">{sub.desc}</p>
                    </div>
                  </DropdownMenuItem>
                );
              })}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => navigate(PATHS.MANAGEMENT.ROOT)}
                className="justify-center font-bold text-xs text-foreground py-2 hover:bg-secondary rounded-md"
              >
                Open All Management Modules →
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>

        {/* Right Accessories (Weather, Power, Profile) */}
        <div className="flex shrink-0 items-center gap-2">
          {/* Weather & Power */}
          <div className="hidden 2xl:flex items-center gap-3 px-3 py-1.5 rounded-md bg-card border border-[hsl(var(--foreground)/0.08)] shadow-sm text-xs font-semibold text-foreground">
            <div className="flex items-center gap-1.5 text-amber-600">
              <Sun className="w-4 h-4" />
              <span>28°C</span>
            </div>
            <div className="w-px h-3.5 bg-gray-200" />
            <div className="flex items-center gap-1.5 text-primary">
              <Zap className="w-4 h-4" />
              <span>4.8 kW</span>
            </div>
          </div>

          {/* Quick Search */}
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate(PATHS.MAP)}
            className="hidden sm:inline-flex rounded-md border-[hsl(var(--foreground)/0.1)] text-muted-foreground hover:text-foreground"
            title="Search Facilities & Batches"
          >
            <Search className="w-4 h-4" />
          </Button>

          {/* Ask Tia AI Button */}
          <button
            onClick={() => openTia()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-primary text-primary-foreground text-xs font-bold shadow-sm hover:bg-foreground transition-all cursor-pointer"
            title="Ask Tia (Terra Interface AI)"
          >
            <Sparkles className="w-3.5 h-3.5 text-primary-foreground" />
            <span className="hidden sm:inline">Ask Tia</span>
          </button>

          <NotificationBell />

          {/* User Profile */}
          <div className="hidden sm:flex items-center gap-2 pl-1 cursor-pointer">
            <div className="w-9 h-9 rounded-md bg-foreground text-primary-foreground flex items-center justify-center font-bold text-xs shadow-sm">
              V
            </div>
            <div className="hidden 2xl:block text-left">
              <p className="text-xs font-bold text-foreground leading-tight">Vincent</p>
              <p className="text-[10px] text-muted-foreground">Owner</p>
            </div>
          </div>

          {/* Mobile menu trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="xl:hidden p-2 rounded-md text-foreground hover:bg-secondary"
            aria-label={mobileMenuOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-t border-border bg-background p-4 space-y-2">
          {navLinks.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 p-2.5 rounded-xl text-sm font-semibold text-foreground hover:bg-secondary"
            >
              <item.icon className="w-4 h-4 text-primary" />
              <span>{item.name}</span>
            </NavLink>
          ))}
          <div className="pt-2 border-t border-gray-200">
            <p className="text-xs font-bold text-muted-foreground uppercase px-2 mb-1">Management</p>
            {managementSubmodules.map((sub) => (
              <NavLink
                key={sub.name}
                to={sub.path}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 p-2 rounded-xl text-xs font-medium text-foreground hover:bg-secondary"
              >
                <sub.icon className="w-3.5 h-3.5 text-primary" />
                <span>{sub.name}</span>
              </NavLink>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
