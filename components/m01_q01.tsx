import React, { useState, useEffect, useCallback } from 'react';
import { DndContext, useDraggable, useDroppable, closestCenter } from '@dnd-kit/core';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';
import LevelUpNotification from './LevelUpNotification';

const allQuestionData = [
  {
    instructions: "Aşağıdaki cümlelerde boş bırakılan yerleri kutuların içindeki uygun ifadelerle tamamlayalım.",
    sentences: [
      "Güneş sisteminde sekiz tane ... vardır.",
      "Venüs gezegeni ... gezegenler sınıfında yer alır.",
      "Dünya’nın halkası yoktur ancak ... vardır.",
      "Gazsal gezegenlerin hacimsel olarak en küçüğü ... gezegenidir.",
      "Mars ile Jüpiter gezegenleri arasında ... bulunur.",
      "Uranüs, Neptün’e göre Güneş’e daha ... bir gezegendir.",
      "Satürn gezegeni hacim bakımından ... gezegeninden daha küçüktür.",
      "Venüs gezegeni ... gezegenine göre Güneş’e daha uzaktır.",
      "Yeryüzüne ulaşan gök taşları ... olarak isimlendirilir.",
      "Dünya atmosferine giren gök taşlarına ... denir.",
      "Ay tutulması sırasında Dünya’nın ... Ay’ın üzerine düşer.",
      "Güneş tutulması sırasında ... gölgesi Dünya’nın üzerine düşer."
    ],
    answers: [
      "gezegen", "karasal", "uydusu", "Neptün", "asteroit kuşağı", "yakın", "Jüpiter", "Merkür", "meteorit", "meteor", "gölgesi", "Ay'ın"
    ],
    options: [
      "Jüpiter", "asteroit kuşağı", "uzak", "Ay'ın", "meteorit", "gezegen", "Merkür", "karasal", "uydusu", "yakın", "Neptün", "meteor", "gölgesi"
    ]
  },
  {
    instructions: "Aşağıdaki cümlelerde boş bırakılan yerleri verilen kelimelerle tamamlayınız.",
    sentences: [
        "Güneş’e en yakın gezegen ... gezegenidir.",
        "Güneş sistemindeki en büyük gezegen ...’dır.",
        "Dünya’nın ... vardır ancak halkası yoktur.",
        "Mars ve Jüpiter arasında ... bulunur.",
        "Güneş’e en uzak gezegen ... gezegenidir.",
        "Venüs, yapısına göre ... gezegenler grubunda yer alır.",
        "Gazsal gezegenlerden halkaları en belirgin olanı ... gezegenidir.",
        "Dünya atmosferine giren gök taşlarına ... denir.",
        "Yeryüzüne ulaşan gök taşları ... olarak isimlendirilir.",
        "Ay tutulması sırasında Ay, Dünya’nın ... içinde kalır.",
        "Güneş tutulması sırasında ... Dünya üzerine gölge düşürür.",
        "Güneş tutulması ... evresinde gerçekleşir."
    ],
    answers: [
      "Merkür", "Jüpiter", "uydusu", "asteroit kuşağı", "Neptün", "karasal", "Satürn", "meteor", "meteorit", "gölgesi", "Ay", "yeni ay"
    ],
    options: [
      "Merkür", "Jüpiter", "uydusu", "asteroit kuşağı", "Neptün", "karasal", "Satürn", "meteor", "meteorit", "gölgesi", "Ay", "yeni ay"
    ]
  },
  {
    instructions: "Aşağıdaki cümlelerde boş bırakılan yerleri, verilen kelimelerden uygun olanlarla tamamlayınız.",
    sentences: [
        "Güneş sisteminde halkası en belirgin gezegen ... gezegenidir.",
        "Dünya’nın tek doğal uydusu ...’dır.",
        "Güneş’e en uzak gezegen ... olarak bilinir.",
        "Mars’ın kızıl görünmesinin nedeni yüzeyinde bulunan ... maddesidir.",
        "Dünya atmosferine girerken yanan gök taşlarına ... denir.",
        "Yeryüzüne ulaşan gök taşları ... olarak adlandırılır.",
        "Güneş tutulması sırasında ... gölgesi Dünya’nın üzerine düşer.",
        "Ay tutulması ... evresinde gerçekleşir.",
        "Güneş’e en yakın karasal gezegen ... gezegenidir.",
        "Güneş sisteminde Mars ile Jüpiter arasında ... yer alır.",
        "Gazsal gezegenlerden hacimce en küçük olanı ... gezegenidir.",
        "Ay tutulması sırasında Ay, Dünya’nın ... bölgesinden geçer."
    ],
    answers: [
      "Satürn", "Ay", "Neptün", "demir oksit", "meteor", "meteorit", "Ay’ın", "dolunay", "Merkür", "asteroit kuşağı", "Uranüs", "gölgesi"
    ],
    options: [
      "Satürn", "Ay", "Neptün", "demir oksit", "meteor", "meteorit", "Ay’ın", "dolunay", "Merkür", "asteroit kuşağı", "Uranüs", "gölgesi"
    ]
  }
];

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
  message: string;
  type: FeedbackType;
}

