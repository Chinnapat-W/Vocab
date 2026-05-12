import React, { useCallback } from 'react';
import * as XLSX from 'xlsx';
import { Upload, FileSpreadsheet, AlertCircle } from 'lucide-react';
import { Word } from '../types';
import { cn } from '../lib/utils';

interface FileUploadProps {
  onUpload: (words: Word[]) => void;
}

const DEMO_WORDS: Word[] = [
  { id: '1', term: 'Ubiquitous', definition: 'Present, appearing, or found everywhere.', category: 'English' },
  { id: '2', term: 'Ephemeral', definition: 'Lasting for a very short time.', category: 'English' },
  { id: '3', term: 'Sycophant', definition: 'A person who acts obsequiously toward someone important in order to gain advantage.', category: 'English' },
  { id: '4', term: 'Mellifluous', definition: 'Sweet or musical; pleasant to hear.', category: 'English' },
  { id: '5', term: 'Pernicious', definition: 'Having a harmful effect, especially in a gradual or subtle way.', category: 'English' },
];

export const FileUpload: React.FC<FileUploadProps> = ({ onUpload }) => {
  const [isDragging, setIsDragging] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const processFile = async (file: File) => {
    try {
      const reader = new FileReader();
      reader.onload = (e) => {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const json = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];

        if (json.length < 2) {
          setError("File must have at least a header row and one data row.");
          return;
        }

        const words: Word[] = json.slice(1)
          .filter(row => row[0] && row[1])
          .map((row, index) => ({
            id: `word-${index}-${Date.now()}`,
            term: String(row[0]).trim(),
            definition: String(row[1]).trim(),
            category: row[2] ? String(row[2]).trim() : 'General',
            learned: false,
            score: 0
          }));

        if (words.length === 0) {
          setError("No valid vocabulary found.");
          return;
        }

        onUpload(words);
      };
      reader.readAsArrayBuffer(file);
    } catch (err) {
      setError("Error reading file.");
    }
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }, []);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  return (
    <div className="w-full flex-1 flex flex-col gap-6">
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        className={cn(
          "flex-1 bg-white rounded-[3rem] border border-slate-200 shadow-sm flex flex-col items-center justify-center relative p-12 text-center transition-all",
          isDragging ? "bg-blue-50 border-blue-400 scale-[0.99]" : ""
        )}
      >
        <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mb-8 border-4 border-white shadow-sm">
          <Upload className="w-8 h-8 text-blue-600" />
        </div>
        
        <h3 className="text-4xl font-black tracking-tightest uppercase text-slate-900 mb-4">
          Drop Vocabulary List
        </h3>
        
        <p className="text-slate-400 font-medium italic mb-10 max-w-md">
          Drag and drop your Excel file here to transform it into an interactive game.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
          <label className="flex-1 bg-slate-900 text-white px-8 py-5 rounded-2xl font-black uppercase text-xs tracking-widest cursor-pointer hover:bg-slate-800 transition-all flex items-center justify-center gap-2">
            Browse Files
            <input type="file" className="hidden" accept=".xlsx, .xls" onChange={onFileChange} />
          </label>
          <button 
            onClick={() => onUpload(DEMO_WORDS)}
            className="flex-1 bg-white border-2 border-slate-100 text-slate-700 px-8 py-5 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-slate-50 transition-all shadow-sm"
          >
            Try Demo
          </button>
        </div>

        {error && (
          <div className="mt-8 flex items-center gap-2 text-red-500 font-bold text-sm bg-red-50 px-4 py-2 rounded-xl">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}
      </div>

      <div className="bg-blue-600 rounded-3xl flex items-center justify-center p-1">
        <div className="w-full h-full border-2 border-dashed border-blue-400/50 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-white">
            <FileSpreadsheet className="w-10 h-10 opacity-50" />
            <div className="text-left">
              <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Format Required</p>
              <p className="text-sm font-bold">Col A: Word | Col B: Definition</p>
            </div>
          </div>
          <div className="bg-white/10 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest text-white/80">
            Accepts .xlsx, .xls
          </div>
        </div>
      </div>
    </div>
  );
};
