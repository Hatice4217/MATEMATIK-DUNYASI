import React, { useState, useEffect } from 'react';
import { getStats, ModuleStats } from './statsManager';
import { getRewards, allBadges, ModuleRewards } from './rewardManager';
import AllBadgesModal from './AllBadgesModal';
import StreakChartModal from './StreakChartModal';
import LevelIcon from './LevelIcon';


interface ModuleSelection2Props {
  onNavigate: (page: string) => void;
  onGoHome: () => void;
}

const ModuleSelection2 = ({ onNavigate, onGoHome }: ModuleSelection2Props) => {
  const questionTypes = Array.from({ length: 15 }, (_, i) => ({
    id: i + 16,
    page: `module${i + 16}`,
  }));

  const [stats, setStats] = useState<ModuleStats[]>([]);
  const [rewards, setRewards] = useState<Record<string, ModuleRewards>>({});
  const [isBadgesModalOpen, setIsBadgesModalOpen] = useState(false);
  const [selectedStatForChart, setSelectedStatForChart] = useState<ModuleStats | null>(null);
  const [visibleTooltip, setVisibleTooltip] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const loadData = () => {
    setStats(getStats().filter(s => {
      const id = parseInt(s.id.replace('module', ''));
      return id > 15 && id <= 30;
    }));
    setRewards(getRewards());
  };

  useEffect(() => {
    loadData();
    const handleStatsUpdated = () => {
      loadData();
    };
    window.addEventListener('statsUpdated', handleStatsUpdated);
    window.addEventListener('storage', handleStatsUpdated);

    return () => {
      window.removeEventListener('statsUpdated', handleStatsUpdated);
      window.removeEventListener('storage', handleStatsUpdated);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = () => {
      setVisibleTooltip(null);
    };
    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, []);

  const toggleTooltip = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setVisibleTooltip(prev => (prev === id ? null : id));
  };

  const Tooltip = ({ text, isVisible }: { text: string; isVisible: boolean }) => {
    if (!isVisible) return null;
    return (
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-max max-w-xs bg-slate-700 text-white text-xs rounded-md px-3 py-2 shadow-lg z-20 text-center whitespace-normal">
        {text}
        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-0 h-0 border-x-[6px] border-x-transparent border-t-[6px] border-t-slate-700"></div>
      </div>
    );
  };


  return (
    <>
      {isBadgesModalOpen && <AllBadgesModal onClose={() => setIsBadgesModalOpen(false)} />}
      {selectedStatForChart && (
        <StreakChartModal
          stats={selectedStatForChart}
          onClose={() => setSelectedStatForChart(null)}
        />
      )}
      <div className="min-h-screen w-full bg-background-main py-4 sm:py-6 font-body text-text-primary flex flex-col items-center">
        <div className="w-full max-w-md">
          <div className="px-4 sm:px-6">
            <button
              onClick={onGoHome}
              className="text-text-secondary hover:text-text-primary font-semibold flex items-center transition mb-6 group"
            >
              <span className="material-symbols-outlined mr-2 transform group-hover:-translate-x-1 transition-transform">arrow_back</span>
              <span>Ana Ekrana Dön</span>
            </button>

            <header className="text-center mb-8">
              <h1 className="text-3xl font-heading font-bold text-text-primary">Ünite 2</h1>
              <h2 className="text-lg text-text-secondary mt-1">Kuvvetin Etkisinde Hareket</h2>
            </header>

            <main className="grid grid-cols-3 gap-3 mb-12">
              {questionTypes.map((qt, index) => (
                <button
                  key={qt.id}
                  onClick={() => onNavigate(qt.page)}
                  className="py-3 flex items-center justify-center rounded-2xl shadow-sm hover:shadow-md transition-all transform hover:scale-105 bg-indigo-600 text-white font-bold text-lg focus:outline-none focus:ring-4 focus:ring-indigo-300"
                  aria-label={`Soru ${index + 1}`}
                >
                  Soru {index + 1}
                </button>
              ))}
            </main>
          </div>

          <section className="text-left">
            <div className="flex justify-between items-center mb-4 px-4 sm:px-6">
              <h2 className="text-xl font-bold text-text-primary font-heading">İstatistikler</h2>
              <button
                onClick={() => setIsBadgesModalOpen(true)}
                className="bg-blue-500 text-white px-4 py-2 rounded-xl hover:bg-blue-600 transition text-sm font-semibold shadow-sm"
              >
                Rozetler
              </button>
            </div>

            <div className="bg-card-bg rounded-2xl shadow-sm overflow-hidden border border-slate-100 mx-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 border-b border-slate-100">
                    <tr>
                      <th className="py-3 px-2 font-semibold text-text-secondary text-center w-12">
                        <div className="flex flex-col items-center justify-center cursor-help" onClick={(e) => toggleTooltip(e, 'soru')}>
                          <span className="material-symbols-outlined text-lg">help_outline</span>
                          <Tooltip text="Soru Numarası" isVisible={visibleTooltip === 'soru'} />
                        </div>
                      </th>
                      <th className="py-3 px-2 font-semibold text-text-secondary text-center w-12">
                        <div className="flex flex-col items-center justify-center cursor-help" onClick={(e) => toggleTooltip(e, 'deneme')}>
                          <span className="material-symbols-outlined text-lg">list</span>
                          <Tooltip text="Toplam Deneme Sayısı" isVisible={visibleTooltip === 'deneme'} />
                        </div>
                      </th>
                      <th className="py-3 px-2 font-semibold text-text-secondary text-center w-12">
                        <div className="flex flex-col items-center justify-center cursor-help" onClick={(e) => toggleTooltip(e, 'dogru')}>
                          <span className="material-symbols-outlined text-lg text-green-500">check</span>
                          <Tooltip text="Toplam Doğru Cevap Sayısı" isVisible={visibleTooltip === 'dogru'} />
                        </div>
                      </th>
                      <th className="py-3 px-2 font-semibold text-text-secondary text-center w-12">
                        <div className="flex flex-col items-center justify-center cursor-help" onClick={(e) => toggleTooltip(e, 'hata')}>
                          <span className="material-symbols-outlined text-lg text-red-500">close</span>
                          <Tooltip text="Toplam Hata Sayısı" isVisible={visibleTooltip === 'hata'} />
                        </div>
                      </th>
                      <th className="py-3 px-2 font-semibold text-text-secondary text-center w-16">
                        <div className="flex flex-col items-center justify-center cursor-help" onClick={(e) => toggleTooltip(e, 'basari')}>
                          <span className="material-symbols-outlined text-lg">percent</span>
                          <Tooltip text="Doğru Cevap Yüzdesi" isVisible={visibleTooltip === 'basari'} />
                        </div>
                      </th>
                      <th className="py-3 px-2 font-semibold text-text-secondary text-center w-12">
                        <div className="flex flex-col items-center justify-center cursor-help" onClick={(e) => toggleTooltip(e, 'seviye')}>
                          <span className="material-symbols-outlined text-lg">emoji_events</span>
                          <Tooltip text="Ustalık Seviyesi" isVisible={visibleTooltip === 'seviye'} />
                        </div>
                      </th>
                      <th className="py-3 px-2 font-semibold text-text-secondary text-center min-w-[80px]">
                        <div className="flex flex-col items-center justify-center cursor-help" onClick={(e) => toggleTooltip(e, 'rozet')}>
                          <span className="material-symbols-outlined text-lg">military_tech</span>
                          <Tooltip text="Kazanılan Rozetler" isVisible={visibleTooltip === 'rozet'} />
                        </div>
                      </th>
                      <th className="py-3 px-2 font-semibold text-text-secondary text-center w-12">
                        <div className="flex flex-col items-center justify-center cursor-help" onClick={(e) => toggleTooltip(e, 'detay')}>
                          <span className="material-symbols-outlined text-lg">bar_chart</span>
                          <Tooltip text="Başarı Grafiği" isVisible={visibleTooltip === 'detay'} />
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {stats.map(stat => {
                      const successRate = stat.plays > 0 ? Math.round((stat.correct / stat.plays) * 100) : 0;
                      const moduleRewards = rewards[stat.id];
                      const earnedBadgeIds = moduleRewards ? Array.from(moduleRewards.earnedBadges) : [];

                      return (
                        <tr key={stat.id} className="hover:bg-slate-50 transition-colors">
                          <td className="py-3 px-2 font-medium text-text-primary text-center">{stat.name.replace('Soru ', '')}</td>
                          <td className="py-3 px-2 text-center text-text-secondary">{stat.plays}</td>
                          <td className="py-3 px-2 text-center text-green-600 font-medium">{stat.correct}</td>
                          <td className="py-3 px-2 text-center text-red-600 font-medium">{stat.incorrect}</td>
                          <td className="py-3 px-2 text-center text-text-primary font-bold">
                            {stat.plays > 0 ? `${successRate}%` : '-'}
                          </td>
                          <td className="py-3 px-2 text-center">
                            <div className="flex justify-center">
                              <LevelIcon level={stat.level} />
                            </div>
                          </td>
                          <td className="py-3 px-2 text-center">
                            <div className="grid grid-cols-3 gap-1 justify-items-center w-fit mx-auto">
                              {earnedBadgeIds.length > 0 ? (
                                allBadges
                                  .filter(b => earnedBadgeIds.includes(b.id))
                                  .map(badge => (
                                    <span key={badge.id} title={`${badge.name}: ${badge.description}`} className="transform hover:scale-110 transition-transform">
                                      {badge.icon}
                                    </span>
                                  ))
                              ) : (
                                <span className="col-span-3 text-slate-300">-</span>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-2 text-center">
                            <button
                              onClick={() => setSelectedStatForChart(stat)}
                              disabled={!stat.history || stat.history.length === 0}
                              className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 disabled:text-slate-300 disabled:hover:bg-transparent transition-colors"
                            >
                              <span className="material-symbols-outlined text-xl">analytics</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {stats.every(s => s.plays === 0) && (
                      <tr>
                        <td colSpan={8} className="text-center p-8 text-text-secondary">
                          Henüz hiç soru çözmedin. Başlamak için yukarıdan bir soru seç!
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  );
};

export default ModuleSelection2;