interface M01Q01Props {
  onGoHome: () => void;
  onGoNext: () => void;
  moduleNumber: number;
  questionNumber: number;
}

function levenshteinDistance(a: string, b: string): number {
    if (a.length === 0) return b.length;
    if (b.length === 0) return a.length;
    const matrix = Array.from(Array(a.length + 1), () => Array(b.length + 1).fill(0));
    for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
    for (let j = 0; j <= b.length; j++) matrix[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
        for (let j = 1; j <= b.length; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            matrix[i][j] = Math.min(
                matrix[i - 1][j] + 1,
                matrix[i][j - 1] + 1,
                matrix[i - 1][j - 1] + cost
            );
        }
    }
    return matrix[a.length][b.length];
}

function DraggableWord({ word, isUsed }: { word: string; isUsed: boolean }) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: word,
    data: { word },
    disabled: isUsed,
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    zIndex: 100,
  } : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`bg-purple-200 text-purple-800 text-sm font-semibold px-3 py-1 rounded-full shadow-sm cursor-grab ${isUsed ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'}`}
    >
      {word}
    </div>
  );
}

function DroppableInput({ id, value, onChange, disabled }: { id: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; disabled: boolean; }) {
    const { isOver, setNodeRef } = useDroppable({
      id: id,
    });
  
    return (
        <input
        ref={setNodeRef}
        type="text"
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={`w-32 sm:w-40 text-center text-lg py-1 px-2 border-b-2 transition bg-transparent ${
            isOver ? 'border-purple-500' : 'border-purple-300'
        } focus:ring-1 focus:ring-purple-500 focus:border-purple-500`}
        />
    );
  }

