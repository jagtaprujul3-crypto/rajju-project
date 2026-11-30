import React, { useState, useEffect } from 'react';
import { getUserProfile } from '../../services/storageService';
import { arcadeAudio } from '../../utils/arcadeAudio';
import './CertificateModal.css';

interface CertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultName?: string;
}

const HONORS_LIST = [
  'Summa Cum Laude in Academic Diligence',
  'Grand Champion of Focus & Consistency',
  'Master Scholar of Late-Night Breakthroughs',
  'Honorary Doctor of Relentless Dedication',
  'Distinguished Laureate of StudyHUB Academy',
];

export const CertificateModal: React.FC<CertificateModalProps> = ({
  isOpen,
  onClose,
  defaultName,
}) => {
  const [studentName, setStudentName] = useState<string>(() => {
    return defaultName || getUserProfile().name || 'Distinguished Scholar';
  });
  const [selectedHonor, setSelectedHonor] = useState<string>(HONORS_LIST[0]);
  const [dateStr] = useState<string>(() => {
    return new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  });
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    if (defaultName) {
      setStudentName(defaultName);
    } else {
      setStudentName(getUserProfile().name || 'Distinguished Scholar');
    }
  }, [defaultName, isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handlePrint = () => {
    arcadeAudio.playPowerUp();
    window.print();
  };

  const handleCopyText = async () => {
    arcadeAudio.playBlip();
    const certText = `
═════════════════════════════════════════════════════════════════
         STUDYHUB ACADEMY OF ADVANCED KNOWLEDGE
             Established 1999 • Cyber-Campus
═════════════════════════════════════════════════════════════════

This is to certify that:
                ★ ${studentName.toUpperCase()} ★

has demonstrated extraordinary brilliance, relentless focus,
and unwavering academic dedication, and is hereby awarded the distinction of:

         "${selectedHonor.toUpperCase()}"

Conferred on: ${dateStr}
Presiding Officers:
- Prof. Pixel (Dean of Exploration)
- Dr. Mochi (Chancellor of Morale)
═════════════════════════════════════════════════════════════════
    `.trim();

    try {
      await navigator.clipboard.writeText(certText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div
      className="cert-modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Academic Diploma Certificate"
    >
      <div className="cert-window" onClick={(e) => e.stopPropagation()}>
        {/* Titlebar */}
        <div className="cert-window-titlebar">
          <span>🎓 Academic Diploma — [Certificate of Brilliance.doc]</span>
          <button
            type="button"
            className="cert-titlebar-btn"
            onClick={onClose}
            aria-label="Close diploma window"
          >
            ✕
          </button>
        </div>

        <div className="cert-window-body">
          {/* Customization Toolbar */}
          <div className="cert-toolbar">
            <div className="cert-field-group">
              <label className="cert-field-label" htmlFor="cert-name-input">
                RECIPIENT SCHOLAR NAME:
              </label>
              <input
                id="cert-name-input"
                type="text"
                className="cert-input"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Student Name"
              />
            </div>
            <div className="cert-field-group">
              <label className="cert-field-label" htmlFor="cert-honor-select">
                HONORARY DISTINCTION:
              </label>
              <select
                id="cert-honor-select"
                className="cert-select"
                value={selectedHonor}
                onChange={(e) => setSelectedHonor(e.target.value)}
              >
                {HONORS_LIST.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Authentic Printable Vintage Diploma Sheet */}
          <div className="cert-sheet">
            <div className="cert-corner-tl" />
            <div className="cert-corner-tr" />
            <div className="cert-corner-bl" />
            <div className="cert-corner-br" />

            <div className="cert-header-icon">🏛️</div>
            <div className="cert-academy-title">StudyHUB Academy of Science & Arts</div>
            <div className="cert-academy-subtitle">
              FOUNDED IN THE GLORY OF THE RETRO WEB • CLASS OF 1999–2026
            </div>

            <div className="cert-ornament-divider">✦ ❖ ✦ ❖ ✦</div>

            <div className="cert-award-declaration">This is to solemnly certify that</div>

            <div className="cert-recipient-name">{studentName || 'Distinguished Scholar'}</div>

            <div className="cert-body-text">
              has demonstrated supreme diligence, intellectual curiosity, and remarkable
              focus across all scholarly disciplines at StudyHUB Academy. In recognition of
              this exemplary performance, the faculty proudly confers the title of:
            </div>

            <div className="cert-honor-title">"{selectedHonor}"</div>

            <div className="cert-ornament-divider">════════ ❖ ════════</div>

            {/* Footer Signatures and Gold Seal */}
            <div className="cert-footer-row">
              <div className="cert-signature-box">
                <div className="cert-signature-line">Prof. Pixel</div>
                <div className="cert-signature-title">Dean of Studies</div>
              </div>

              {/* Gold Embossed Seal Vector */}
              <div className="cert-seal" title="Official Seal of Excellence">
                <svg viewBox="0 0 100 100" width="68" height="68">
                  {/* Seal Ribbons */}
                  <polygon points="40,65 32,96 50,85 58,96 50,65" fill="#C0392B" />
                  <polygon points="50,65 42,96 60,85 68,96 60,65" fill="#962D22" />
                  {/* Outer Serrated Gold Badge */}
                  <circle cx="50" cy="50" r="38" fill="#F1C40F" stroke="#D4AC0D" strokeWidth="2" />
                  <circle cx="50" cy="50" r="32" fill="#F39C12" stroke="#B7950B" strokeWidth="1" strokeDasharray="3 2" />
                  <circle cx="50" cy="50" r="26" fill="#F1C40F" />
                  {/* Star */}
                  <polygon points="50,33 54,43 64,43 56,49 59,59 50,53 41,59 44,49 36,43 46,43" fill="#B7950B" />
                </svg>
              </div>

              <div className="cert-signature-box">
                <div className="cert-signature-line">{dateStr}</div>
                <div className="cert-signature-title">Date of Conferral</div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="cert-actions-bar">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleCopyText}
            >
              {copied ? '✓ Copied to Clipboard!' : '📋 Copy Text'}
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handlePrint}
            >
              🖨️ Print / Save PDF
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onClose}
            >
              ✕ Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
