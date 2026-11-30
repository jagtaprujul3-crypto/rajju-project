import React, { useState, useEffect, useCallback } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import {
  Menu,
  X,
  LayoutDashboard,
  Calendar,
  FileText,
  HelpCircle,
  TrendingUp,
  Volume2,
  VolumeX,
  Tv,
} from 'lucide-react';
import { MAIN_NAV_ITEMS, APP_CONFIG } from '../../utils/constants';
import { Badge } from '../common/Badge';
import { ProfileModal } from '../common/ProfileModal';
import { RetroComputer, RetroFloppy } from '../common/DoodleIcons';
import { getUserProfile } from '../../services/storageService';
import { arcadeAudio } from '../../utils/arcadeAudio';
import {
  getSavedTheme,
  cycleNextTheme,
  THEMES,
  type ThemeId,
} from '../../utils/themeManager';
import type { StudentProfile } from '../../types';
import './Navbar.css';

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profile, setProfile] = useState<StudentProfile>(getUserProfile);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => arcadeAudio.getSoundEnabled());
  const [currentTheme, setCurrentTheme] = useState<ThemeId>(getSavedTheme);
  const [visitors] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('studymate_hit_counter');
      const val = saved !== null ? parseInt(saved, 10) : 4821;
      const next = val + 1;
      localStorage.setItem('studymate_hit_counter', String(next));
      return next;
    } catch {
      return 4822;
    }
  });
  const [crtActive, setCrtActive] = useState<boolean>(() => {
    try {
      return localStorage.getItem('studymate_crt_active') === 'true';
    } catch {
      return false;
    }
  });
  const location = useLocation();

  const syncProfile = useCallback(() => {
    setProfile(getUserProfile());
  }, []);

  useEffect(() => {
    const handleThemeChange = (e: Event) => {
      const custom = e as CustomEvent<{ theme: ThemeId }>;
      if (custom.detail?.theme) {
        setCurrentTheme(custom.detail.theme);
      }
    };

    window.addEventListener('studymate_data_changed', syncProfile);
    window.addEventListener('storage', syncProfile);
    window.addEventListener('studyhub_theme_changed', handleThemeChange);

    // Apply CRT state to body
    if (crtActive) {
      document.body.classList.add('crt-active');
    } else {
      document.body.classList.remove('crt-active');
    }

    return () => {
      window.removeEventListener('studymate_data_changed', syncProfile);
      window.removeEventListener('storage', syncProfile);
      window.removeEventListener('studyhub_theme_changed', handleThemeChange);
    };
  }, [syncProfile, crtActive]);

  const toggleSound = () => {
    const next = arcadeAudio.toggleSound();
    setSoundEnabled(next);
  };

  const toggleCrt = () => {
    arcadeAudio.playBlip();
    const next = !crtActive;
    setCrtActive(next);
    try {
      localStorage.setItem('studymate_crt_active', String(next));
      if (next) {
        document.body.classList.add('crt-active');
      } else {
        document.body.classList.remove('crt-active');
      }
    } catch {}
  };

  const getRouteIcon = (path: string) => {
    switch (path) {
      case '/dashboard':
        return <LayoutDashboard size={14} />;
      case '/planner':
        return <Calendar size={14} />;
      case '/summarizer':
        return <FileText size={14} />;
      case '/quiz':
        return <HelpCircle size={14} />;
      case '/progress':
        return <TrendingUp size={14} />;
      default:
        return <RetroComputer size={14} />;
    }
  };

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <>
      <header className="navbar-root">
        {/* Windows 98 Application Titlebar */}
        <div className="retro-titlebar">
          <div className="retro-titlebar-left">
            <RetroFloppy size={14} color="#FFFFFF" className="retro-titlebar-icon" />
            <span className="retro-titlebar-text">
              StudyHUB 2000 Academic Workstation — [Netscape Navigator 4.0 - Build 19991025]
            </span>
          </div>
          <div className="retro-window-controls">
            <button type="button" className="retro-win-btn" title="Minimize" aria-label="Minimize">_</button>
            <button type="button" className="retro-win-btn" title="Maximize" aria-label="Maximize">□</button>
            <button type="button" className="retro-win-btn retro-win-btn-close" title="Close" aria-label="Close">✕</button>
          </div>
        </div>

        {/* Vintage Browser Menu Bar */}
        <div className="retro-menubar">
          <span
            className="menubar-item"
            onClick={() => {
              arcadeAudio.playPowerUp();
              window.dispatchEvent(new CustomEvent('studyhub_open_certificate'));
            }}
            title="Open printable academic certificate"
            role="button"
            tabIndex={0}
          >
            <span className="hotkey">F</span>ile (Diploma)
          </span>
          <span className="menubar-item"><span className="hotkey">E</span>dit</span>
          <span className="menubar-item"><span className="hotkey">V</span>iew</span>
          <span className="menubar-item"><span className="hotkey">G</span>o</span>
          <span className="menubar-item"><span className="hotkey">B</span>ookmarks</span>
          <span
            className="menubar-item"
            onClick={() => {
              arcadeAudio.playBlip();
              const next = cycleNextTheme(currentTheme);
              setCurrentTheme(next);
            }}
            title="Cycle desktop color theme"
            role="button"
            tabIndex={0}
          >
            <span className="hotkey">O</span>ptions (Theme: {THEMES.find((t) => t.id === currentTheme)?.label})
          </span>
          <span className="menubar-item"><span className="hotkey">H</span>elp</span>
          <span className="menubar-spacer" />
          <span className="menubar-status">● 56.6K CONNECTED</span>
        </div>

        {/* Main Beveled Navigation Toolbar */}
        <div className="navbar-container">
          {/* Brand Logo - GeoCities Personal Web Badge */}
          <Link
            to="/"
            className="navbar-brand"
            onClick={() => {
              arcadeAudio.playBlip();
              closeMobileMenu();
            }}
          >
            <div className="brand-icon-box">
              <RetroComputer size={20} />
            </div>
            <div className="brand-text">
              <span className="brand-title">{APP_CONFIG.name} 2000</span>
              <span className="brand-edition">★ WEB 1.0 WORKSPACE ★</span>
            </div>
          </Link>

          {/* Desktop Navigation Links (Beveled 3D Outset Buttons) */}
          <nav className="navbar-nav" aria-label="Main Navigation">
            {MAIN_NAV_ITEMS.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => arcadeAudio.playBlip()}
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'nav-link-active' : ''}`
                }
              >
                <span className="nav-link-icon">{getRouteIcon(item.path)}</span>
                <span>{item.label}</span>
                {item.badge && (
                  <Badge variant="coral" className="nav-link-badge">
                    {item.badge}
                  </Badge>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Right Retro Controls & Telemetry */}
          <div className="navbar-actions">
            {/* Retro Theme Switcher */}
            <button
              type="button"
              className="retro-btn-toolbar"
              onClick={() => {
                arcadeAudio.playBlip();
                const next = cycleNextTheme(currentTheme);
                setCurrentTheme(next);
              }}
              title={`Desktop Theme: ${THEMES.find((t) => t.id === currentTheme)?.label} (Click to switch)`}
              aria-label="Switch Theme"
            >
              <span>{THEMES.find((t) => t.id === currentTheme)?.icon || '🎨'}</span>
              <span>{THEMES.find((t) => t.id === currentTheme)?.label}</span>
            </button>

            {/* Printable Academic Diploma */}
            <button
              type="button"
              className="retro-btn-toolbar"
              onClick={() => {
                arcadeAudio.playPowerUp();
                window.dispatchEvent(new CustomEvent('studyhub_open_certificate'));
              }}
              title="View Printable Academic Certificate of Brilliance"
              aria-label="Open Academic Certificate"
            >
              <span>🎓</span>
              <span>DIPLOMA</span>
            </button>

            {/* CRT Monitor Filter Toggle */}
            <button
              type="button"
              className={`retro-btn-toolbar ${crtActive ? 'retro-btn-pressed' : ''}`}
              onClick={toggleCrt}
              title={crtActive ? 'CRT Scanlines ON (Click to disable)' : 'CRT Scanlines OFF (Click to enable)'}
              aria-label="Toggle CRT Scanlines"
            >
              <Tv size={13} />
              <span>CRT: {crtActive ? 'ON' : 'OFF'}</span>
            </button>

            {/* Sound FX Toggle */}
            <button
              type="button"
              className={`retro-btn-toolbar ${soundEnabled ? 'retro-btn-pressed' : ''}`}
              onClick={toggleSound}
              title={soundEnabled ? 'Audio: ON (Click to Mute)' : 'Audio: MUTED (Click to Enable)'}
              aria-label="Toggle Sound Effects"
            >
              {soundEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
              <span>{soundEnabled ? 'SFX' : 'MUTE'}</span>
            </button>

            {/* Vintage Visitor Counter */}
            <div className="retro-hit-counter" title="Total Hits to Academic Desk">
              <span className="counter-label">HITS:</span>
              <span className="counter-digits">{String(visitors).padStart(6, '0')}</span>
            </div>

            {/* Student ID / Pilot Button */}
            <button
              type="button"
              className="student-profile-badge"
              onClick={() => {
                arcadeAudio.playBlip();
                setIsProfileModalOpen(true);
              }}
              title={`ID CARD: ${profile.name} — Click to edit profile`}
              aria-label="Student ID Card"
            >
              <span className="player-tag">STUDENT:</span>
              <span className="student-name">{profile.name}</span>
            </button>

            {/* Mobile Hamburger Toggle */}
            <button
              type="button"
              className="mobile-toggle-btn"
              onClick={() => {
                arcadeAudio.playBlip();
                setMobileMenuOpen(!mobileMenuOpen);
              }}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Address Bar Sub-Header */}
        <div className="retro-address-bar">
          <span className="address-label">Address:</span>
          <div className="address-input-box">
            <span className="address-protocol">http://</span>
            <span className="address-url">studyhub.ws{location.pathname}</span>
          </div>
          <button
            type="button"
            className="address-go-btn"
            onClick={() => arcadeAudio.playBlip()}
            title="Reload current page"
          >
            [ ➡ Go ]
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="mobile-menu-backdrop" onClick={closeMobileMenu}>
            <div className="mobile-menu-drawer card" onClick={(e) => e.stopPropagation()}>
              <div className="window-titlebar">
                <span>Navigation Menu — [GeoCities Directory]</span>
                <button
                  type="button"
                  className="window-btn"
                  onClick={() => {
                    arcadeAudio.playBlip();
                    closeMobileMenu();
                  }}
                  aria-label="Close menu"
                >
                  ✕
                </button>
              </div>

              {/* Mobile Quick Toggles */}
              <div className="mobile-hud-controls" style={{ flexWrap: 'wrap', gap: '4px' }}>
                <button
                  type="button"
                  className="retro-btn-toolbar"
                  onClick={() => {
                    arcadeAudio.playBlip();
                    const next = cycleNextTheme(currentTheme);
                    setCurrentTheme(next);
                  }}
                >
                  <span>{THEMES.find((t) => t.id === currentTheme)?.icon || '🎨'}</span>
                  <span>{THEMES.find((t) => t.id === currentTheme)?.label}</span>
                </button>
                <button
                  type="button"
                  className="retro-btn-toolbar"
                  onClick={() => {
                    arcadeAudio.playPowerUp();
                    closeMobileMenu();
                    window.dispatchEvent(new CustomEvent('studyhub_open_certificate'));
                  }}
                >
                  <span>🎓</span>
                  <span>DIPLOMA</span>
                </button>
                <button
                  type="button"
                  className={`retro-btn-toolbar ${soundEnabled ? 'retro-btn-pressed' : ''}`}
                  onClick={toggleSound}
                >
                  {soundEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
                  <span>SOUND: {soundEnabled ? 'ON' : 'MUTED'}</span>
                </button>
                <button
                  type="button"
                  className={`retro-btn-toolbar ${crtActive ? 'retro-btn-pressed' : ''}`}
                  onClick={toggleCrt}
                >
                  <Tv size={13} />
                  <span>CRT: {crtActive ? 'ON' : 'OFF'}</span>
                </button>
              </div>

              <nav className="mobile-nav-list">
                {MAIN_NAV_ITEMS.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => {
                      arcadeAudio.playBlip();
                      closeMobileMenu();
                    }}
                    className={({ isActive }) =>
                      `mobile-nav-link ${isActive ? 'mobile-nav-link-active' : ''}`
                    }
                  >
                    <div className="mobile-nav-link-left">
                      <span className="mobile-nav-icon">{getRouteIcon(item.path)}</span>
                      <div>
                        <div className="mobile-nav-label">{item.label}</div>
                        {item.description && (
                          <div className="mobile-nav-desc">{item.description}</div>
                        )}
                      </div>
                    </div>
                    {item.badge && <Badge variant="coral">{item.badge}</Badge>}
                  </NavLink>
                ))}
              </nav>

              <div className="mobile-drawer-footer">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ width: '100%', marginBottom: '0.5rem' }}
                  onClick={() => {
                    arcadeAudio.playBlip();
                    closeMobileMenu();
                    setIsProfileModalOpen(true);
                  }}
                >
                  [ 👤 Edit Student ID: {profile.name} ]
                </button>
                <Link
                  to="/dashboard"
                  onClick={() => {
                    arcadeAudio.playPowerUp();
                    closeMobileMenu();
                  }}
                  className="btn btn-primary btn-sm"
                  style={{ width: '100%', textAlign: 'center' }}
                >
                  ➡ Enter Study Workspace
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Account & Profile Modal */}
      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        onProfileUpdated={(updated) => setProfile(updated)}
      />
    </>
  );
};