const M01Q01 = ({ onGoHome, moduleNumber, questionNumber }: M01Q01Props) => {
  const [questionSetIndex, setQuestionSetIndex] = useState(0);
  const [questionData, setQuestionData] = useState(allQuestionData[questionSetIndex]);
  const [userAnswers, setUserAnswers] = useState<string[]>(Array(questionData.sentences.length).fill(''));
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean>(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);
  const [levelUpInfo, setLevelUpInfo] = useState<{ level: number; name: string } | null>(null);

  const loadQuestionSet = useCallback((index: number) => {
    const newQuestionData = allQuestionData[index];
    setQuestionData(newQuestionData);
    setUserAnswers(Array(newQuestionData.sentences.length).fill(''));
    setFeedback(null);
    setIsCorrect(false);
    setAttempts(0);
    setStartTime(Date.now());
  }, []);

  useEffect(() => {
    loadQuestionSet(questionSetIndex);
  }, [questionSetIndex, loadQuestionSet]);

  const handleInputChange = (index: number, value: string) => {
    const newAnswers = [...userAnswers];
    newAnswers[index] = value;
    setUserAnswers(newAnswers);
  };

  const handleDragEnd = (event: any) => {
    const { over, active } = event;
    if (over) {
      const dropId = over.id;
      const dragId = active.id;
      const sentenceIndex = parseInt(dropId.replace('blank-', ''));
      
      const newAnswers = [...userAnswers];
      newAnswers[sentenceIndex] = dragId;
      setUserAnswers(newAnswers);
    }
  };
  
  const handleCheckAnswer = () => {
    if (userAnswers.some(answer => answer.trim() === '')) {
      setFeedback({ message: 'Lütfen tüm boşlukları doldurun.', type: 'error' });
      return;
    }
    
    setAttempts(prev => prev + 1);
    const currentAttempts = attempts + 1;

    const correctAnswers = questionData.answers;
    let allCorrect = true;
    let typoFound = false;

    for (let i = 0; i < userAnswers.length; i++) {
        const userAnswer = userAnswers[i].trim().toLowerCase();
        const correctAnswer = correctAnswers[i].toLowerCase();
        
        if (userAnswer !== correctAnswer) {
            allCorrect = false;
            const distance = levenshteinDistance(userAnswer, correctAnswer);
            if (distance > 0 && distance <= 2) {
                setFeedback({ message: `İpucu: ${i + 1}. cümlede bir yazım hatası olabilir mi?`, type: 'hint' });
                typoFound = true;
                break; 
            }
        }
    }

    if (allCorrect) {
        if (questionSetIndex < allQuestionData.length - 1) {
            setFeedback({ message: 'Tebrikler! Şimdi sonraki sorulara geçelim.', type: 'success' });
            setTimeout(() => {
                setQuestionSetIndex(prevIndex => prevIndex + 1);
            }, 2000);
        } else {
            const levelUpResult = updateStats('module1', true);
            if (levelUpResult?.leveledUp) {
                setLevelUpInfo({ level: levelUpResult.newLevel, name: levelUpResult.moduleName });
            }
            const newBadges = processAnswer('module1', true, currentAttempts, startTime, Date.now());
            if(newBadges.length > 0) {
              setEarnedBadges(newBadges);
            }
            setFeedback({ message: 'Harika! Bu bölümdeki tüm soruları tamamladın.', type: 'success' });
            setIsCorrect(true);
            setTimeout(() => {
                setQuestionSetIndex(0);
            }, 4000);
        }
    } else if (!typoFound) {
        const incorrectIndex = userAnswers.findIndex((answer, index) => answer.trim().toLowerCase() !== correctAnswers[index].toLowerCase());
        setFeedback({ message: `İpucu: ${incorrectIndex + 1}. cümledeki cevabını tekrar kontrol et.`, type: 'hint' });
    }
  };
  
  const getFeedbackClasses = (type: FeedbackType): string => {
    switch (type) {
      case 'success':
        return 'bg-green-100 border-green-500 text-green-700';
      case 'hint':
        return 'bg-yellow-100 border-yellow-500 text-yellow-700';
      case 'error':
        return 'bg-red-100 border-red-500 text-red-700';
      default:
        return 'opacity-0';
    }
  };

  return (
    <>
      {levelUpInfo && (
          <LevelUpNotification
              level={levelUpInfo.level}
              moduleName={levelUpInfo.name}
              onClose={() => setLevelUpInfo(null)}
          />
      )}
      {earnedBadges.map((badge, index) => (
        <BadgeNotification 
          key={index}
          badge={badge} 
          onClose={() => setEarnedBadges(prev => prev.filter(b => b.id !== badge.id))}
        />
      ))}
       <DndContext onDragEnd={handleDragEnd} collisionDetection={closestCenter}>
      <div className="w-full max-w-4xl mx-auto bg-white rounded-2xl shadow-2xl p-6 sm:p-8 transform transition-all">
        <button 
            onClick={onGoHome} 
            className="text-purple-600 hover:text-purple-800 font-semibold flex items-center transition mb-4 group"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 transform group-hover:-translate-x-1 transition-transform" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
            </svg>
            <span>Geri Dön</span>
        </button>
        <header className="text-center mb-6">
          <h1 className="text-2xl font-bold text-slate-800">Ünite {moduleNumber} Soru {questionNumber}</h1>
          <p className="text-slate-500 mt-1">{questionData.instructions}</p>
        </header>
        
        <section className="bg-purple-50 p-4 rounded-lg mb-6">
            <div className="flex flex-wrap justify-center items-center gap-3">
                {questionData.options.map((option, index) => (
                    <DraggableWord key={index} word={option} isUsed={userAnswers.includes(option)} />
                ))}
            </div>
        </section>

        <section className="space-y-3">
          {questionData.sentences.map((sentence, index) => {
            const parts = sentence.split('...');
            return (
              <div key={index} className="flex items-center gap-2 text-md sm:text-lg">
                <span className="font-semibold text-slate-600">{index + 1}.</span>
                <span>{parts[0]}</span>
                <DroppableInput
                    id={`blank-${index}`}
                    value={userAnswers[index]}
                    onChange={(e) => handleInputChange(index, e.target.value)}
                    disabled={isCorrect}
                />
                <span>{parts[1]}</span>
              </div>
            );
          })}
        </section>

        <footer className="mt-8">
          <button
            onClick={handleCheckAnswer}
            disabled={isCorrect}
            className="w-full bg-purple-600 text-white font-bold text-lg py-3 px-4 rounded-lg shadow-md hover:bg-purple-700 focus:outline-none focus:ring-4 focus:ring-purple-300 transition-transform transform hover:scale-105 disabled:bg-slate-400 disabled:cursor-not-allowed disabled:transform-none"
          >
            {isCorrect ? 'Harika!' : 'Kontrol Et'}
          </button>
          <div className={`mt-4 p-3 border-l-4 rounded-md text-center transition-opacity duration-300 ${feedback ? getFeedbackClasses(feedback.type) : 'opacity-0'}`}>
            {feedback?.message || '...'}
          </div>
        </footer>
      </div>
      </DndContext>
    </>
  );
};

export default M01Q01;