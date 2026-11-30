import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  FileText,
  HelpCircle,
  TrendingUp,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Card } from '../../components/common/Card';
import { ProfileModal } from '../../components/common/ProfileModal';
import {
  RetroComputer,
  RetroFloppy,
} from '../../components/common/DoodleIcons';
import { getUserProfile } from '../../services/storageService';
import { arcadeAudio } from '../../utils/arcadeAudio';
import type { StudentProfile } from '../../types';
import './HomePage.css';

interface FAQItem {
  question: string;
  answer: string;
  category: string;
}

const FAQ_DATA: FAQItem[] = [
  {
    question: 'How does the Spaced Repetition engine calculate revision schedules?',
    answer: 'The scheduler deploys Hermann Ebbinghaus forgetting curve intervals: Day 1 (initial encoding), Day 3 (first retrieval), Day 7 (stabilization), Day 14 (mastery retention), and Day 30 (pre-exam final consolidation). It balances daily hours so you never burn out.',
    category: 'ALGORITHM',
  },
  {
    question: 'Where is my study schedule, notes, and quiz history stored?',
    answer: '100% of your academic records, timetables, generated summaries, and test scores reside exclusively in your browser local client memory (NVRAM/localStorage). Zero third-party databases, zero tracking cookies, zero remote surveillance.',
    category: 'PRIVACY',
  },
  {
    question: 'Can I export notes into my offline word processor or printed sheets?',
    answer: 'Yes! The Lecture Summarizer features single-click Markdown & Plain Text copying. You can paste your condensed data disks directly into Notepad, WordPad, or print physical cheat sheets.',
    category: 'EXPORT',
  },
  {
    question: 'How are practice test questions generated without hallucinating?',
    answer: 'The CAT-99 computerized test module strictly grounds every question, distractor, and explanation directly in the text you provide. If text is short, it caps questions honestly rather than making up unverified facts.',
    category: 'INTEGRITY',
  },
];

