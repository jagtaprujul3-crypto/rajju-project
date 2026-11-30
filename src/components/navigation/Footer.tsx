import React from 'react';
import { Link } from 'react-router-dom';
import { APP_CONFIG, MAIN_NAV_ITEMS } from '../../utils/constants';
import { RetroComputer, RetroFloppy } from '../common/DoodleIcons';
import './Footer.css';

export const Footer: React.FC = () => {
  return (
    <footer className="footer-root">
      <div className="container">
        {/* GeoCities Marquee Ticker */}
        <div className="footer-marquee-wrap">
          <div className="footer-marquee-content">
            *** WELCOME TO STUDYHUB 2000 // EST. 1999 *** OPTIMIZED FOR NETSCAPE NAVIGATOR 4.0 &amp; IE 5.0 AT 800x600 *** 100% PRIVATE CLIENT STORAGE *** NO EXTERNAL DATABASE TRACKING ***
          </div>
        </div>

        {/* Vintage Webring Banner */}
        <div className="retro-webring-box">
          <span className="webring-title">✦ ACADEMIC WEBRING MEMBER #1337 ✦</span>
          <div className="webring-nav">
            <span className="webring-link">[ ⬅ Previous Site ]</span>
            <span className="webring-link">[ WebRing Directory ]</span>
            <span className="webring-link">[ Random Academic Site ]</span>
            <span className="webring-link">[ Next Site ➡ ]</span>
          </div>
        </div>

        {/* Main Footer Links & Info Grid */}
        <div className="footer-grid">
          {/* Brand info */}
          <div className="footer-brand-col">
            <div className="footer-brand">
              <RetroComputer size={24} />
              <span className="footer-brand-title">{APP_CONFIG.name} 2000</span>
            </div>
            <p className="footer-description">
              {APP_CONFIG.description} Built for undergraduate, graduate, and independent research scholars navigating the World Wide Web.
            </p>
            <div className="footer-integrity-badge">
              <RetroFloppy size={14} color="#000080" />
              <span>ACADEMIC INTEGRITY &amp; ETHICAL LEARNING</span>
            </div>
          </div>

          {/* Platform Links */}
          <div className="footer-col">
            <h4 className="footer-heading">DIRECTORY</h4>
            <ul className="footer-links">
              {MAIN_NAV_ITEMS.filter((item) => item.path !== '/').map((item) => (
                <li key={item.path}>
                  <Link to={item.path} className="footer-link">
                    📁 {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Academic Features */}
          <div className="footer-col">
            <h4 className="footer-heading">SYSTEM CAPABILITIES</h4>
            <ul className="footer-links">
              <li>
                <span className="footer-link-static">✦ Spaced Repetition Engine</span>
              </li>
              <li>
                <span className="footer-link-static">✦ Ebbinghaus Forgetting Curves</span>
              </li>
              <li>
                <span className="footer-link-static">✦ Notepad Lecture Condenser</span>
              </li>
              <li>
                <span className="footer-link-static">✦ Standardized Testing CAT-99</span>
              </li>
              <li>
                <span className="footer-link-static">✦ Local NVRAM Registry (Zero Trackers)</span>
              </li>
            </ul>
          </div>

          {/* Vintage 88x31 Badges Column */}
          <div className="footer-col">
            <h4 className="footer-heading">WEB COMPATIBILITY</h4>
            <div className="badges-88-grid">
              <div className="badge-88 badge-netscape">
                <span className="b88-top">NETSCAPE</span>
                <span className="b88-bot">NOW 4.0</span>
              </div>
              <div className="badge-88 badge-ie">
                <span className="b88-top">MSIE 5.0</span>
                <span className="b88-bot">COMPATIBLE</span>
              </div>
              <div className="badge-88 badge-notepad">
                <span className="b88-top">MADE WITH</span>
                <span className="b88-bot">NOTEPAD</span>
              </div>
              <div className="badge-88 badge-html">
                <span className="b88-top">W3C VALID</span>
                <span className="b88-bot">HTML 4.01</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="footer-bottom">
          <p className="footer-copy">
            © 1998-2001 {APP_CONFIG.name} Systems. Best viewed at 800x600 resolution in 16-bit High Color.
          </p>
          <div className="footer-legal">
            <span className="footer-legal-item">Build v{APP_CONFIG.version}</span>
            <span className="footer-legal-item">|</span>
            <span className="footer-legal-item">Privacy Disclaimer (No Cookies)</span>
            <span className="footer-legal-item">|</span>
            <span className="footer-legal-item">Webmaster Guestbook</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
