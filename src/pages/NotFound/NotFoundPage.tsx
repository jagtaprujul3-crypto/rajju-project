import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Home, LayoutDashboard, AlertTriangle } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { RetroComputer } from '../../components/common/DoodleIcons';
import { arcadeAudio } from '../../utils/arcadeAudio';
import './NotFoundPage.css';

export const NotFoundPage: React.FC = () => {
  useEffect(() => {
    arcadeAudio.playGameOver();
  }, []);

  return (
    <div className="notfound-root">
      <div className="container notfound-container">
        <div className="notfound-card">
          {/* Windows 98 Titlebar */}
          <div className="notfound-titlebar">
            <div className="notfound-titlebar-text">
              <RetroComputer size={14} />
              <span>Microsoft Internet Explorer — [HTTP 404 - File Not Found]</span>
            </div>
            <div className="notfound-titlebar-controls">
              <button type="button" className="notfound-sys-btn" aria-label="Minimize">_</button>
              <button type="button" className="notfound-sys-btn" aria-label="Maximize">□</button>
              <button type="button" className="notfound-sys-btn notfound-sys-close" aria-label="Close">✕</button>
            </div>
          </div>

          <div className="notfound-inner-content">
            <div className="notfound-header-row">
              <div className="notfound-icon-wrapper">
                <AlertTriangle size={36} color="#800000" />
              </div>
              <div className="notfound-header-text">
                <h1 className="notfound-title">The page cannot be found</h1>
                <div className="notfound-subtitle">HTTP 404 — HyperText Transfer Protocol Error</div>
              </div>
            </div>

            <p className="notfound-description">
              The page you are looking for might have been removed, had its name changed, or is temporarily unavailable in the StudyHUB 2000 local directory.
            </p>

            <div className="notfound-troubleshooting-box">
              <div className="troubleshoot-title">Please try the following:</div>
              <ul className="troubleshoot-list">
                <li>If you typed the page address into the Address bar, verify that it is spelled correctly.</li>
                <li>Return to the <strong>StudyHUB 2000 Home Page</strong>, and then look for links to the module you require.</li>
                <li>Click your browser's <strong>Back</strong> button to try another link or bookmark.</li>
                <li>Confirm that your dial-up modem or TCP/IP packet connection is active (56.6 Kbps baud rate).</li>
              </ul>
            </div>

            <div className="notfound-actions">
              <Link to="/">
                <Button variant="outline" icon={<Home size={14} />}>
                  Return to Home Page
                </Button>
              </Link>
              <Link to="/dashboard">
                <Button variant="accent" icon={<LayoutDashboard size={14} />}>
                  Open Dashboard (MANAGER.EXE)
                </Button>
              </Link>
            </div>

            <div className="notfound-suggestions">
              <span className="suggestions-label">DIRECT HYPERLINKS TO ACTIVE PROGRAMS:</span>
              <div className="suggestions-pills">
                <Link to="/planner" className="suggestion-pill">
                  [ PLANNER.EXE ]
                </Link>
                <Link to="/summarizer" className="suggestion-pill">
                  [ NOTEPAD_AI.EXE ]
                </Link>
                <Link to="/quiz" className="suggestion-pill">
                  [ TEST_CAT99.COM ]
                </Link>
                <Link to="/progress" className="suggestion-pill">
                  [ TELEMETRY.SYS ]
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
