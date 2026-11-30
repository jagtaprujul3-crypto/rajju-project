import React, { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from '../components/navigation/Navbar';
import { Footer } from '../components/navigation/Footer';
import { WinampPlayer } from '../components/common/WinampPlayer';
import { StudyMascot } from '../components/common/StudyMascot';
import { CertificateModal } from '../components/common/CertificateModal';
import { YouTubePlayerProvider, useYouTubePlayer } from '../context/YouTubePlayerContext';
import { YouTubeTheaterModal } from '../components/music/YouTubeTheaterModal';
import { PlaylistModal } from '../components/music/PlaylistModal';
import { getSavedTheme, applyTheme } from '../utils/themeManager';
import './RootLayout.css';

const GlobalYouTubeComponents: React.FC = () => {
  const { currentVideo } = useYouTubePlayer();
  const [isPlaylistModalOpen, setIsPlaylistModalOpen] = useState(false);

  return (
    <>
      <YouTubeTheaterModal onOpenPlaylistModal={() => setIsPlaylistModalOpen(true)} />
      <PlaylistModal
        isOpen={isPlaylistModalOpen}
        onClose={() => setIsPlaylistModalOpen(false)}
        video={currentVideo}
      />
    </>
  );
};

export const RootLayout: React.FC = () => {
  const { pathname } = useLocation();
  const [isCertOpen, setIsCertOpen] = useState<boolean>(false);

  // Initialize theme on mount
  useEffect(() => {
    const saved = getSavedTheme();
    applyTheme(saved);
  }, []);

  // Listen for global certificate open events
  useEffect(() => {
    const openCertHandler = () => setIsCertOpen(true);
    window.addEventListener('studyhub_open_certificate', openCertHandler);
    return () => {
      window.removeEventListener('studyhub_open_certificate', openCertHandler);
    };
  }, []);

  // Scroll smoothly to top on route navigation
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);

  return (
    <YouTubePlayerProvider>
      <div className="root-layout-wrapper">
        <Navbar />
        <main className="root-main-content">
          <Outlet />
        </main>
        <Footer />

        {/* Floating Retro Study Features */}
        <WinampPlayer />
        <StudyMascot />
        <CertificateModal
          isOpen={isCertOpen}
          onClose={() => setIsCertOpen(false)}
        />

        {/* Official YouTube Music & Video System */}
        <GlobalYouTubeComponents />
      </div>
    </YouTubePlayerProvider>
  );
};
