
import React, { useState, useEffect } from 'react';

const allQuestionData = [
  // Stage 1
  [
    {
      question: "Güneş sisteminde yer alan gezegenleri hacimsel büyüklüklerine göre büyükten küçüğe doğru sıralayalım.",
      answer: "Jüpiter, Satürn, Uranüs, Neptün, Dünya, Venüs, Mars, Merkür"
    },
    {
      question: "Güneş’e Dünya’dan daha uzak olan gezegenlerin isimlerini yazalım.",
      answer: "Mars, Jüpiter, Satürn, Uranüs, Neptün"
    },
    {
      question: "Uydusu olan gezegenlerin isimlerini yazalım.",
      answer: "Mars, Jüpiter, Satürn, Uranüs, Neptün, Dünya"
    },
    {
      question: "Halkası ve uydusu olmayan gezegenlerden Güneş’e en uzak olanın ismini yazalım.",
      answer: "Merkür"
    },
    {
      question: "Güneş ve Ay tutulması arasındaki farklardan bir tanesini yazalım.",
      answer: "Güneş tutulmasında Ay, Dünya ile Güneş arasına girerken; Ay tutulmasında Dünya, Güneş ile Ay arasına girer. Güneş tutulması gündüz, Ay tutulması gece gözlemlenir. Güneş tutulması Ay'ın yeni ay, Ay tutulması ise dolunay evresinde gerçekleşir.; Güneş tutulmasında Ay’ın gölgesi Dünya’nın üzerine düşer; Ay tutulmasında Dünya’nın gölgesi Ay’ın üzerine düşer.; Güneş tutulması gündüz gözlemlenir; Ay tutulması gece gözlemlenir.; Güneş tutulması yeni ay evresinde gerçekleşir; Ay tutulması dolunay evresinde gerçekleşir.; Güneş tutulması Dünya’nın dar bir bölgesinden gözlemlenir; Ay tutulması Dünya’nın geniş bir bölgesinden gözlemlenir.; Güneş tutulması Ay tutulmasına göre daha kısa sürer; Ay tutulması daha uzun sürer.; Güneş tutulması doğrudan gözlemlenemez, özel filtre gerekir; Ay tutulması güvenle gözlemlenebilir.; Güneş tutulmasında Ay’ın gölgesi Dünya’nın üzerine düşer; Ay tutulmasında Dünya’nın gölgesi Ay’ın üzerine düşer."
    }
  ],
  // Stage 2
  [
    {
      question: "Güneş’e en yakın üç gezegeni, Güneş’e yakınlığa göre sırasıyla yazalım.",
      answer: "Merkür, Venüs, Dünya"
    },
    {
      question: "Gazsal gezegenlerin isimlerini yazalım.",
      answer: "Jüpiter, Satürn, Uranüs, Neptün"
    },
    {
      question: "Karasal gezegenleri yazalım.",
      answer: "Merkür, Venüs, Dünya, Mars"
    },
    {
      question: "Ay tutulmasının gerçekleşmesi için gerekli olan Güneş–Dünya–Ay dizilimini yazalım.",
      answer: "Güneş, Dünya, Ay; GDA; Ay, Dünya’nın gölgesine girmelidir; Dünya, Güneş ile Ay arasındadır"
    },
    {
      question: "Meteor ile meteorit arasındaki farkı kısaca yazalım.",
      answer: "Meteor atmosferde yanarken, meteorit yeryüzüne ulaşandır.; Meteor atmosferde yanıp kül olan göktaşı iken, meteorit yeryüzüne düşen göktaşıdır.; Meteor: Atmosfere giren gök taşıdır. Meteorit: Yeryüzüne ulaşan gök taşıdır.; Meteor atmosferde yanar, meteorit yere düşer.; Meteor Dünya atmosferine girince oluşur, meteorit yere ulaştığında oluşur.; Atmosfere girene meteor, yere düşünce meteorit denir.; Meteor havada, meteorit yerde görülür."
    }
  ],
  // Stage 3
  [
    {
        question: "Güneş sisteminde yer alan gezegenleri, Güneş’e yakınlığa göre en uzaktan en yakına doğru yazalım.",
        answer: "Neptün, Uranüs, Satürn, Jüpiter, Mars, Dünya, Venüs, Merkür"
    },
    {
        question: "Halkası bulunan gezegenlerin isimlerini yazalım.",
        answer: "Jüpiter, Satürn, Uranüs, Neptün; Dört gazsal gezegenin tamamı; Satürn"
    },
    {
        question: "Ay tutulmasının gerçekleşebilmesi için Ay’ın hangi evrede olması gerektiğini yazalım ve nedenini kısaca açıklayalım.",
        answer: "Ay tutulması dolunay evresinde gerçekleşir.; Dolunay evresinde olur çünkü Dünya, Güneş ile Ay’ın arasına girer.; Ay Dünya’nın gölgesine sadece dolunayda girebilir.; Dolunay evresi gerekir; çünkü Ay ancak bu evrede Dünya’nın arkasına geçer."
    },
    {
        question: "Güneş tutulmasının Dünya’nın her yerinden gözlemlenememesinin sebebini kısaca açıklayalım.",
        answer: "Ay’ın gölgesi Dünya’nın çok küçük bir bölümüne düşer.; Ay küçük olduğu için gölgesi Dünya’nın tamamını kaplamaz.; Ay’ın gölge konisi dar bir alana düşer.; Bu yüzden Güneş tutulması sadece belirli bölgelerden görülebilir."
    },
    {
        question: "Dünya’nın hem kendi ekseni etrafında dönmesi hem de Güneş etrafında dolanmasının sonuçlarından birer örnek yazalım.",
        answer: "Gece ve gündüz oluşur.; Gölge boyları değişir.; Yerel saat farkları oluşur.; Günlük hava olaylarında değişim görülür.; Mevsimler oluşur.; Yıl oluşur.; Güneş’in görünen konumu değişir.; Sıcaklık değişimleri yaşanır."
    }
  ]
];

