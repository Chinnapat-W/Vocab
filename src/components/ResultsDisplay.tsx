import React from 'react';
import * as XLSX from 'xlsx';
import { Trophy, Download, Play, CheckCircle2, XCircle } from 'lucide-react';
import { Word } from '../types';
import { motion } from 'motion/react';

interface ResultsProps {
  results: Word[];
  onRestart: () => void;
}

export const Results: React.FC<ResultsProps> = ({ results, onRestart }) => {
  const correctCount = results.filter(w => w.learned).length;
  const totalCount = results.length;
  const percentage = Math.round((correctCount / totalCount) * 100);

  const exportToExcel = () => {
    const data = results.map(w => ({
      Word: w.term,
      Definition: w.definition,
      Category: w.category,
      Status: w.learned ? 'Mastered' : 'Still Learning',
      Score: w.score
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Session Results");
    XLSX.writeFile(wb, `vocab_session_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const motivationMessage = percentage >= 80 
    ? "Outstanding! You're a Vocab Master." 
    : percentage >= 50 
    ? "Good job! Keep practicing." 
    : "Repetition is the key to mastery.";

  return (
    <div className="w-full flex-1 flex flex-col gap-6">
      <div className="bg-white rounded-[3rem] border border-slate-200 shadow-sm p-10 text-center relative overflow-hidden">
        <motion.div 
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6 border-4 border-white shadow-sm"
        >
          <Trophy className="w-10 h-10 text-amber-500" />
        </motion.div>
        
        <h2 className="text-5xl font-black tracking-tightest uppercase text-slate-900 mb-2">Session Results</h2>
        <p className="text-slate-400 font-medium italic mb-10">{motivationMessage}</p>

        <div className="grid grid-cols-2 gap-6 max-w-md mx-auto">
          <div className="text-center">
            <div className="text-6xl font-black text-blue-600 tracking-tightest leading-none">{percentage}%</div>
            <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-2">Accuracy</div>
          </div>
          <div className="text-center">
            <div className="text-6xl font-black text-slate-900 tracking-tightest leading-none">{correctCount}/{totalCount}</div>
            <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-2">Mastered</div>
          </div>
        </div>

        {/* Floating background shape */}
        <div className="absolute -top-24 -left-24 w-64 h-64 bg-amber-50 rounded-full blur-3xl opacity-50 -z-10" />
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-200 overflow-hidden flex flex-col">
        <div className="p-4 bg-slate-50 border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest px-8">
          Detailed Performance
        </div>
        <div className="max-h-[300px] overflow-y-auto px-4 custom-scrollbar">
          {results.map((word) => (
            <div key={word.id} className="flex items-center justify-between p-4 border-b border-slate-50 last:border-0 hover:bg-slate-50 px-4 transition-colors rounded-xl m-1">
              <div>
                <div className="font-bold text-slate-900 uppercase tracking-tight">{word.term}</div>
                <div className="text-xs text-slate-400 italic truncate max-w-[200px]">{word.definition}</div>
              </div>
              {word.learned ? (
                <div className="bg-green-50 p-2 rounded-lg">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                </div>
              ) : (
                <div className="bg-red-50 p-2 rounded-lg">
                  <XCircle className="w-4 h-4 text-red-400" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="h-24 flex gap-4">
        <button
          onClick={onRestart}
          className="flex-[2] bg-blue-600 rounded-3xl flex items-center justify-center p-1 group cursor-pointer hover:bg-blue-700 transition-colors"
        >
           <div className="w-full h-full border-2 border-dashed border-blue-400/50 rounded-2xl flex items-center justify-center gap-3">
              <Play className="w-5 h-5 text-white" />
              <span className="text-white font-black text-sm uppercase tracking-widest">Test Again</span>
           </div>
        </button>
        
        <button
          onClick={exportToExcel}
          className="flex-1 bg-white border border-slate-200 rounded-3xl flex flex-col items-center justify-center gap-1 hover:bg-slate-50 transition-all group"
        >
          <Download className="w-5 h-5 text-slate-600 group-hover:scale-110 transition-transform" />
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Save Excel</span>
        </button>
      </div>
    </div>
  );
};
