import React, { useState, useEffect, useCallback } from 'react';
import { arcadeAudio } from '../../utils/arcadeAudio';
import './StudyMascot.css';

type MascotMood = 'sleeping' | 'studying' | 'happy' | 'celebrating';

const MOTIVATIONAL_QUOTES = [
  "You're doing incredible! Every small step counts ~ ✨",
  "Don't forget to sip some water and relax your shoulders! 💧",
  "Your brain is growing new neurons right now! 🧠⚡",
  "Stay focused, scholar! I'm studying right alongside you! ₍^. .^₎",
  "You've got this! One problem at a time ~ 💖",
  "Take a deep breath. You are much smarter than you think! 🌸",
  "Pomodoro champion at work! Keep up the momentum! ⏳",
  "Late night breakthroughs make the sweetest victories! 🌙",
];

export const StudyMascot: React.FC = () => {
  const [mood, setMood] = useState<MascotMood>('studying');
  const [speech, setSpeech] = useState<string>("Hi there! I'm Mochi, your StudyHUB companion. Click me anytime for encouragement!");
  const [isBubbleOpen, setIsBubbleOpen] = useState<boolean>(true);
  const [isMinimized, setIsMinimized] = useState<boolean>(() => {
    try {
      return localStorage.getItem('studyhub_mascot_minimized') === 'true';
    } catch {
      return false;
    }
  });

  // Reaction to study events: task completed, quiz finished, etc.
  const handleDataChanged = useCallback(() => {
    setMood('celebrating');
    setIsBubbleOpen(true);
    const cheerMsgs = [
      "WOOHOO! Study milestone crushed! You are UNSTOPPABLE! 🎉",
      "Yes!! Another task completed! Look at you go, genius! ⭐",
      "Knowledge level up! Keep this amazing streak going! 🚀",
      "High five! That was brilliant focus! Proud of you! 💖",
    ];
    setSpeech(cheerMsgs[Math.floor(Math.random() * cheerMsgs.length)]);

    // Return to studying after 6 seconds
    const timer = window.setTimeout(() => {
      setMood('studying');
    }, 6000);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    window.addEventListener('studymate_data_changed', handleDataChanged);
    return () => {
      window.removeEventListener('studymate_data_changed', handleDataChanged);
    };
  }, [handleDataChanged]);

  // Gentle purr/meow sound on pet
  const playMascotSound = () => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(420, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(750, ctx.currentTime + 0.12);
      osc.frequency.exponentialRampToValueAtTime(540, ctx.currentTime + 0.28);

      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.09, ctx.currentTime + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.3);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.32);
    } catch {
      arcadeAudio.playBlip();
    }
  };

  // Petting interaction
  const handlePet = () => {
    playMascotSound();
    setMood('happy');
    setIsBubbleOpen(true);
    const quotes = [
      "Purrrrrr... You're the kindest student in the world! ₍^. .^₎ฅ",
      "Purrr... Remember I believe in you, no matter what! ✨",
      "Aww thanks for the pets! Now let's crush those notes! 🐾",
      "Purrrrrr... Brain power restored to 100%! ⚡",
    ];
    setSpeech(quotes[Math.floor(Math.random() * quotes.length)]);

    window.setTimeout(() => {
      setMood('studying');
    }, 4500);
  };

  const handleInspire = () => {
    arcadeAudio.playBlip();
    setIsBubbleOpen(true);
    setMood('studying');
    const quote = MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)];
    setSpeech(quote);
  };

  const toggleMoodSleep = () => {
    arcadeAudio.playBlip();
    if (mood === 'sleeping') {
      setMood('studying');
      setSpeech("I'm awake and ready to study with you!");
    } else {
      setMood('sleeping');
      setSpeech("Zzz... Taking a catnap while you focus! Keep going! 💤");
    }
    setIsBubbleOpen(true);
  };

  const toggleMinimize = (min: boolean) => {
    arcadeAudio.playBlip();
    setIsMinimized(min);
    try {
      localStorage.setItem('studyhub_mascot_minimized', String(min));
    } catch {}
  };

  if (isMinimized) {
    return (
      <div className="mascot-container">
        <div
          className="mascot-minimized-pill"
          onClick={() => toggleMinimize(false)}
          title="Pixel Study Companion: Mochi (Click to open)"
        >
          <span>🐾</span>
          <span>MOCHI: {mood.toUpperCase()}</span>
          <span>▲</span>
        </div>
      </div>
    );
  }

  return (
    <div className="mascot-container" aria-label="Pixel Study Mascot Companion">
      {/* Speech Bubble */}
      {isBubbleOpen && (
        <div className="mascot-speech-bubble" role="dialog" aria-live="polite">
          <div className="mascot-bubble-header">
            <span>MOCHI THE STUDY CAT</span>
            <button
              type="button"
              className="mascot-bubble-close"
              onClick={() => setIsBubbleOpen(false)}
              aria-label="Dismiss speech bubble"
            >
              ✕
            </button>
          </div>
          <div className="mascot-bubble-text">{speech}</div>
        </div>
      )}

      {/* Mascot Character & Quick Controls */}
      <div className="mascot-character-box">
        <button
          type="button"
          className="mascot-avatar-btn"
          onClick={handlePet}
          title="Click to pet Mochi!"
          aria-label="Pet Mochi the study cat"
        >
          {/* Floating mood particles */}
          {mood === 'sleeping' && <span className="mascot-particles">💤</span>}
          {mood === 'happy' && <span className="mascot-particles">💖</span>}
          {mood === 'celebrating' && <span className="mascot-particles">✨🎉</span>}

          {/* SVG Pixel-Art Cat */}
          <svg
            className="pixel-cat-svg"
            width="64"
            height="56"
            viewBox="0 0 64 56"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Cat Ears */}
            <polygon points="12,18 20,4 28,18" fill="#F4A261" stroke="#000000" strokeWidth="2" />
            <polygon points="15,16 20,8 25,16" fill="#FFB4A2" />
            <polygon points="36,18 44,4 52,18" fill="#F4A261" stroke="#000000" strokeWidth="2" />
            <polygon points="39,16 44,8 49,16" fill="#FFB4A2" />

            {/* Cat Head */}
            <rect x="10" y="14" width="44" height="30" rx="6" fill="#F4A261" stroke="#000000" strokeWidth="2" />
            {/* White Fur Chest Patch */}
            <ellipse cx="32" cy="38" rx="14" ry="10" fill="#FFF3E0" />

            {/* Cat Face Expressions based on mood */}
            {mood === 'sleeping' ? (
              // Sleeping closed eyes (- . -)
              <>
                <path d="M18 28 Q22 30 26 28" stroke="#000000" strokeWidth="2" fill="none" strokeLinecap="round" />
                <path d="M38 28 Q42 30 46 28" stroke="#000000" strokeWidth="2" fill="none" strokeLinecap="round" />
              </>
            ) : mood === 'happy' ? (
              // Joyful curved squint (^ . ^) + blush
              <>
                <path d="M18 29 Q22 25 26 29" stroke="#000000" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                <path d="M38 29 Q42 25 46 29" stroke="#000000" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                <circle cx="16" cy="33" r="3" fill="#FF85A1" />
                <circle cx="48" cy="33" r="3" fill="#FF85A1" />
              </>
            ) : mood === 'celebrating' ? (
              // Starry excited eyes (* . *)
              <>
                <circle cx="22" cy="27" r="4.5" fill="#000000" />
                <circle cx="24" cy="25" r="1.5" fill="#FFFFFF" />
                <circle cx="42" cy="27" r="4.5" fill="#000000" />
                <circle cx="44" cy="25" r="1.5" fill="#FFFFFF" />
                <circle cx="16" cy="33" r="3" fill="#FF85A1" />
                <circle cx="48" cy="33" r="3" fill="#FF85A1" />
              </>
            ) : (
              // Studying with round wire glasses
              <>
                {/* Glasses frame */}
                <circle cx="22" cy="27" r="6" stroke="#D4AF37" strokeWidth="1.8" fill="rgba(255,255,255,0.4)" />
                <circle cx="42" cy="27" r="6" stroke="#D4AF37" strokeWidth="1.8" fill="rgba(255,255,255,0.4)" />
                <line x1="28" y1="27" x2="36" y2="27" stroke="#D4AF37" strokeWidth="1.8" />
                {/* Pupils */}
                <circle cx="22" cy="27" r="2.5" fill="#000000" />
                <circle cx="42" cy="27" r="2.5" fill="#000000" />
              </>
            )}

            {/* Nose & Mouth */}
            <polygon points="30,31 34,31 32,34" fill="#E76F51" />
            <path d="M30 34 Q32 37 34 34" stroke="#000000" strokeWidth="1.5" fill="none" />

            {/* Whiskers */}
            <line x1="8" y1="28" x2="16" y2="29" stroke="#000000" strokeWidth="1.2" />
            <line x1="8" y1="33" x2="16" y2="32" stroke="#000000" strokeWidth="1.2" />
            <line x1="48" y1="29" x2="56" y2="28" stroke="#000000" strokeWidth="1.2" />
            <line x1="48" y1="32" x2="56" y2="33" stroke="#000000" strokeWidth="1.2" />

            {/* Paws */}
            <circle cx="20" cy="48" r="5" fill="#FFF3E0" stroke="#000000" strokeWidth="1.5" />
            <circle cx="44" cy="48" r="5" fill="#FFF3E0" stroke="#000000" strokeWidth="1.5" />

            {/* Mini Study Textbook when studying */}
            {mood === 'studying' && (
              <g transform="translate(24, 40)">
                <rect x="0" y="0" width="16" height="12" fill="#2A9D8F" stroke="#000000" strokeWidth="1" />
                <line x1="8" y1="0" x2="8" y2="12" stroke="#000000" strokeWidth="1" />
                <line x1="2" y1="3" x2="6" y2="3" stroke="#FFFFFF" strokeWidth="1" />
                <line x1="2" y1="6" x2="6" y2="6" stroke="#FFFFFF" strokeWidth="1" />
                <line x1="10" y1="3" x2="14" y2="3" stroke="#FFFFFF" strokeWidth="1" />
                <line x1="10" y1="6" x2="14" y2="6" stroke="#FFFFFF" strokeWidth="1" />
              </g>
            )}
          </svg>
        </button>

        {/* Small Control Bar */}
        <div className="mascot-actions-pill">
          <button
            type="button"
            className="mascot-action-btn"
            onClick={handleInspire}
            title="Ask Mochi for study inspiration"
          >
            💡 TIP
          </button>
          <button
            type="button"
            className="mascot-action-btn"
            onClick={toggleMoodSleep}
            title="Toggle Sleep / Study mode"
          >
            {mood === 'sleeping' ? '⚡ WAKE' : '💤 NAP'}
          </button>
          <button
            type="button"
            className="mascot-action-btn"
            onClick={() => toggleMinimize(true)}
            title="Minimize Mochi to corner"
          >
            _
          </button>
        </div>
      </div>
    </div>
  );
};
