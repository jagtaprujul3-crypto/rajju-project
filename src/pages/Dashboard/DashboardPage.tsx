import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  BookCheck,
  Plus,
  ArrowRight,
  FileText,
  CheckCircle,
  CheckCircle2,
  Trash2,
  ShieldCheck,
  AlertTriangle,
  User,
  Crosshair,
} from 'lucide-react';
import { StatCard } from '../../components/common/StatCard';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { SectionHeader } from '../../components/common/SectionHeader';
import { Modal } from '../../components/common/Modal';
import { EmptyState } from '../../components/common/EmptyState';
import { ProfileModal } from '../../components/common/ProfileModal';
import { RetroComputer, RetroFloppy, RetroFolder } from '../../components/common/DoodleIcons';
import { StudyGarden } from '../../components/common/StudyGarden';
import {
  getAggregatedStatistics,
  getActiveStudyTasks,
  getSavedNotes,
  getQuizHistory,
  toggleSessionCompleted,
  clearAllUserData,
  hasAnyUserData,
  getUserProfile,
} from '../../services/storageService';
import { formatDuration, formatDate } from '../../utils/formatters';
import { arcadeAudio } from '../../utils/arcadeAudio';
import type {
  StudyTask,
  StructuredSummary,
  CompletedQuizResult,
  UserAggregatedStats,
  StudentProfile,
} from '../../types';
import './DashboardPage.css';

