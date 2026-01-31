
import React, { useState } from 'react';
import Welcome from './components/Welcome';
import ModuleSelection from './components/ModuleSelection';
import ModuleSelection2 from './components/ModuleSelection2';
import ModuleSelection3 from './components/ModuleSelection3';
import ModuleSelection4 from './components/ModuleSelection4';
import ModuleSelection5 from './components/ModuleSelection5';
import GameSelection from './components/GameSelection';
import QuizPlaceholder from './components/QuizPlaceholder';
import GamePlaceholder from './components/GamePlaceholder';
import Game1 from './components/Game1';
import Game2 from './components/Game2';
import Game3 from './components/Game3';
import Game4 from './components/Game4';

// Module 1
import M01Q01 from './components/m01_q01';
import M01Q02 from './components/m01_q02';
import M01Q03 from './components/m01_q03';
import M01Q04 from './components/m01_q04';
import M01Q05 from './components/m01_q05';
import M01Q06 from './components/m01_q06';
import M01Q07 from './components/m01_q07';
import M01Q08 from './components/m01_q08';
import M01Q09 from './components/m01_q09';
import M01Q10 from './components/m01_q10';
import M01Q11 from './components/m01_q11';
import M01Q12 from './components/m01_q12';
import M01Q13 from './components/m01_q13';
import M01Q14 from './components/m01_q14';
import M01Q15 from './components/m01_q15';

// Module 2
import M02Q01 from './components/m02_q01';
import M02Q02 from './components/m02_q02';
import M02Q03 from './components/m02_q03';
import M02Q04 from './components/m02_q04';
import M02Q05 from './components/m02_q05';
import M02Q06 from './components/m02_q06';
import M02Q07 from './components/m02_q07';
import M02Q08 from './components/m02_q08';
import M02Q09 from './components/m02_q09';
import M02Q10 from './components/m02_q10';
import M02Q11 from './components/m02_q11';
import M02Q12 from './components/m02_q12';
import M02Q13 from './components/m02_q13';
import M02Q14 from './components/m02_q14';
import M02Q15 from './components/m02_q15';

// Module 3
import M03Q01 from './components/m03_q01';
import M03Q02 from './components/m03_q02';
import M03Q03 from './components/m03_q03';
import M03Q04 from './components/m03_q04';
import M03Q05 from './components/m03_q05';
import M03Q06 from './components/m03_q06';
import M03Q07 from './components/m03_q07';
import M03Q08 from './components/m03_q08';
import M03Q09 from './components/m03_q09';
import M03Q10 from './components/m03_q10';
import M03Q11 from './components/m03_q11';
import M03Q12 from './components/m03_q12';
import M03Q13 from './components/m03_q13';
import M03Q14 from './components/m03_q14';
import M03Q15 from './components/m03_q15';

// Module 4
import M04Q01 from './components/m04_q01';
import M04Q02 from './components/m04_q02';
import M04Q03 from './components/m04_q03';
import M04Q04 from './components/m04_q04';
import M04Q05 from './components/m04_q05';
import M04Q06 from './components/m04_q06';
import M04Q07 from './components/m04_q07';
import M04Q08 from './components/m04_q08';
import M04Q09 from './components/m04_q09';




const Arrow = ({ direction, onClick }: { direction: 'prev' | 'next', onClick: () => void }) => {
  const positionClasses = direction === 'prev'
    ? 'left-2 md:left-4 lg:left-8'
    : 'right-2 md:right-4 lg:right-8';

  return (
    <button
      onClick={onClick}
      className={`fixed top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-2 shadow-lg transition-all focus:outline-none focus:ring-4 focus:ring-purple-300 z-10 ${positionClasses}`}
      aria-label={direction === 'prev' ? 'Önceki Soru' : 'Sonraki Soru'}
    >
      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
        <path strokeLinecap="round" strokeLinejoin="round" d={direction === 'prev' ? "M15 19l-7-7 7-7" : "M9 5l7 7-7 7"} />
      </svg>
    </button>
  );
};

