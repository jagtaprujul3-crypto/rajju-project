import React, { useState, useEffect, useCallback } from 'react';
import {
  getCompletedSessionIds,
  getSavedNotes,
  getQuizHistory,
} from '../../services/storageService';
import { arcadeAudio } from '../../utils/arcadeAudio';
import './StudyGarden.css';

export interface GardenStats {
  completedTasks: number;
  savedNotes: number;
  quizzesTaken: number;
  waterPoints: number;
  totalScore: number;
  stage: number;
}

export const StudyGarden: React.FC = () => {
  const [watering, setWatering] = useState<boolean>(false);
  const [gardenStats, setGardenStats] = useState<GardenStats>(() => calculateStats());

  function calculateStats(): GardenStats {
    const tasks = getCompletedSessionIds().length;
    const notes = getSavedNotes().length;
    const quizzes = getQuizHistory().length;

    let water = 0;
    try {
      const savedWater = localStorage.getItem('studyhub_garden_water');
      if (savedWater) water = parseInt(savedWater, 10) || 0;
    } catch {}

    const total = tasks * 4 + notes * 3 + quizzes * 5 + water;

    let stage = 1;
    if (total >= 60) stage = 5;
    else if (total >= 35) stage = 4;
    else if (total >= 18) stage = 3;
    else if (total >= 6) stage = 2;

    return {
      completedTasks: tasks,
      savedNotes: notes,
      quizzesTaken: quizzes,
      waterPoints: water,
      totalScore: total,
      stage,
    };
  }

  const syncGarden = useCallback(() => {
    setGardenStats(calculateStats());
  }, []);

  useEffect(() => {
    window.addEventListener('studymate_data_changed', syncGarden);
    window.addEventListener('storage', syncGarden);
    return () => {
      window.removeEventListener('studymate_data_changed', syncGarden);
      window.removeEventListener('storage', syncGarden);
    };
  }, [syncGarden]);

  const handleWater = () => {
    arcadeAudio.playBlip();
    setWatering(true);

    try {
      const newWater = gardenStats.waterPoints + 2;
      localStorage.setItem('studyhub_garden_water', String(newWater));
    } catch {}

    setTimeout(() => {
      setWatering(false);
      setGardenStats(calculateStats());
    }, 700);
  };

  const getStageInfo = (stage: number) => {
    switch (stage) {
      case 1:
        return {
          title: 'Dormant Study Seedling',
          description: 'Waiting for your first study session & daily water!',
          progressPct: Math.min(100, Math.round((gardenStats.totalScore / 6) * 100)),
          nextGoal: 'Reach 6 knowledge points to sprout leaves',
        };
      case 2:
        return {
          title: 'Baby Knowledge Sprout 🌱',
          description: 'Fresh leaves pushing through! Your study habit is growing!',
          progressPct: Math.min(100, Math.round(((gardenStats.totalScore - 6) / 12) * 100)),
          nextGoal: 'Reach 18 points for lush fern growth',
        };
      case 3:
        return {
          title: 'Lush Academic Fern 🌿',
          description: 'Vibrant and sturdy foliage fueled by consistent focus!',
          progressPct: Math.min(100, Math.round(((gardenStats.totalScore - 18) / 17) * 100)),
          nextGoal: 'Reach 35 points to produce a flower bud',
        };
      case 4:
        return {
          title: 'Budding Scholar Sakura 🌸',
          description: 'A beautiful flower bud about to open! Outstanding diligence!',
          progressPct: Math.min(100, Math.round(((gardenStats.totalScore - 35) / 25) * 100)),
          nextGoal: 'Reach 60 points for the Golden Scholar Blossom',
        };
      case 5:
      default:
        return {
          title: 'Golden Scholar Lotus 🌺✨',
          description: 'Magnificent golden blossom! Highest tier of intellectual bloom!',
          progressPct: 100,
          nextGoal: 'Max tier unlocked! You are a master scholar!',
        };
    }
  };

  const currentInfo = getStageInfo(gardenStats.stage);

  return (
    <div className="study-garden-card" aria-label="Pixel Study Garden Desktop Widget">
      {/* Retro Header */}
      <div className="garden-header">
        <div className="garden-header-title">
          <span>🌿</span>
          <span>STUDY GREENHOUSE • TIER {gardenStats.stage}/5</span>
        </div>
        <span className="garden-header-badge">
          {gardenStats.totalScore} PTS
        </span>
      </div>

      <div className="garden-body">
        {/* Terrarium Scene */}
        <div className="garden-terrarium">
          <div className="garden-sunbeam" title="Study Sunshine">☀️</div>

          {watering && <div className="watering-effect">💧 💧 💧</div>}

          <div className="garden-plant-stage">
            {/* SVG Visualizations of Plant Growth Stages */}
            {gardenStats.stage === 1 && (
              // Stage 1: Seed in Terracotta Pot
              <svg className="plant-svg" width="90" height="90" viewBox="0 0 90 90">
                {/* Terracotta Pot */}
                <polygon points="25,50 65,50 58,82 32,82" fill="#C05A3E" stroke="#000000" strokeWidth="2" />
                <rect x="22" y="44" width="46" height="8" rx="2" fill="#D97457" stroke="#000000" strokeWidth="2" />
                {/* Soil */}
                <ellipse cx="45" cy="46" rx="20" ry="4" fill="#3D2817" />
                {/* Tiny Seed */}
                <ellipse cx="45" cy="45" rx="3" ry="4" fill="#8D5524" stroke="#000000" strokeWidth="1" />
                <circle cx="45" cy="44" r="1" fill="#76BA1B" />
              </svg>
            )}

            {gardenStats.stage === 2 && (
              // Stage 2: Sprout with 2 leaves
              <svg className="plant-svg" width="90" height="90" viewBox="0 0 90 90">
                <polygon points="25,50 65,50 58,82 32,82" fill="#C05A3E" stroke="#000000" strokeWidth="2" />
                <rect x="22" y="44" width="46" height="8" rx="2" fill="#D97457" stroke="#000000" strokeWidth="2" />
                <ellipse cx="45" cy="46" rx="20" ry="4" fill="#3D2817" />
                {/* Sprout Stem */}
                <line x1="45" y1="46" x2="45" y2="28" stroke="#4CAF50" strokeWidth="3" strokeLinecap="round" />
                {/* Left Leaf */}
                <path d="M45 32 Q32 25 35 34 Q40 37 45 34" fill="#66BB6A" stroke="#000000" strokeWidth="1.5" />
                {/* Right Leaf with Dewdrop */}
                <path d="M45 28 Q58 20 55 30 Q50 33 45 30" fill="#81C784" stroke="#000000" strokeWidth="1.5" />
                <circle cx="53" cy="27" r="1.5" fill="#E0F7FA" />
              </svg>
            )}

            {gardenStats.stage === 3 && (
              // Stage 3: Lush Fern
              <svg className="plant-svg" width="90" height="90" viewBox="0 0 90 90">
                <polygon points="25,50 65,50 58,82 32,82" fill="#C05A3E" stroke="#000000" strokeWidth="2" />
                <rect x="22" y="44" width="46" height="8" rx="2" fill="#D97457" stroke="#000000" strokeWidth="2" />
                <ellipse cx="45" cy="46" rx="20" ry="4" fill="#3D2817" />
                {/* Central Stem */}
                <line x1="45" y1="46" x2="45" y2="18" stroke="#2E7D32" strokeWidth="3.5" strokeLinecap="round" />
                {/* Layered Fern Foliage */}
                <path d="M45 38 Q25 32 30 42 Q40 44 45 40" fill="#43A047" stroke="#000000" strokeWidth="1.5" />
                <path d="M45 36 Q65 30 60 40 Q50 42 45 38" fill="#4CAF50" stroke="#000000" strokeWidth="1.5" />
                <path d="M45 26 Q24 16 32 28 Q40 28 45 28" fill="#66BB6A" stroke="#000000" strokeWidth="1.5" />
                <path d="M45 24 Q66 14 58 26 Q50 26 45 26" fill="#81C784" stroke="#000000" strokeWidth="1.5" />
                {/* Top shoot */}
                <circle cx="45" cy="18" r="3.5" fill="#A5D6A7" stroke="#000000" strokeWidth="1" />
              </svg>
            )}

            {gardenStats.stage === 4 && (
              // Stage 4: Budding Sakura
              <svg className="plant-svg" width="90" height="90" viewBox="0 0 90 90">
                <polygon points="25,50 65,50 58,82 32,82" fill="#C05A3E" stroke="#000000" strokeWidth="2" />
                <rect x="22" y="44" width="46" height="8" rx="2" fill="#D97457" stroke="#000000" strokeWidth="2" />
                <ellipse cx="45" cy="46" rx="20" ry="4" fill="#3D2817" />
                <line x1="45" y1="46" x2="45" y2="18" stroke="#2E7D32" strokeWidth="3.5" strokeLinecap="round" />
                <path d="M45 34 Q24 24 32 36 Q40 38 45 36" fill="#43A047" stroke="#000000" strokeWidth="1.5" />
                <path d="M45 32 Q66 22 58 34 Q50 36 45 34" fill="#66BB6A" stroke="#000000" strokeWidth="1.5" />
                {/* Sakura Flower Bud */}
                <circle cx="45" cy="16" r="8" fill="#FF80AB" stroke="#000000" strokeWidth="1.5" />
                <circle cx="45" cy="16" r="5" fill="#FF4081" />
                <ellipse cx="42" cy="14" rx="2" ry="3" fill="#FFE4E8" />
              </svg>
            )}

            {gardenStats.stage === 5 && (
              // Stage 5: Radiant Golden Scholar Bloom
              <svg className="plant-svg" width="95" height="95" viewBox="0 0 95 95">
                <polygon points="27,55 67,55 60,86 34,86" fill="#C05A3E" stroke="#000000" strokeWidth="2" />
                <rect x="24" y="49" width="46" height="8" rx="2" fill="#D97457" stroke="#000000" strokeWidth="2" />
                <ellipse cx="47" cy="51" rx="20" ry="4" fill="#3D2817" />
                <line x1="47" y1="51" x2="47" y2="24" stroke="#2E7D32" strokeWidth="4" strokeLinecap="round" />
                <path d="M47 38 Q22 28 32 42 Q42 44 47 40" fill="#43A047" stroke="#000000" strokeWidth="1.5" />
                <path d="M47 36 Q72 26 62 40 Q52 42 47 38" fill="#66BB6A" stroke="#000000" strokeWidth="1.5" />
                {/* Radiant Golden Flower Petals */}
                <circle cx="47" cy="16" r="7" fill="#FFD700" stroke="#B8860B" strokeWidth="1.5" />
                <circle cx="36" cy="16" r="6" fill="#FFA000" stroke="#000000" strokeWidth="1" />
                <circle cx="58" cy="16" r="6" fill="#FFA000" stroke="#000000" strokeWidth="1" />
                <circle cx="47" cy="6" r="6" fill="#FFA000" stroke="#000000" strokeWidth="1" />
                <circle cx="47" cy="26" r="6" fill="#FFA000" stroke="#000000" strokeWidth="1" />
                <circle cx="47" cy="16" r="4" fill="#FFF9C4" />
                {/* Sparkle Rays */}
                <circle cx="28" cy="8" r="2" fill="#FFFF00" />
                <circle cx="68" cy="8" r="2" fill="#FFFF00" />
                <circle cx="72" cy="26" r="1.5" fill="#FFFF00" />
              </svg>
            )}

            <div className="garden-plant-name">{currentInfo.title}</div>
            <div className="garden-plant-status">{currentInfo.description}</div>
          </div>
        </div>

        {/* Growth Meter */}
        <div className="garden-progress-box">
          <div className="garden-progress-label-row">
            <span>GROWTH PROGRESS:</span>
            <span>{currentInfo.progressPct}%</span>
          </div>
          <div className="garden-meter-track">
            <div
              className="garden-meter-fill"
              style={{ width: `${currentInfo.progressPct}%` }}
            />
          </div>
          <div style={{ fontSize: '10px', color: '#555555', marginTop: '2px' }}>
            {currentInfo.nextGoal}
          </div>
        </div>

        {/* Interactive Buttons */}
        <div className="garden-actions-row">
          <button
            type="button"
            className="garden-action-btn"
            onClick={handleWater}
            title="Give your plant water (+2 Growth Points)"
          >
            <span>💧</span>
            <span>WATER PLANT (+2 PTS)</span>
          </button>
        </div>

        {/* Botanical Badges Trophy Cabinet */}
        <div>
          <div style={{ fontFamily: 'var(--font-arcade)', fontSize: '8px', marginBottom: '4px', color: '#1B4D1E' }}>
            ★ BOTANICAL TROPHY SHELF ★
          </div>
          <div className="garden-trophy-shelf">
            <div className={`trophy-badge-slot ${gardenStats.totalScore >= 0 ? '' : 'badge-locked'}`}>
              <span className="trophy-icon">🌰</span>
              <span className="trophy-title">Seedling</span>
            </div>
            <div className={`trophy-badge-slot ${gardenStats.completedTasks >= 1 ? '' : 'badge-locked'}`}>
              <span className="trophy-icon">🌱</span>
              <span className="trophy-title">First Sprout</span>
            </div>
            <div className={`trophy-badge-slot ${gardenStats.completedTasks >= 3 ? '' : 'badge-locked'}`}>
              <span className="trophy-icon">🌿</span>
              <span className="trophy-title">Focus Fern</span>
            </div>
            <div className={`trophy-badge-slot ${gardenStats.quizzesTaken >= 1 ? '' : 'badge-locked'}`}>
              <span className="trophy-icon">🌸</span>
              <span className="trophy-title">Sakura Quiz</span>
            </div>
            <div className={`trophy-badge-slot ${gardenStats.stage >= 5 ? '' : 'badge-locked'}`}>
              <span className="trophy-icon">🌺</span>
              <span className="trophy-title">Gold Master</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