export const DashboardPage: React.FC = () => {
  // ---------------------------------------------------------------------------
  // Central Persistent Data State (Real data only, zero hardcoded numbers)
  // ---------------------------------------------------------------------------
  const [profile, setProfile] = useState<StudentProfile>(getUserProfile);
  const [stats, setStats] = useState<UserAggregatedStats>(getAggregatedStatistics);
  const [tasks, setTasks] = useState<StudyTask[]>(getActiveStudyTasks);
  const [notes, setNotes] = useState<StructuredSummary[]>(getSavedNotes);
  const [quizHistory, setQuizHistory] = useState<CompletedQuizResult[]>(getQuizHistory);
  const [hasData, setHasData] = useState<boolean>(hasAnyUserData);

  // Filter state for tasks
  const [taskFilter, setTaskFilter] = useState<'all' | 'in_progress' | 'completed' | 'urgent'>('all');

  // Modals
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  // Sync state with storage changes across tabs & in-page updates
  const refreshAllData = useCallback(() => {
    setProfile(getUserProfile());
    setStats(getAggregatedStatistics());
    setTasks(getActiveStudyTasks());
    setNotes(getSavedNotes());
    setQuizHistory(getQuizHistory());
    setHasData(hasAnyUserData());
  }, []);

  useEffect(() => {
    const handleStorageUpdate = () => {
      refreshAllData();
    };

    window.addEventListener('studymate_data_changed', handleStorageUpdate);
    window.addEventListener('storage', handleStorageUpdate);

    return () => {
      window.removeEventListener('studymate_data_changed', handleStorageUpdate);
      window.removeEventListener('storage', handleStorageUpdate);
    };
  }, [refreshAllData]);

  // Handle task checkmark toggle with sound feedback
  const handleToggleTask = (taskId: string) => {
    const isNowDone = toggleSessionCompleted(taskId);
    if (isNowDone) {
      arcadeAudio.playVictory();
    } else {
      arcadeAudio.playBlip();
    }
    refreshAllData();
  };

  // Handle clear all data
  const handleConfirmClearData = () => {
    arcadeAudio.playGameOver();
    clearAllUserData();
    setIsClearModalOpen(false);
    refreshAllData();
  };

  const filteredTasks = tasks.filter((t) => {
    if (taskFilter === 'all') return true;
    if (taskFilter === 'in_progress') return t.status === 'in_progress' || t.status === 'todo';
    if (taskFilter === 'completed') return t.status === 'completed';
    if (taskFilter === 'urgent') return t.priority === 'urgent' || t.priority === 'high';
    return true;
  });

  return (
    <div className="dashboard-root">
      <div className="container">
        {/* Top Desktop Manager Window */}
        <div className="dashboard-header-card card">
          <div className="window-titlebar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <RetroComputer size={14} />
              <span>DESKTOP MANAGER // WORKSPACE STATUS: ONLINE [C:\STUDY\MANAGER.EXE]</span>
            </div>
            <div className="window-controls">
              <span className="window-btn">_</span>
              <span className="window-btn">□</span>
              <span className="window-btn">✕</span>
            </div>
          </div>

          <div className="dashboard-welcome-content">
            <div className="dashboard-welcome">
              <div className="welcome-tag">
                <Badge variant="pixel">
                  STUDENT: {profile.name || 'SCHOLAR'} • {profile.institution || 'ACADEMIC DISCIPLINE'}
                </Badge>
              </div>
              <h1 className="welcome-name">
                ACADEMIC WORKSPACE: {profile.name || 'SCHOLAR'}
              </h1>
              <p className="welcome-sub">
                {profile.major ? `${profile.major} • ` : ''}Real-time operational records aggregated locally from active study timetables, lecture note condensations, and CAT-99 testing records.
              </p>
              {profile.academicGoal && (
                <div className="mission-goal-chip">
                  <Crosshair size={13} />
                  <span>TARGET ACADEMIC GOAL: {profile.academicGoal}</span>
                </div>
              )}
            </div>

            <div className="dashboard-quick-actions">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  arcadeAudio.playPowerUp();
                  window.dispatchEvent(new CustomEvent('studyhub_open_certificate'));
                }}
              >
                <span>🎓</span>
                <span>[ View Diploma ]</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  arcadeAudio.playBlip();
                  setIsProfileModalOpen(true);
                }}
              >
                <User size={14} />
                <span>[ 👤 Student ID ]</span>
              </button>
              <Link to="/planner">
                <Button variant="primary" size="sm" icon={<Plus size={14} />}>
                  [ ＋ New Timetable ]
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Real Dynamic KPI Stats Grid */}
        <div className="dashboard-stats-grid">
          <StatCard
            title="ACTIVE TIMETABLES"
            value={stats.activePlansCount}
            change={stats.activePlansCount > 0 ? 'Active schedule loaded' : 'No schedule loaded'}
            changeType={stats.activePlansCount > 0 ? 'positive' : 'neutral'}
            icon={<Calendar size={20} />}
          />
          <StatCard
            title="SESSIONS DONE"
            value={`${stats.completedTasksCount} / ${stats.totalTasksCount}`}
            change={
              stats.totalTasksCount > 0
                ? `${stats.taskCompletionPercentage}% completion rate`
                : 'Zero sessions pending'
            }
            changeType={stats.taskCompletionPercentage >= 50 ? 'positive' : 'neutral'}
            icon={<CheckCircle size={20} />}
          />
          <StatCard
            title="TEST AVERAGE"
            value={stats.averageQuizScore !== null ? `${stats.averageQuizScore}%` : 'N/A'}
            change={
              stats.quizAttemptsCount > 0
                ? `${stats.quizAttemptsCount} test runs logged`
                : 'No tests attempted'
            }
            changeType={(stats.averageQuizScore ?? 0) >= 70 ? 'positive' : 'neutral'}
            icon={<BookCheck size={20} />}
          />
          <StatCard
            title="SAVED NOTES"
            value={stats.totalNotesCount}
            change={stats.totalNotesCount > 0 ? 'Archived on local disk' : 'No notes saved'}
            changeType={stats.totalNotesCount > 0 ? 'positive' : 'neutral'}
            icon={<FileText size={20} />}
          />
        </div>

        {/* 2-Column Main Workspace */}
        <div className="dashboard-main-grid">
          {/* Left Column: Scheduled Tasks */}
          <div className="dashboard-main-col">
            <Card className="tasks-card card-sunken">
              <div className="tasks-header-wrapper">
                <SectionHeader
                  title="SCHEDULED STUDY SESSIONS"
                  subtitle="Mark sessions done as you complete focus blocks to build your permanent record"
                />

                {/* Filter Pills */}
                <div className="task-filter-pills">
                  <button
                    type="button"
                    className={`filter-pill ${taskFilter === 'all' ? 'filter-pill-active' : ''}`}
                    onClick={() => {
                      arcadeAudio.playBlip();
                      setTaskFilter('all');
                    }}
                  >
                    All Tasks ({tasks.length})
                  </button>
                  <button
                    type="button"
                    className={`filter-pill ${taskFilter === 'in_progress' ? 'filter-pill-active' : ''}`}
                    onClick={() => {
                      arcadeAudio.playBlip();
                      setTaskFilter('in_progress');
                    }}
                  >
                    Active / Todo
                  </button>
                  <button
                    type="button"
                    className={`filter-pill ${taskFilter === 'completed' ? 'filter-pill-active' : ''}`}
                    onClick={() => {
                      arcadeAudio.playBlip();
                      setTaskFilter('completed');
                    }}
                  >
                    Completed ({stats.completedTasksCount})
                  </button>
                  <button
                    type="button"
                    className={`filter-pill ${taskFilter === 'urgent' ? 'filter-pill-active' : ''}`}
                    onClick={() => {
                      arcadeAudio.playBlip();
                      setTaskFilter('urgent');
                    }}
                  >
                    Urgent / High
                  </button>
                </div>
              </div>

              {/* Task List */}
              {filteredTasks.length > 0 ? (
                <div className="task-items-list">
                  {filteredTasks.map((task) => {
                    const isDone = task.status === 'completed';
                    return (
                      <div
                        key={task.id}
                        className={`task-row ${isDone ? 'task-row-completed' : ''}`}
                      >
                        <button
                          type="button"
                          className={`task-checkbox-btn ${isDone ? 'task-checked' : ''}`}
                          onClick={() => handleToggleTask(task.id)}
                          aria-label={isDone ? 'Mark task as todo' : 'Mark task as completed'}
                        >
                          {isDone ? <CheckCircle2 size={16} /> : null}
                        </button>

                        <div className="task-details">
                          <div className="task-top-meta">
                            <span className="task-subject">{task.subject}</span>
                            <Badge
                              variant={
                                task.priority === 'urgent'
                                  ? 'coral'
                                  : task.priority === 'high'
                                  ? 'amber'
                                  : task.priority === 'medium'
                                  ? 'navy'
                                  : 'outline'
                              }
                              className="task-priority-badge"
                            >
                              {task.priority}
                            </Badge>
                          </div>

                          <h4 className={`task-title ${isDone ? 'line-through' : ''}`}>
                            {task.title}
                          </h4>

                          <div className="task-bottom-meta">
                            <span className="meta-item">
                              <Clock size={12} /> {formatDuration(task.estimatedMinutes)}
                            </span>
                            {task.dueDate && (
                              <span className="meta-item">
                                <Calendar size={12} /> Due: {formatDate(task.dueDate)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : tasks.length === 0 ? (
                <EmptyState
                  icon={<Calendar size={32} />}
                  title="NO STUDY SESSIONS FOUND"
                  description="You have not created a study timetable yet. Launch the planner to generate an Ebbinghaus spaced repetition schedule."
                  actionLabel="[ ＋ Create Study Timetable ]"
                  actionIcon={<Plus size={16} />}
                  onAction={() => {
                    arcadeAudio.playPowerUp();
                    window.location.href = '/planner';
                  }}
                />
              ) : (
                <div className="empty-filtered-tasks">
                  <p>No study tasks matching the selected filter: <strong>{taskFilter}</strong></p>
                  <Button variant="outline" size="sm" onClick={() => setTaskFilter('all')}>
                    Reset Filter
                  </Button>
                </div>
              )}
            </Card>
          </div>

          {/* Right Column: Greenhouse, Deadlines, Notes, Tests */}
          <div className="dashboard-side-col">
            {/* Desktop Study Greenhouse Widget */}
            <StudyGarden />

            {/* Upcoming Deadlines Widget */}
            <Card className="side-widget-card card-sunken">
              <div className="widget-header">
                <RetroFolder size={18} color="#000080" />
                <h3 className="widget-title">C:\SCHEDULE\DEADLINES.DAT</h3>
              </div>

              {stats.upcomingDeadlines.length > 0 ? (
                <div className="deadlines-list">
                  {stats.upcomingDeadlines.map((item) => (
                    <div key={item.subject} className="deadline-row">
                      <div className="deadline-info">
                        <span className="deadline-subject">{item.subject}</span>
                        <span className="deadline-date">Exam: {formatDate(item.examDate)}</span>
                      </div>
                      <span className={`days-chip ${item.daysRemaining <= 3 ? 'days-chip-urgent' : ''}`}>
                        {item.daysRemaining === 0
                          ? 'TODAY'
                          : item.daysRemaining === 1
                          ? 'TOMORROW'
                          : `${item.daysRemaining}d REMAIN`}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="widget-empty-text">No active course deadlines recorded on local disk.</p>
              )}
            </Card>

            {/* Recent Notes Widget */}
            <Card className="side-widget-card card-sunken">
              <div className="widget-header">
                <RetroFloppy size={18} color="#000080" />
                <h3 className="widget-title">C:\STUDY\NOTES\*.DOC ({notes.length})</h3>
              </div>

              {notes.length > 0 ? (
                <div className="notes-list">
                  {notes.slice(0, 3).map((note) => (
                    <div key={note.id} className="note-preview-row">
                      <div className="note-preview-header">
                        <span className="note-subject-pill">{note.subject}</span>
                        <span className="note-word-count">{note.wordCount} words</span>
                      </div>
                      <h4 className="note-title">{note.title}</h4>
                      <p className="note-snippet">{note.overview.slice(0, 85)}...</p>
                    </div>
                  ))}
                  <Link to="/summarizer" className="widget-view-all-link">
                    <span>[ Open Lecture Summarizer ]</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              ) : (
                <div className="widget-empty-box">
                  <p className="widget-empty-text">No lecture notes saved yet.</p>
                  <Link to="/summarizer">
                    <Button variant="outline" size="sm" icon={<Plus size={14} />}>
                      Condense Notes
                    </Button>
                  </Link>
                </div>
              )}
            </Card>

            {/* Test History Widget */}
            <Card className="side-widget-card card-sunken">
              <div className="widget-header">
                <RetroComputer size={18} color="#000080" />
                <h3 className="widget-title">CAT-99 TEST LOG ({quizHistory.length})</h3>
              </div>

              {quizHistory.length > 0 ? (
                <div className="quizzes-list">
                  {quizHistory.slice(0, 3).map((item) => (
                    <div key={item.id} className="quiz-preview-row">
                      <div className="quiz-info">
                        <span className="quiz-title">{item.title}</span>
                        <span className="quiz-meta">{item.subject} • {item.date}</span>
                      </div>
                      <Badge
                        variant={
                          item.percentage >= 80
                            ? 'emerald'
                            : item.percentage >= 60
                            ? 'violet'
                            : 'amber'
                        }
                      >
                        {item.percentage}%
                      </Badge>
                    </div>
                  ))}
                  <Link to="/quiz" className="widget-view-all-link">
                    <span>[ Launch Practice Test ]</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              ) : (
                <div className="widget-empty-box">
                  <p className="widget-empty-text">No computerized test runs recorded.</p>
                  <Link to="/quiz">
                    <Button variant="outline" size="sm" icon={<Plus size={14} />}>
                      Take Test
                    </Button>
                  </Link>
                </div>
              )}
            </Card>
          </div>
        </div>

        {/* Local Storage Privacy & Data Management Footer Card */}
        <div className="dashboard-privacy-card card">
          <div className="privacy-card-left">
            <div className="privacy-icon-circle">
              <ShieldCheck size={20} color="#008000" />
            </div>
            <div>
              <h4 className="privacy-card-title">LOCAL STORAGE DISK NOTICE // ZERO TRACKING</h4>
              <p className="privacy-card-desc">
                All study analytics, task completion history, saved notes, and quiz metrics are computed and stored purely within your current browser local memory.
                No personal data, academic records, or AI keys are ever stored or sent to remote databases.
              </p>
            </div>
          </div>

          <div className="privacy-card-actions">
            {hasData && (
              <Button
                variant="outline"
                size="sm"
                icon={<Trash2 size={14} />}
                onClick={() => setIsClearModalOpen(true)}
              >
                Clear Local Storage
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Modal: Clear All Data Confirmation */}
      <Modal
        isOpen={isClearModalOpen}
        onClose={() => setIsClearModalOpen(false)}
        title="CLEAR CLIENT NVRAM REGISTRY?"
        subtitle="This action will delete all local records from this browser."
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setIsClearModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="accent"
              size="sm"
              icon={<Trash2 size={14} />}
              onClick={handleConfirmClearData}
            >
              Permanently Clear All
            </Button>
          </>
        }
      >
        <div className="clear-modal-content">
          <div className="clear-modal-warning">
            <AlertTriangle size={24} color="#CC0000" />
            <div>
              <p className="clear-warning-text">
                Are you sure you want to delete all saved data? This will immediately remove:
              </p>
              <ul className="clear-warning-list">
                <li>Active study plan schedule and subject configurations</li>
                <li>All daily task completion checkmarks</li>
                <li>All saved lecture notes and generated AI summaries</li>
                <li>All quiz evaluation results and mastery statistics</li>
              </ul>
              <p className="clear-warning-sub">
                Your Progress and Dashboard analytics will reset immediately. This action cannot be undone.
              </p>
            </div>
          </div>
        </div>
      </Modal>

      {/* Profile Modal */}
      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        onProfileUpdated={(updated) => setProfile(updated)}
      />
    </div>
  );
};
