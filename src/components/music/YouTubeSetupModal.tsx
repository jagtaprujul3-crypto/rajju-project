import React, { useState, useEffect } from 'react';
import { X, Key, CheckCircle, AlertCircle, ExternalLink } from 'lucide-react';
import {
  getStoredApiKey,
  setStoredApiKey,
  clearStoredApiKey,
  checkYouTubeApiStatus,
} from '../../services/youtubeService';
import type { YouTubeApiConfigStatus } from '../../types/youtube';
import './YouTubeSetupModal.css';

interface YouTubeSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved?: () => void;
}

export const YouTubeSetupModal: React.FC<YouTubeSetupModalProps> = ({
  isOpen,
  onClose,
  onSaved,
}) => {
  const [keyInput, setKeyInput] = useState<string>('');
  const [status, setStatus] = useState<YouTubeApiConfigStatus>({
    configured: false,
    source: 'missing',
  });
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setKeyInput(getStoredApiKey());
      checkYouTubeApiStatus().then(setStatus);
      setMessage(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (keyInput.trim()) {
      setStoredApiKey(keyInput.trim());
      setMessage('API key saved successfully!');
    } else {
      clearStoredApiKey();
      setMessage('Custom API key removed.');
    }

    const updated = await checkYouTubeApiStatus();
    setStatus(updated);
    if (onSaved) onSaved();

    setTimeout(() => {
      onClose();
    }, 1200);
  };

  return (
    <div className="yt-setup-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="yt-setup-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="yt-setup-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Key size={16} color="#FF0000" />
            <span>YouTube Data API v3 Setup Guide</span>
          </div>
          <button type="button" className="pl-modal-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="yt-setup-body">
          {/* Status Box */}
          <div className={`yt-setup-status-box ${status.configured ? 'active' : 'inactive'}`}>
            {status.configured ? (
              <>
                <CheckCircle size={16} />
                <span>
                  API is Active ({status.source === 'server_env' ? 'Server .env' : 'Custom Client Key'}
                  {status.maskedKey ? ` · ${status.maskedKey}` : ''})
                </span>
              </>
            ) : (
              <>
                <AlertCircle size={16} />
                <span>No API Key detected. Search requests require a free YouTube Data API key.</span>
              </>
            )}
          </div>

          {message && (
            <div style={{ color: '#4CAF50', fontSize: '12px', fontWeight: 'bold' }}>
              ✓ {message}
            </div>
          )}

          {/* Quick Guide */}
          <div className="yt-setup-steps-list">
            <strong>How to get your free YouTube Data API v3 key in 2 minutes:</strong>
            <ol>
              <li>
                Open the{' '}
                <a
                  href="https://console.cloud.google.com/apis/library/youtube.googleapis.com"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Google Cloud Console — YouTube Data API v3 <ExternalLink size={11} style={{ display: 'inline' }} />
                </a>.
              </li>
              <li>Create a new project or select an existing one, then click <strong>"ENABLE"</strong>.</li>
              <li>Navigate to <strong>"Credentials"</strong> in the left sidebar and click <strong>"+ CREATE CREDENTIALS" &gt; "API Key"</strong>.</li>
              <li>(Recommended) Restrict the key to <em>"YouTube Data API v3"</em>.</li>
              <li>Paste the key below, or set <code>YOUTUBE_API_KEY=your_key</code> in your project's <code>.env</code> file.</li>
            </ol>
          </div>

          {/* Key Input Form */}
          <form id="yt-setup-form" onSubmit={handleSave} className="yt-setup-input-group">
            <label className="yt-setup-label" htmlFor="yt-key-input">
              Enter YouTube Data API Key:
            </label>
            <input
              id="yt-key-input"
              type="password"
              className="yt-setup-input"
              placeholder="AIzaSy..."
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
            />
            <span style={{ fontSize: '11px', color: '#8E8E9E' }}>
              Keys stored locally in your browser are never shared. You can also paste direct YouTube video URLs or IDs to play without searching!
            </span>
          </form>
        </div>

        <div className="yt-setup-footer">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="submit"
            form="yt-setup-form"
            className="btn btn-primary btn-sm"
          >
            Save &amp; Test Key
          </button>
        </div>
      </div>
    </div>
  );
};