export const HomePage: React.FC = () => {
  const [profile, setProfile] = useState<StudentProfile>(getUserProfile);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'planner' | 'summarizer' | 'quiz' | 'progress'>('planner');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  React.useEffect(() => {
    const handleStorageUpdate = () => {
      setProfile(getUserProfile());
    };
    window.addEventListener('studymate_data_changed', handleStorageUpdate);
    window.addEventListener('storage', handleStorageUpdate);
    return () => {
      window.removeEventListener('studymate_data_changed', handleStorageUpdate);
      window.removeEventListener('storage', handleStorageUpdate);
    };
  }, []);

  const getInitials = (name: string): string => {
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const toggleFaq = (index: number) => {
    arcadeAudio.playBlip();
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  return (
    <div className="home-root">
      {/* 1. Hero Section - Web 1.0 Personal Home Page */}
      <section className="hero-section">
        <div className="container hero-container">
          <div className="hero-content">
            {/* GeoCities Under Construction Badge */}
            <div className="retro-notice-bar">
              <span className="notice-icon">⚠️</span>
              <span className="notice-text">
                EST. 1999 • BEST VIEWED IN NETSCAPE NAVIGATOR 4.0 OR IE 5.0 AT 800x600 • NO JAVA REQUIRED
              </span>
            </div>

            <h1 className="hero-title">
              WELCOME TO STUDYHUB 2000 // ACADEMIC CO-PILOT WORKSPACE
            </h1>

            <p className="hero-subtitle">
              The essential personal study workstation for students who demand genuine academic mastery. Spaced repetition timetable generator, Notepad-style lecture notes condenser, active recall test terminal, and client telemetry. Hand-crafted with zero tracking cookies or bloated scripts.
            </p>

            <div className="hero-cta-group">
              <Link to="/dashboard">
                <Button
                  variant="primary"
                  size="lg"
                  soundEffect="powerup"
                  className="hero-start-btn"
                >
                  [ ➡ Enter Study Desk (Dashboard) ]
                </Button>
              </Link>
              <Link to="/planner">
                <Button
                  variant="secondary"
                  size="lg"
                  soundEffect="blip"
                >
                  [ 📅 Launch Study Planner ]
                </Button>
              </Link>
              <button
                type="button"
                className="retro-test-sfx-btn"
                onClick={() => arcadeAudio.playCoin()}
                title="Test 8-bit dial-up chime!"
              >
                <RetroFloppy size={14} color="#000080" />
                <span>Test Audio (Chime)</span>
              </button>
            </div>

            <div className="hero-social-proof">
              <div className="retro-specs-strip">
                <span className="spec-badge">RAM: 64MB OK</span>
                <span className="spec-badge">STORAGE: LOCAL NVRAM</span>
                <span className="spec-badge">GPA GOAL: 4.0 / S-RANK</span>
              </div>
              <p className="social-text">
                ✦ Used by over 12,000 engineering, medical, and liberal arts students worldwide.
              </p>
            </div>
          </div>

          {/* Hero Windows 98 Desktop Window */}
          <div className="hero-visual">
            <div className="retro-window-frame">
              {/* Window Title Bar */}
              <div className="window-titlebar">
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <RetroComputer size={14} />
                  <span>C:\STUDY\DESKTOP.EXE — [Active User Session]</span>
                </div>
                <div className="window-controls">
                  <span className="window-btn">_</span>
                  <span className="window-btn">□</span>
                  <span className="window-btn">✕</span>
                </div>
              </div>

              {/* Window Content */}
              <div className="retro-window-body">
                <div
                  className="preview-header"
                  onClick={() => {
                    arcadeAudio.playBlip();
                    setIsProfileModalOpen(true);
                  }}
                  title="Click to Edit Student Card"
                >
                  <div className="preview-student">
                    <div className="preview-avatar">{getInitials(profile.name)}</div>
                    <div>
                      <div className="preview-name">{profile.name}</div>
                      <div className="preview-meta">{profile.institution || 'Undergraduate Scholar'} • {profile.major || 'Active Major'}</div>
                    </div>
                  </div>
                  <Badge variant="pixel">STUDENT ID</Badge>
                </div>

                {/* Desktop Program Shortcuts */}
                <div className="desktop-shortcuts-grid">
                  <Link to="/planner" className="desktop-shortcut">
                    <Calendar size={24} color="#000080" />
                    <span>PLANNER.EXE</span>
                  </Link>
                  <Link to="/summarizer" className="desktop-shortcut">
                    <FileText size={24} color="#800000" />
                    <span>NOTEPAD.BAT</span>
                  </Link>
                  <Link to="/quiz" className="desktop-shortcut">
                    <HelpCircle size={24} color="#006000" />
                    <span>TEST_CAT99.COM</span>
                  </Link>
                  <Link to="/progress" className="desktop-shortcut">
                    <TrendingUp size={24} color="#551A8B" />
                    <span>TELEMETRY.DAT</span>
                  </Link>
                </div>

                {/* Quick Readout Table */}
                <table className="retro-table" style={{ width: '100%', marginTop: '10px' }}>
                  <thead>
                    <tr>
                      <th>MODULE</th>
                      <th>STATUS</th>
                      <th>METRIC</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Spaced Intervals</td>
                      <td><span style={{ color: '#008000', fontWeight: 'bold' }}>● READY</span></td>
                      <td>25m / 5m Pomodoro</td>
                    </tr>
                    <tr>
                      <td>Notes Parser</td>
                      <td><span style={{ color: '#008000', fontWeight: 'bold' }}>● READY</span></td>
                      <td>Grounding Filter ON</td>
                    </tr>
                    <tr>
                      <td>CAT-99 Recall</td>
                      <td><span style={{ color: '#008000', fontWeight: 'bold' }}>● READY</span></td>
                      <td>Active Recall Multiplier</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Interactive Software Modules Showcase */}
      <section className="modes-section">
        <div className="container">
          <div className="section-title-wrap">
            <h2 className="retro-section-h2">INSTALLED STUDY APPLICATIONS (v2.4)</h2>
            <p className="retro-section-sub">
              Select an installed software module below to inspect its operational manual and capabilities:
            </p>
          </div>

          {/* 3D Beveled Tabs */}
          <div className="retro-tabs-bar">
            <button
              type="button"
              className={`retro-tab-btn ${activeTab === 'planner' ? 'retro-tab-active' : ''}`}
              onClick={() => {
                arcadeAudio.playBlip();
                setActiveTab('planner');
              }}
            >
              📅 PLANNER.EXE
            </button>
            <button
              type="button"
              className={`retro-tab-btn ${activeTab === 'summarizer' ? 'retro-tab-active' : ''}`}
              onClick={() => {
                arcadeAudio.playBlip();
                setActiveTab('summarizer');
              }}
            >
              📝 SUMMARIZE.BAT
            </button>
            <button
              type="button"
              className={`retro-tab-btn ${activeTab === 'quiz' ? 'retro-tab-active' : ''}`}
              onClick={() => {
                arcadeAudio.playBlip();
                setActiveTab('quiz');
              }}
            >
              ❓ QUIZ_TEST.COM
            </button>
            <button
              type="button"
              className={`retro-tab-btn ${activeTab === 'progress' ? 'retro-tab-active' : ''}`}
              onClick={() => {
                arcadeAudio.playBlip();
                setActiveTab('progress');
              }}
            >
              📈 TELEMETRY.SYS
            </button>
          </div>

          {/* Active Tab Screen */}
          <Card className="retro-tab-display">
            {activeTab === 'planner' && (
              <div className="tab-content-grid">
                <div>
                  <h3 className="tab-title">📅 SPACING &amp; FOCUS TIMETABLE ENGINE</h3>
                  <p className="tab-desc">
                    Generates an optimal, fatigue-free study schedule tailored to your exam deadline. Balances difficult core concepts with spaced review intervals so you retain maximum knowledge without all-nighters.
                  </p>
                  <ul className="tab-feature-list">
                    <li>✦ Ebbinghaus 1-3-7-14-30 day spaced repetition schedule</li>
                    <li>✦ Integrated 25:00 digital desk Pomodoro focus timer</li>
                    <li>✦ Unrealistic workload warnings if hours exceed daily capacity</li>
                    <li>✦ Task completion tracking saved directly to client NVRAM</li>
                  </ul>
                  <Link to="/planner">
                    <Button variant="primary" size="md">
                      [ Launch Study Planner Now ]
                    </Button>
                  </Link>
                </div>
                <div className="tab-preview-box">
                  <div className="window-titlebar">
                    <span>SCHEDULE_PREVIEW.TXT</span>
                  </div>
                  <pre className="ascii-preview">
{`+-----------------------------------------------+
| DATE       | TOPIC            | TIME   | STAT |
|------------+------------------+--------+------|
| 10/26/1999 | Linear Algebra   | 45 min | DONE |
| 10/28/1999 | Eigenvalues (R1) | 30 min | TODO |
| 11/02/1999 | Practice Quiz    | 25 min | TODO |
| 11/09/1999 | Final Review     | 60 min | TODO |
+-----------------------------------------------+
* STATUS: 1 OF 4 SESSIONS COMPLETED (25%)`}
                  </pre>
                </div>
              </div>
            )}

            {activeTab === 'summarizer' && (
              <div className="tab-content-grid">
                <div>
                  <h3 className="tab-title">📝 NOTEPAD LECTURE NOTES CONDENSER</h3>
                  <p className="tab-desc">
                    Paste raw lecture transcripts, messy textbook notes, or research papers. The condenser extracts core formulas, key terms with grounded definitions, and high-yield revision takeaways.
                  </p>
                  <ul className="tab-feature-list">
                    <li>✦ Strict factual grounding (zero hallucinations or made-up claims)</li>
                    <li>✦ Word count telemetry and instant markdown/text export</li>
                    <li>✦ Editable output cards with in-place correction support</li>
                    <li>✦ One-click "Warp to Quiz" forwarding pipeline</li>
                  </ul>
                  <Link to="/summarizer">
                    <Button variant="primary" size="md">
                      [ Open Notes Summarizer ]
                    </Button>
                  </Link>
                </div>
                <div className="tab-preview-box">
                  <div className="window-titlebar">
                    <span>NOTEPAD - SUMMARY.DOC</span>
                  </div>
                  <pre className="ascii-preview">
{`=================================================
DOCUMENT: MITOCHONDRIA & ATP SYNTHESIS
=================================================
[!] KEY TERM: Adenosine Triphosphate (ATP)
    Primary energy currency of the living cell.
[!] FORMULA: C6H12O6 + 6O2 -> 6CO2 + 6H2O + 38 ATP
[!] TAKEAWAY: Cristae folds maximize surface area
    for electron transport chain complexes.
=================================================`}
                  </pre>
                </div>
              </div>
            )}

            {activeTab === 'quiz' && (
              <div className="tab-content-grid">
                <div>
                  <h3 className="tab-title">❓ COMPUTER-AIDED TESTING MODULE (CAT-99)</h3>
                  <p className="tab-desc">
                    Active recall is scientifically proven to outperform passive re-reading by 300%. Test your understanding with instant question generation, immediate feedback, and detailed answer rationales.
                  </p>
                  <ul className="tab-feature-list">
                    <li>✦ Multiple choice &amp; True/False self-testing options</li>
                    <li>✦ Detailed explanations citing your uploaded notes</li>
                    <li>✦ Instant scoring report with grade calculation (S, A, B, C)</li>
                    <li>✦ Safe retry modes with shuffled choices</li>
                  </ul>
                  <Link to="/quiz">
                    <Button variant="primary" size="md">
                      [ Launch Practice Quiz ]
                    </Button>
                  </Link>
                </div>
                <div className="tab-preview-box">
                  <div className="window-titlebar">
                    <span>CAT99_TEST_TERMINAL.EXE</span>
                  </div>
                  <pre className="ascii-preview">
{`QUESTION 3 OF 5:
What causes resting membrane potential in neurons?
  (o) A. Na+/K+ ATPase pump & K+ leak channels [CORRECT]
  ( ) B. Passive diffusion of calcium ions
  ( ) C. Complete blockage of all sodium channels

* SCORE: 100% (5/5) — GRADE: S-RANK EXCELLENT`}
                  </pre>
                </div>
              </div>
            )}

            {activeTab === 'progress' && (
              <div className="tab-content-grid">
                <div>
                  <h3 className="tab-title">📈 SYSTEM TELEMETRY &amp; MASTERY RADAR</h3>
                  <p className="tab-desc">
                    Comprehensive performance tracking computed strictly from your verified study tasks and completed quizzes. Clearly distinguishes routine adherence from conceptual active recall mastery.
                  </p>
                  <ul className="tab-feature-list">
                    <li>✦ Segmented progress bars showing syllabus coverage</li>
                    <li>✦ Historical test score ledger with dates &amp; percentages</li>
                    <li>✦ Empirical accuracy curves grouped by subject</li>
                    <li>✦ Total local privacy (no telemetry transmitted over wire)</li>
                  </ul>
                  <Link to="/progress">
                    <Button variant="primary" size="md">
                      [ View Telemetry Radar ]
                    </Button>
                  </Link>
                </div>
                <div className="tab-preview-box">
                  <div className="window-titlebar">
                    <span>TELEMETRY_LOG.SYS</span>
                  </div>
                  <pre className="ascii-preview">
{`=================================================
SYSTEM DIAGNOSTICS FOR: PLAYER 1
=================================================
TASK COMPLETION: [■■■■■■■■□□] 80% (12/15)
QUIZ AVERAGE:    [■■■■■■■■■□] 92% (5 attempts)
HIGH SCORE:      100% (Active Recall Record)
SAVED NOTES:     8 condensations on disk
=================================================`}
                  </pre>
                </div>
              </div>
            )}
          </Card>
        </div>
      </section>

      {/* 3. The Science: Why Spaced Repetition Works */}
      <section className="science-section">
        <div className="container">
          <div className="retro-paper-box">
            <h2 className="retro-article-title">
              ✦ ESSENTIAL READING: THE COGNITIVE SCIENCE OF RETENTION ✦
            </h2>
            <p className="article-meta">Published by Webmaster • Reference: Ebbinghaus (1885) &amp; Roediger &amp; Karpicke (2006)</p>
            <hr className="retro-hr" />
            <p className="article-body">
              Passive cramming produces the illusion of competence: you recognize information while looking at your textbook, but within 48 hours, <strong>over 70% of non-reinforced memories are lost</strong>. StudyHUB 2000 automates the two most scientifically supported study interventions:
            </p>
            <div className="science-grid">
              <div className="science-col">
                <h4 className="science-col-title">[ 1. Distributed Practice (Spacing) ]</h4>
                <p>
                  Reviewing material at exponentially increasing intervals forces your brain to reconstruct neural pathways, dramatically lowering the decay rate on the Ebbinghaus forgetting curve.
                </p>
              </div>
              <div className="science-col">
                <h4 className="science-col-title">[ 2. Active Retrieval Practice (Testing) ]</h4>
                <p>
                  Attempting to recall answers without hints creates "desirable difficulties" that produce stronger long-term retention than three repeated reading sessions combined.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Frequently Asked Questions */}
      <section className="faq-section">
        <div className="container">
          <h2 className="retro-section-h2">FREQUENTLY ASKED QUESTIONS (FAQ)</h2>
          <div className="faq-list">
            {FAQ_DATA.map((faq, index) => (
              <div key={faq.question} className="faq-item">
                <button
                  type="button"
                  className="faq-question-btn"
                  onClick={() => toggleFaq(index)}
                  aria-expanded={openFaqIndex === index}
                >
                  <span className="faq-category">[{faq.category}]</span>
                  <span className="faq-question-text">{faq.question}</span>
                  <span className="faq-toggle-icon">
                    {openFaqIndex === index ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </span>
                </button>
                {openFaqIndex === index && (
                  <div className="faq-answer-box">
                    <p>{faq.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Profile Modal */}
      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        onProfileUpdated={(updated) => setProfile(updated)}
      />
    </div>
  );
};