interface Feedback {
    message: string;
    type: 'error' | 'success';
}

interface M01Q02Props {
  onGoHome: () => void;
  onGoNext: () => void;
  moduleNumber: number;
  questionNumber: number;
}

const M01Q02 = ({ onGoHome, onGoNext, moduleNumber, questionNumber }: M01Q02Props) => {
  const [questionSetIndex, setQuestionSetIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<string[]>(Array(allQuestionData[0].length).fill(''));
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  useEffect(() => {
    // Reset answers when question set changes
    setUserAnswers(Array(allQuestionData[questionSetIndex].length).fill(''));
    setFeedback(null);
  }, [questionSetIndex]);

  const handleInputChange = (index: number, value: string) => {
    const newAnswers = [...userAnswers];
    newAnswers[index] = value;
    setUserAnswers(newAnswers);
  };

  const checkAnswers = () => {
    const currentQuestionData = allQuestionData[questionSetIndex];

    if (userAnswers.some(answer => answer.trim() === '')) {
        setFeedback({ message: 'Lütfen tüm boşlukları doldurmayı unutma!', type: 'error' });
        return;
    }

    const getWords = (str: string) => {
        return str.toLowerCase().replace(/[^a-z0-9ğüşıöçâîû\s]/g, ' ').split(' ').filter(word => word.length > 0);
    }

    let firstIncorrectIndex = -1;

    for (let i = 0; i < currentQuestionData.length; i++) {
        const question = currentQuestionData[i];
        const userAnswer = userAnswers[i];
        let isCorrect = false;

        // Determine which check to use based on question properties (heuristic)
        const isOrderedList = question.question.includes('sırasıyla') || question.question.includes('en uzaktan en yakına');
        const isUnorderedList = question.question.includes('isimlerini') && !question.question.includes('Halkası bulunan'); // Make it more specific
        const isFreeText = question.question.includes('farkı') || question.question.includes('dizilimini') || question.question.includes('nedenini') || question.question.includes('sebebini') || question.question.includes('sonuçlarından') || question.question.includes('Halkası bulunan');

        if (isOrderedList) {
            const userWords = getWords(userAnswer);
            const correctWords = getWords(question.answer);
            if (JSON.stringify(userWords) === JSON.stringify(correctWords)) {
                isCorrect = true;
            }
        } else if (isUnorderedList) {
            const userWords = getWords(userAnswer).sort();
            const correctWords = getWords(question.answer).sort();
            if (JSON.stringify(userWords) === JSON.stringify(correctWords)) {
                isCorrect = true;
            }
        } else if (isFreeText) {
            const userAnswerWords = getWords(userAnswer);
            if (userAnswerWords.length > 0) {
                const userAnswerStr = userAnswerWords.join(' ');
                const normalizedCorrectAnswer = question.answer.toLowerCase().replace(/[^a-z0-9ğüşıöçâîû\s]/g, ' ');
                // First, check for a direct substring match (most reliable)
                const isIncluded = normalizedCorrectAnswer.includes(userAnswerStr);
                
                // If no direct match, try a more lenient percentage-based check
                let hasHighMatchPercentage = false;
                if (!isIncluded) {
                    const allCorrectSentences = question.answer.split(';');
                    hasHighMatchPercentage = allCorrectSentences.some(sentence => {
                        if (userAnswerWords.length === 0) return false;
                        const sentenceWords = getWords(sentence);
                        if (sentenceWords.length === 0) return false;

                        const matchCount = userAnswerWords.filter(userWord => sentenceWords.includes(userWord)).length;
                        const matchPercentage = (matchCount / userAnswerWords.length) * 100;
                        
                        // For short user answers, require a higher match rate.
                        if (userAnswerWords.length <= 3) {
                            return matchPercentage >= 99; // Almost a perfect match needed for short answers
                        }
                        return matchPercentage >= 75; // Allow some flexibility for longer answers
                    });
                }

                if (isIncluded || hasHighMatchPercentage) {
                    isCorrect = true;
                }
            }
        } else { // Default to unordered list check for safety
            const userWords = getWords(userAnswer).sort();
            const correctWords = getWords(question.answer).sort();
            if (JSON.stringify(userWords) === JSON.stringify(correctWords)) {
                isCorrect = true;
            }
        }

        if (!isCorrect) {
            firstIncorrectIndex = i;
            break;
        }
    }


    if (firstIncorrectIndex === -1) {
        if (questionSetIndex < allQuestionData.length - 1) {
            const message = questionSetIndex === 1 ? 'Harika! Şimdi son aşamaya geçelim.' : 'Harika! Şimdi ikinci aşamaya geçelim.';
            setFeedback({ message: message, type: 'success' });
            setTimeout(() => {
                setQuestionSetIndex(prevIndex => prevIndex + 1);
            }, 2000);
        } else {
            setFeedback({ message: 'Tebrikler! Bu bölümü tamamladın.', type: 'success' });
            setTimeout(() => {
                onGoNext();
            }, 1500);
        }
    } else {
        setFeedback({ message: `${firstIncorrectIndex + 1}. sorudaki cevabını tekrar kontrol eder misin?`, type: 'error' });
    }
  };
  
  const currentQuestionSet = allQuestionData[questionSetIndex];

  return (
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
        <h1 className="text-2xl font-bold text-slate-800">Ünite {moduleNumber} Soru {questionNumber} - Aşama {questionSetIndex + 1}</h1>
        <p className="text-slate-500 mt-1">Aşağıdaki soruları cevaplayalım.</p>
      </header>

      <section className="space-y-6">
        {currentQuestionSet.map((item, index) => (
          <div key={`${questionSetIndex}-${index}`}>
            <label htmlFor={`q-${index}`} className="block text-md font-semibold text-slate-700 mb-2">
              {index + 1}. {item.question}
            </label>
            <textarea
              id={`q-${index}`}
              value={userAnswers[index]}
              onChange={(e) => handleInputChange(index, e.target.value)}
              rows={2}
              className="w-full p-3 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition"
            />
          </div>
        ))}
      </section>
      {feedback && (
        <div className={`mt-4 p-3 border-l-4 rounded-md text-center transition-opacity duration-300 ${feedback.type === 'error' ? 'bg-red-100 border-red-500 text-red-700' : 'bg-green-100 border-green-500 text-green-700'}`}>
            {feedback.message}
        </div>
      )}

      <footer className="mt-8 flex gap-4">
        <button
          onClick={checkAnswers}
          className="w-full bg-purple-600 text-white font-bold text-lg py-3 px-4 rounded-lg shadow-md hover:bg-purple-700 focus:outline-none focus:ring-4 focus:ring-purple-300 transition-transform transform hover:scale-105"
        >
          Kontrol Et
        </button>
      </footer>
    </div>
  );
};

export default M01Q02;
