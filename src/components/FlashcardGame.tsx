import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, X, RotateCcw, Trophy, ArrowRight, Brain } from 'lucide-react';
import { Word } from '../types';
import { cn } from '../lib/utils';

interface GameProps {
  words: Word[];
  testCount: number;
  onFinish: (results: Word[]) => void;
}

export const FlashcardGame: React.FC<GameProps> = ({ words, testCount, onFinish }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [results, setResults] = useState<Word[]>([]);
  const [sessionWords, setSessionWords] = useState<Word[]>([]);
  const [choices, setChoices] = useState<string[]>([]);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  useEffect(() => {
    // Shuffle and slice for the session
    const shuffled = [...words].sort(() => Math.random() - 0.5).slice(0, testCount);
    setSessionWords(shuffled);
  }, [words, testCount]);

  useEffect(() => {
    if (sessionWords.length > 0 && currentIndex < sessionWords.length) {
      const currentWord = sessionWords[currentIndex];
      // Generate choices: 1 correct + 2 distractors
      const pool = words.filter(w => w.id !== currentWord.id);
      // Ensure we have different definitions if possible
      const uniquePool = pool.filter((w, i, self) => 
        self.findIndex(t => t.definition === w.definition) === i
      );
      
      const distractors = uniquePool.sort(() => Math.random() - 0.5).slice(0, 2);
      
      const newChoices = [
        currentWord.definition,
        ...distractors.map(d => d.definition)
      ].sort(() => Math.random() - 0.5);
      
      setChoices(newChoices);
      setSelectedChoice(null);
      setIsCorrect(null);
    }
  }, [currentIndex, sessionWords, words]);

  const handleChoiceSelect = (choice: string) => {
    if (selectedChoice) return; // Prevent double selection

    const currentWord = sessionWords[currentIndex];
    const correct = choice === currentWord.definition;
    
    setSelectedChoice(choice);
    setIsCorrect(correct);

    const updatedWord = {
      ...currentWord,
      learned: correct,
      score: (currentWord.score || 0) + (correct ? 1 : 0)
    };

    const newResults = [...results, updatedWord];
    setResults(newResults);

    // Wait a bit before moving to next word to show feedback
    setTimeout(() => {
      if (currentIndex < sessionWords.length - 1) {
        setCurrentIndex(v => v + 1);
      } else {
        onFinish(newResults);
      }
    }, 1000);
  };

  if (sessionWords.length === 0) return null;

  const currentWord = sessionWords[currentIndex];

  return (
    <div className="w-full flex-1 flex flex-col items-center min-h-0">
      {/* Card Container - Question Section */}
      <div 
        className="relative w-full flex-1 bg-white rounded-[3rem] border border-slate-200 shadow-2xl flex flex-col items-center justify-center p-12 overflow-hidden"
      >
        <div className="absolute top-10 left-10 text-[10px] font-black tracking-[0.2em] uppercase text-slate-300">
          Question {currentIndex + 1} of {sessionWords.length}
        </div>
        
        <AnimatePresence mode="wait">
          <motion.div
            key={currentWord.term}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            className="text-center space-y-4"
          >
            <h3 className="text-5xl md:text-8xl font-black tracking-tightest uppercase text-slate-900 leading-none break-all">
              {currentWord.term}
            </h3>
            <p className="text-slate-400 font-medium italic tracking-wide text-lg">
              {currentWord.category || 'Vocabulary'}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Floating background shape */}
        <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-blue-50 rounded-full blur-3xl opacity-50 -z-10" />
      </div>

      {/* Choices Grid - Interactive Section */}
      <div className="w-full mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        {choices.map((choice, idx) => {
          const isSelected = selectedChoice === choice;
          const isCorrectChoice = choice === currentWord.definition;
          
          return (
            <button
              key={idx}
              onClick={() => handleChoiceSelect(choice)}
              disabled={!!selectedChoice}
              className={cn(
                "p-6 rounded-[2rem] border-2 text-left transition-all relative overflow-hidden group min-h-[120px]",
                !selectedChoice 
                  ? "bg-white border-slate-100 hover:border-blue-600 hover:bg-blue-50" 
                  : isCorrectChoice
                    ? "bg-green-50 border-green-500 scale-[1.02] shadow-lg shadow-green-200"
                    : isSelected 
                      ? "bg-red-50 border-red-500 shadow-lg shadow-red-200"
                      : "bg-white border-slate-100 opacity-40"
              )}
            >
              <div className="flex items-start gap-4">
                <span className={cn(
                  "text-xs font-black px-2 py-1 rounded-md uppercase tracking-widest",
                  isCorrectChoice && selectedChoice 
                    ? "bg-green-500 text-white" 
                    : isSelected && !isCorrectChoice
                      ? "bg-red-500 text-white"
                      : "text-blue-600 bg-blue-50"
                )}>
                  {String.fromCharCode(65 + idx)}
                </span>
                <p className={cn(
                  "text-sm font-bold leading-relaxed",
                  isCorrectChoice && selectedChoice ? "text-green-900" : "text-slate-800"
                )}>
                  {choice}
                </p>
              </div>
              
              {isSelected && (
                <div className="absolute bottom-4 right-4">
                  {isCorrect ? (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}><Check className="w-6 h-6 text-green-500" /></motion.div>
                  ) : (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}><X className="w-6 h-6 text-red-500" /></motion.div>
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

// Add custom perspective utility
const style = document.createElement('style');
style.textContent = `
  .perspective-1000 {
    perspective: 1000px;
  }
`;
document.head.appendChild(style);
