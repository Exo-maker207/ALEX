import React, { useState } from 'react';

interface WelcomeViewProps {
  subject: string;
  level: string;
  onStartQuiz: (unit: string, content: string) => void;
  onBack: () => void;
}

const WelcomeView: React.FC<WelcomeViewProps> = ({ subject, level, onStartQuiz, onBack }) => {
  const [unit, setUnit] = useState('');
  const [content, setContent] = useState('');

  const canStart = unit.trim() !== '' && content.trim() !== '';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (canStart) {
      onStartQuiz(unit, content);
    }
  };

  return (
    <div className="text-center bg-slate-800/80 backdrop-blur-sm p-8 sm:p-10 rounded-xl shadow-2xl animate-fade-in border border-slate-700">
      <h2 className="text-3xl font-bold text-slate-100 mb-2">Create a Custom Quiz</h2>
      <p className="text-slate-400 mb-8 max-w-md mx-auto">
        Generating a quiz for <span className="font-semibold text-blue-400">{subject} - {level}</span>.
      </p>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="lessonUnit" className="block text-left text-slate-300 font-medium mb-2">
            Lesson Unit
          </label>
          <input
            id="lessonUnit"
            type="text"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            placeholder="e.g., Unit 5: Addition Within 10"
            className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 text-slate-200 placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
          />
        </div>
        <div>
          <label htmlFor="lessonContent" className="block text-left text-slate-300 font-medium mb-2">
            Paste Lesson Content
          </label>
          <textarea
            id="lessonContent"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Paste the text from your lesson here..."
            rows={8}
            className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 text-slate-200 placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all resize-none"
          />
        </div>
        <div className="flex flex-col sm:flex-row-reverse gap-3">
            <button
              type="submit"
              disabled={!canStart}
              className="w-full sm:flex-grow bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg transition-all transform hover:scale-105 duration-300 shadow-md disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed disabled:transform-none"
            >
              Generate Quiz
            </button>
            <button
                type="button"
                onClick={onBack}
                className="w-full sm:w-auto bg-slate-600 hover:bg-slate-700 text-white font-bold py-3 px-8 rounded-lg transition-all duration-300"
            >
                Back
            </button>
        </div>
      </form>
    </div>
  );
};

export default WelcomeView;
