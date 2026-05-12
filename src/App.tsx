/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Word, GameState } from './types';
import { FileUpload } from './components/FileUpload';
import { FlashcardGame } from './components/FlashcardGame';
import { Results } from './components/ResultsDisplay';
import { BookOpen, GraduationCap, Github } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';

export default function App() {
  const [gameState, setGameState] = useState<GameState>('UPLOAD');
  const [vocabulary, setVocabulary] = useState<Word[]>([]);
  const [sessionResults, setSessionResults] = useState<Word[]>([]);
  const [testCount, setTestCount] = useState<number>(10);

  const handleUpload = (words: Word[]) => {
    setVocabulary(words);
    // Default test count to minimum of 10 or all available words
    setTestCount(Math.min(10, words.length));
  };

  const startGame = () => {
    setGameState('PLAYING');
  };

  const handleGameFinish = (results: Word[]) => {
    setSessionResults(results);
    setGameState('RESULTS');
  };

  const handleRestart = () => {
    setGameState('PLAYING');
  };

  const handleNewList = () => {
    setVocabulary([]);
    setGameState('UPLOAD');
  };

  const correctCount = sessionResults.filter(w => w.learned).length;
  const accuracy = sessionResults.length > 0 
    ? Math.round((correctCount / sessionResults.length) * 100) 
    : 0;

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#0f172a] font-sans selection:bg-blue-100 selection:text-blue-900 p-8 flex flex-col">
      {/* Header */}
      <header className="flex justify-between items-center mb-10 pb-6 border-b border-slate-200">
        <div 
          className="flex items-baseline gap-2 cursor-pointer group"
          onClick={handleNewList}
        >
          <h1 className="text-4xl font-black tracking-tightest text-blue-600 transition-transform group-hover:scale-105">VOCAB.</h1>
          <span className="hidden sm:inline text-sm font-bold uppercase tracking-widest text-slate-400">Study Studio</span>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right">
            <p className="text-[10px] font-bold uppercase tracking-tighter text-slate-400">Accuracy Rate</p>
            <p className="text-2xl font-black text-blue-600">{accuracy}%</p>
          </div>
          <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center border-2 border-blue-600 overflow-hidden shadow-sm">
             <GraduationCap className="w-6 h-6 text-blue-600" />
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col lg:flex-row gap-8 min-h-0">
        {/* Sidebar for stats and info */}
        <aside className="w-full lg:w-72 flex flex-col gap-4">
          <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm transition-all hover:shadow-md">
            <h2 className="text-xs font-black uppercase tracking-widest mb-4 text-slate-400">Mastery Data</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold">Total Words</span>
                <span className="text-sm font-black">{vocabulary.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold">Session Count</span>
                <span className="text-sm font-black text-green-500">{sessionResults.length}</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <motion.div 
                  className="bg-blue-600 h-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${accuracy}%` }}
                />
              </div>
            </div>
          </div>

          <div className="bg-slate-900 p-6 rounded-[2rem] text-white flex-1 flex flex-col min-h-[200px]">
            <h2 className="text-xs font-bold uppercase tracking-widest mb-4 opacity-50">Recent History</h2>
            <div className="space-y-4 flex-1 overflow-y-auto pr-2 custom-scrollbar">
              {sessionResults.slice(-5).reverse().map((word) => (
                <div key={word.id} className="flex items-center gap-3">
                  <div className={cn("w-2 h-2 rounded-full", word.learned ? "bg-green-400" : "bg-red-400")} />
                  <span className="text-sm font-medium italic opacity-90 truncate">{word.term}</span>
                </div>
              ))}
              {sessionResults.length === 0 && (
                <p className="text-xs text-slate-500 italic">No history yet...</p>
              )}
            </div>
            {vocabulary.length > 0 && (
              <button 
                onClick={handleNewList}
                className="mt-6 w-full py-3 bg-white/10 hover:bg-white/20 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
              >
                Reset Vocabulary
              </button>
            )}
          </div>
        </aside>

        {/* Central Content Section */}
        <section className="flex-1 flex flex-col min-h-0">
          <AnimatePresence mode="wait">
            {gameState === 'UPLOAD' && (
              <motion.div
                key="upload"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex-1 flex flex-col gap-6"
              >
                {vocabulary.length === 0 ? (
                  <FileUpload onUpload={handleUpload} />
                ) : (
                  <div className="flex-1 bg-white rounded-[3rem] border border-slate-200 shadow-sm flex flex-col items-center justify-center p-12 text-center">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-8 border-4 border-white shadow-sm">
                      <GraduationCap className="w-8 h-8 text-green-600" />
                    </div>
                    <h3 className="text-4xl font-black tracking-tightest uppercase text-slate-900 mb-4">
                      Setup Session
                    </h3>
                    <p className="text-slate-400 font-medium italic mb-10">
                      {vocabulary.length} words imported. How many should we test?
                    </p>
                    
                    <div className="w-full max-w-xs space-y-6">
                      <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <span className="text-sm font-bold uppercase tracking-widest text-slate-400">Words</span>
                        <input 
                          type="number" 
                          min="1" 
                          max={vocabulary.length}
                          value={testCount}
                          onChange={(e) => setTestCount(Math.min(vocabulary.length, Math.max(1, parseInt(e.target.value) || 1)))}
                          className="bg-transparent text-right font-black text-2xl text-blue-600 outline-none w-20"
                        />
                      </div>
                      
                      <button
                        onClick={startGame}
                        className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-200"
                      >
                        Start Game
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {gameState === 'PLAYING' && (
              <motion.div
                key="playing"
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 1.05, opacity: 0 }}
                className="flex-1"
              >
                <FlashcardGame 
                  words={vocabulary} 
                  testCount={testCount}
                  onFinish={handleGameFinish} 
                />
              </motion.div>
            )}

            {gameState === 'RESULTS' && (
              <motion.div
                key="results"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex-1"
              >
                <Results results={sessionResults} onRestart={handleRestart} />
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>
      
      <footer className="mt-8 pt-8 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-4 opacity-50">
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Vocab Study Companion v1.0</p>
        <div className="flex gap-4">
          <BookOpen className="w-4 h-4" />
          <Github className="w-4 h-4 cursor-pointer hover:text-blue-600 transition-colors" />
        </div>
      </footer>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(255,255,255,0.1); }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 10px; }
      `}</style>
    </div>
  );
}
