import React from 'react';

interface QuizPlaceholderProps {
  onGoHome: () => void;
  moduleNumber: number;
  questionNumber: number;
}

const QuizPlaceholder = ({ onGoHome, moduleNumber, questionNumber }: QuizPlaceholderProps) => {
  return (
    <div className="w-full max-w-2xl mx-auto bg-white rounded-2xl shadow-2xl p-8 text-center transform transition-all">
      <button 
        onClick={onGoHome} 
        className="text-indigo-600 hover:text-indigo-800 font-semibold flex items-center transition mb-4 group"
      >
         <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 transform group-hover:-translate-x-1 transition-transform" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
        </svg>
         <span>Geri Dön</span>
      </button>
      <header className="text-center my-8">
        <h1 className="text-3xl font-bold text-slate-800">Modül {moduleNumber} Soru {questionNumber}</h1>
        <p className="text-slate-500 mt-4 text-lg">Bu alıştırma yakında eklenecektir.</p>
        <p className="text-slate-500 mt-2">Anlayışınız için teşekkür ederiz!</p>
      </header>
    </div>
  );
};

export default QuizPlaceholder;