import React from 'react';

interface WelcomeProps {
  onNavigate: (page: string) => void;
}

const Welcome = ({ onNavigate }: WelcomeProps) => {
  return (
    <div className="min-h-screen p-6 sm:p-8 w-full">
      <div className="max-w-md mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-3xl font-heading font-bold text-text-primary">Fen Bilimleri Dünyası</h1>
          <p className="text-md font-body text-text-secondary mt-2">6. SINIF</p>
        </header>
        <main className="space-y-4">
          {/* Unit 1 */}
          <div
            onClick={() => onNavigate('moduleSelection')}
            className="bg-card-bg p-5 rounded-xl shadow-sm hover:shadow-lg transition-shadow duration-300 cursor-pointer"
          >
            <div className="flex items-center space-x-4">
              <div className="flex-shrink-0 w-16 h-16 rounded-lg bg-[#E6F4EA] flex items-center justify-center">
                <span className="material-symbols-outlined text-[#3C8A53]" style={{ fontSize: '36px', fontVariationSettings: "'FILL' 0, 'wght' 300" }}>public</span>
              </div>
              <div className="flex-1">
                <h2 className="font-heading text-sm uppercase tracking-wider text-unit-text-green">Ünite 1: GÜNEŞ SİSTEMİ VE TUTULMALAR</h2>
                <p className="font-body text-unit-text-desc text-sm mt-1">Güneş Sistemi, Güneş ve Ay Tutulmaları...</p>
              </div>
              <span className="material-symbols-outlined text-icon-tan">chevron_right</span>
            </div>
          </div>

          {/* Unit 2 */}
          <div
            onClick={() => onNavigate('moduleSelection2')}
            className="bg-card-bg p-5 rounded-xl shadow-sm hover:shadow-lg transition-shadow duration-300 cursor-pointer"
          >
            <div className="flex items-center space-x-4">
              <div className="flex-shrink-0 w-16 h-16 rounded-lg bg-[#E6E8FA] flex items-center justify-center">
                <span className="material-symbols-outlined text-[#4D55B1]" style={{ fontSize: '36px', fontVariationSettings: "'FILL' 0, 'wght' 300" }}>rocket_launch</span>
              </div>
              <div className="flex-1">
                <h2 className="font-heading text-sm uppercase tracking-wider text-unit-text-green">Ünite 2: Kuvvetin Etkisinde Hareket</h2>
                <p className="font-body text-unit-text-desc text-sm mt-1">Bileşke Kuvvet, Sabit Süratli ve Sabit Hızlı Hareket...</p>
              </div>
              <span className="material-symbols-outlined text-icon-tan">chevron_right</span>
            </div>
          </div>

          {/* Unit 3 */}
          <div
            onClick={() => onNavigate('moduleSelection3')}
            className="bg-card-bg p-5 rounded-xl shadow-sm hover:shadow-lg transition-shadow duration-300 cursor-pointer"
          >
            <div className="flex items-center space-x-4">
              <div className="flex-shrink-0 w-16 h-16 rounded-lg bg-[#F8E7E5] flex items-center justify-center">
                <span className="material-symbols-outlined text-[#B95C50]" style={{ fontSize: '36px', fontVariationSettings: "'FILL' 0, 'wght' 300" }}>grass</span>
              </div>
              <div className="flex-1">
                <h2 className="font-heading text-sm uppercase tracking-wider text-unit-text-green">Ünite 3: Canlılarda Sistemler</h2>
                <p className="font-body text-unit-text-desc text-sm mt-1">Bitki ve Hayvanlarda Üreme, Büyüme ve Gelişme, Denetleyici ve Düzenleyici Sistemler...</p>
              </div>
              <span className="material-symbols-outlined text-icon-tan">chevron_right</span>
            </div>
          </div>

          {/* Unit 4 */}
          <div
            onClick={() => onNavigate('moduleSelection4')}
            className="bg-card-bg p-5 rounded-xl shadow-sm hover:shadow-lg transition-shadow duration-300 cursor-pointer"
          >
            <div className="flex items-center space-x-4">
              <div className="flex-shrink-0 w-16 h-16 rounded-lg bg-[#FBEFDB] flex items-center justify-center">
                <span className="material-symbols-outlined text-[#C5932B]" style={{ fontSize: '36px', fontVariationSettings: "'FILL' 0, 'wght' 300" }}>emoji_objects</span>
              </div>
              <div className="flex-1">
                <h2 className="font-heading text-sm uppercase tracking-wider text-unit-text-green">Ünite 4: Işığın Yansıması ve Renkler</h2>
                <p className="font-body text-unit-text-desc text-sm mt-1">Işığın Yansıması, Aynalar ve Işığın Soğurulması...</p>
              </div>
              <span className="material-symbols-outlined text-icon-tan">chevron_right</span>
            </div>
          </div>



          {/* Games */}
          <div
            onClick={() => onNavigate('gameSelection')}
            className="bg-card-bg p-5 rounded-xl shadow-sm hover:shadow-lg transition-shadow duration-300 cursor-pointer"
          >
            <div className="flex items-center space-x-4">
              <div className="flex-shrink-0 w-16 h-16 rounded-lg bg-[#E0F3FA] flex items-center justify-center">
                <span className="material-symbols-outlined text-[#308BAB]" style={{ fontSize: '36px', fontVariationSettings: "'FILL' 0, 'wght' 300" }}>sports_esports</span>
              </div>
              <div className="flex-1">
                <h2 className="font-heading text-sm uppercase tracking-wider text-accent-green">OYUN ZAMANI</h2>
                <p className="font-body text-unit-text-desc text-sm mt-1">Eğlenceli ve öğretici matematik oyunları.</p>
              </div>
              <span className="material-symbols-outlined text-icon-tan">chevron_right</span>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Welcome;