const App = () => {
  const [currentPage, setCurrentPage] = useState('welcome');

  const navigateTo = (page: string) => {
    setCurrentPage(page);
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'moduleSelection':
        return <ModuleSelection onNavigate={navigateTo} onGoHome={() => navigateTo('welcome')} />;
      case 'moduleSelection2':
        return <ModuleSelection2 onNavigate={navigateTo} onGoHome={() => navigateTo('welcome')} />;
      case 'moduleSelection3':
        return <ModuleSelection3 onNavigate={navigateTo} onGoHome={() => navigateTo('welcome')} />;
      case 'moduleSelection4':
        return <ModuleSelection4 onNavigate={navigateTo} onGoHome={() => navigateTo('welcome')} />;
      
      case 'gameSelection':
        return <GameSelection onNavigate={navigateTo} onGoHome={() => navigateTo('welcome')} />;
      case 'module1':
        return <M01Q01 onGoHome={() => navigateTo('moduleSelection')} onGoNext={() => navigateTo('module2')} moduleNumber={1} questionNumber={1} />;
      case 'module2':
        return <M01Q02 onGoHome={() => navigateTo('moduleSelection')} onGoNext={() => navigateTo('module3')} moduleNumber={1} questionNumber={2} />;
      case 'module3':
        return <M01Q03 onGoHome={() => navigateTo('moduleSelection')} moduleNumber={1} questionNumber={3} />;
      case 'module4':
        return <M01Q04 onGoHome={() => navigateTo('moduleSelection')} moduleNumber={1} questionNumber={4} />;
      case 'module5':
        return <M01Q05 onGoHome={() => navigateTo('moduleSelection')} moduleNumber={1} questionNumber={5} />;
      case 'module6':
        return <M01Q06 onGoHome={() => navigateTo('moduleSelection')} moduleNumber={1} questionNumber={6} />;
      case 'module7':
        return <M01Q07 onGoHome={() => navigateTo('moduleSelection')} moduleNumber={1} questionNumber={7} />;
      case 'module8':
        return <M01Q08 onGoHome={() => navigateTo('moduleSelection')} moduleNumber={1} questionNumber={8} />;
      case 'module9':
        return <M01Q09 onGoHome={() => navigateTo('moduleSelection')} moduleNumber={1} questionNumber={9} />;
      case 'module10':
        return <M01Q10 onGoHome={() => navigateTo('moduleSelection')} moduleNumber={1} questionNumber={10} />;
      case 'module11':
        return <M01Q11 onGoHome={() => navigateTo('moduleSelection')} moduleNumber={1} questionNumber={11} />;
      case 'module12':
        return <M01Q12 onGoHome={() => navigateTo('moduleSelection')} moduleNumber={1} questionNumber={12} />;
      case 'module13':
        return <M01Q13 onGoHome={() => navigateTo('moduleSelection')} moduleNumber={1} questionNumber={13} />;
      case 'module14':
        return <M01Q14 onGoHome={() => navigateTo('moduleSelection')} moduleNumber={1} questionNumber={14} />;
      case 'module15':
        return <M01Q15 onGoHome={() => navigateTo('moduleSelection')} moduleNumber={1} questionNumber={15} />;
      case 'module16':
        return <M02Q01 onGoHome={() => navigateTo('moduleSelection2')} moduleNumber={2} questionNumber={1} />;
      case 'module17':
        return <M02Q02 onGoHome={() => navigateTo('moduleSelection2')} moduleNumber={2} questionNumber={2} />;
      case 'module18':
        return <M02Q03 onGoHome={() => navigateTo('moduleSelection2')} moduleNumber={2} questionNumber={3} />;
      case 'module19':
        return <M02Q04 onGoHome={() => navigateTo('moduleSelection2')} moduleNumber={2} questionNumber={4} />;
      case 'module20':
        return <M02Q05 onGoHome={() => navigateTo('moduleSelection2')} moduleNumber={2} questionNumber={5} />;
      case 'module21':
        return <M02Q06 onGoHome={() => navigateTo('moduleSelection2')} moduleNumber={2} questionNumber={6} />;
      case 'module22':
        return <M02Q07 onGoHome={() => navigateTo('moduleSelection2')} moduleNumber={2} questionNumber={7} />;
      case 'module23':
        return <M02Q08 onGoHome={() => navigateTo('moduleSelection2')} moduleNumber={2} questionNumber={8} />;
      case 'module31':
        return <M03Q01 onGoHome={() => navigateTo('moduleSelection3')} moduleNumber={3} questionNumber={1} />;
      case 'module32':
        return <M03Q02 onGoHome={() => navigateTo('moduleSelection3')} moduleNumber={3} questionNumber={2} />;
      case 'module33':
        return <M03Q03 onGoHome={() => navigateTo('moduleSelection3')} moduleNumber={3} questionNumber={3} />;
      case 'module34':
        return <M03Q04 onGoHome={() => navigateTo('moduleSelection3')} moduleNumber={3} questionNumber={4} />;
      case 'module35':
        return <M03Q05 onGoHome={() => navigateTo('moduleSelection3')} moduleNumber={3} questionNumber={5} />;
      case 'module36':
        return <M03Q06 onGoHome={() => navigateTo('moduleSelection3')} moduleNumber={3} questionNumber={6} />;
      case 'module37':
        return <M03Q07 onGoHome={() => navigateTo('moduleSelection3')} moduleNumber={3} questionNumber={7} />;
      case 'module38':
        return <M03Q08 onGoHome={() => navigateTo('moduleSelection3')} moduleNumber={3} questionNumber={8} />;
      case 'module39':
        return <M03Q09 onGoHome={() => navigateTo('moduleSelection3')} moduleNumber={3} questionNumber={9} />;
      case 'module40':
        return <M03Q10 onGoHome={() => navigateTo('moduleSelection3')} moduleNumber={3} questionNumber={10} />;
      case 'module41':
        return <M03Q11 onGoHome={() => navigateTo('moduleSelection3')} moduleNumber={3} questionNumber={11} />;
      case 'module42':
        return <M03Q12 onGoHome={() => navigateTo('moduleSelection3')} moduleNumber={3} questionNumber={12} />;
      case 'module43':
        return <M03Q13 onGoHome={() => navigateTo('moduleSelection3')} moduleNumber={3} questionNumber={13} />;
      case 'module44':
        return <M03Q14 onGoHome={() => navigateTo('moduleSelection3')} moduleNumber={3} questionNumber={14} />;
      case 'module24':
        return <M02Q09 onGoHome={() => navigateTo('moduleSelection2')} moduleNumber={2} questionNumber={9} />;
      case 'module25':
        return <M02Q10 onGoHome={() => navigateTo('moduleSelection2')} moduleNumber={2} questionNumber={10} />;
      case 'module26':
        return <M02Q11 onGoHome={() => navigateTo('moduleSelection2')} moduleNumber={2} questionNumber={11} />;
      case 'module27':
        return <M02Q12 onGoHome={() => navigateTo('moduleSelection2')} moduleNumber={2} questionNumber={12} />;
      case 'module28':
        return <M02Q13 onGoHome={() => navigateTo('moduleSelection2')} moduleNumber={2} questionNumber={13} />;
      case 'module29':
        return <M02Q14 onGoHome={() => navigateTo('moduleSelection2')} moduleNumber={2} questionNumber={14} />;
      case 'module30':
        return <M02Q15 onGoHome={() => navigateTo('moduleSelection2')} moduleNumber={2} questionNumber={15} />;
      case 'module45':
        return <M03Q15 onGoHome={() => navigateTo('moduleSelection3')} moduleNumber={3} questionNumber={15} />;
      case 'module46':
        return <M04Q01 onGoHome={() => navigateTo('moduleSelection4')} moduleNumber={4} questionNumber={1} />;
      case 'module47':
        return <M04Q02 onGoHome={() => navigateTo('moduleSelection4')} moduleNumber={4} questionNumber={2} />;
      case 'module48':
        return <M04Q03 onGoHome={() => navigateTo('moduleSelection4')} moduleNumber={4} questionNumber={3} />;
      case 'module49':
        return <M04Q04 onGoHome={() => navigateTo('moduleSelection4')} moduleNumber={4} questionNumber={4} />;
      case 'module50':
        return <M04Q05 onGoHome={() => navigateTo('moduleSelection4')} moduleNumber={4} questionNumber={5} />;
      case 'module51':
        return <M04Q06 onGoHome={() => navigateTo('moduleSelection4')} moduleNumber={4} questionNumber={6} />;
      case 'module52':
        return <M04Q07 onGoHome={() => navigateTo('moduleSelection4')} moduleNumber={4} questionNumber={7} />;
      case 'module53':
        return <M04Q08 onGoHome={() => navigateTo('moduleSelection4')} moduleNumber={4} questionNumber={8} />;
      case 'module54':
        return <M04Q09 onGoHome={() => navigateTo('moduleSelection4')} moduleNumber={4} questionNumber={9} />;
      case 'module55':
      case 'module56':
      case 'module57':
      case 'module58':
      case 'module59':
      case 'module60':
        const moduleNumber4 = 4;
        const questionNumber4 = parseInt(currentPage.replace('module', '')) - 45;
        return <QuizPlaceholder moduleNumber={moduleNumber4} questionNumber={questionNumber4} onGoHome={() => navigateTo('moduleSelection4')} />;
      
      case 'game1':
        return <Game1 onGoHome={() => navigateTo('gameSelection')} />;
      case 'game2':
        return <Game2 onGoHome={() => navigateTo('gameSelection')} />;
      case 'game3':
        return <Game3 onGoHome={() => navigateTo('gameSelection')} />;
      case 'game4':
        return <Game4 onGoHome={() => navigateTo('gameSelection')} />;
      case 'game5':
      case 'game6':
        const gameNumber = parseInt(currentPage.replace('game', ''));
        return <GamePlaceholder gameNumber={gameNumber} onGoHome={() => navigateTo('gameSelection')} />;
      case 'welcome':
      default:
        return <Welcome onNavigate={navigateTo} />;
    }
  };

  const isQuizPage = currentPage.startsWith('module') && !currentPage.startsWith('moduleSelection');
  const isGamePage = currentPage.startsWith('game');

  const pageComponent = renderPage();

  let navigationArrows = null;
  if (isQuizPage) {
    const pageNumber = parseInt(currentPage.replace('module', ''));
    let previousPage: string | null = null;
    let nextPage: string | null = null;

    if (pageNumber >= 1 && pageNumber <= 15) { // Module 1
      if (pageNumber > 1) previousPage = `module${pageNumber - 1}`;
      if (pageNumber < 15) nextPage = `module${pageNumber + 1}`;
    } else if (pageNumber >= 16 && pageNumber <= 30) { // Module 2
      if (pageNumber > 16) previousPage = `module${pageNumber - 1}`;
      if (pageNumber < 30) nextPage = `module${pageNumber + 1}`;
    } else if (pageNumber >= 31 && pageNumber <= 45) { // Module 3
      if (pageNumber > 31) previousPage = `module${pageNumber - 1}`;
      if (pageNumber < 45) nextPage = `module${pageNumber + 1}`;
    } else if (pageNumber >= 46 && pageNumber <= 60) { // Module 4
      if (pageNumber > 46) previousPage = `module${pageNumber - 1}`;
      if (pageNumber < 60) nextPage = `module${pageNumber + 1}`;
    
    }

    navigationArrows = (
      <>
        {previousPage && <Arrow direction="prev" onClick={() => navigateTo(previousPage)} />}
        {nextPage && <Arrow direction="next" onClick={() => navigateTo(nextPage)} />}
      </>
    );
  }

  return (
    <main className={`min-h-screen bg-gradient-to-br from-blue-100 via-purple-100 to-pink-100 flex justify-center p-4 font-sans ${isQuizPage || isGamePage ? 'items-start pt-4' : 'items-center'}`}>
      {navigationArrows}
      {pageComponent}
    </main>
  );
};

export default App;
