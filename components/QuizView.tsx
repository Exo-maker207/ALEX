import React, { useState, useEffect } from 'react';
import { Question } from '../types';
import { generateQuizQuestions } from '../services/geminiService';
import { RobotIcon } from './icons';

interface QuizViewProps {
  subject: string;
  level: string;
  lessonUnit: string;
  lessonContent: string;
  onEndQuiz: (score: number, totalQuestions: number, questions: Question[], userAnswers: (string | null)[]) => void;
  questions: Question[];
  userAnswers: (string | null)[];
  onQuit: () => void;
  onSaveProgress: (questions: Question[], userAnswers: (string | null)[]) => void;
}

const QuizView: React.FC<QuizViewProps> = ({ subject, level, lessonUnit, lessonContent, onEndQuiz, questions: initialQuestions, userAnswers: initialAnswers, onQuit, onSaveProgress }) => {
  const [generatedQuestions, setGeneratedQuestions] = useState<Question[]>(initialQuestions || []);
  const [isLoading, setIsLoading] = useState(!initialQuestions || initialQuestions.length === 0);
  const [userAnswers, setUserAnswers] = useState<(string | null)[]>(initialAnswers || []);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saved'>('idle');

  useEffect(() => {
    const fetchQuestions = async () => {
      setIsLoading(true);
      const questions = await generateQuizQuestions(subject, level, lessonUnit, lessonContent);
      setGeneratedQuestions(questions);
      setUserAnswers(new Array(questions.length).fill(null));
      setIsLoading(false);
    };
    
    if (!initialQuestions || initialQuestions.length === 0) {
      fetchQuestions();
    } else {
      // If we have initial questions, ensure the answers array matches its length.
      // This handles the case where saved data might be slightly out of sync.
      if (initialAnswers.length !== initialQuestions.length) {
        setUserAnswers(new Array(initialQuestions.length).fill(null));
      }
    }
  }, [subject, level, lessonUnit, lessonContent, initialQuestions, initialAnswers]);

  const handleAnswerChange = (questionIndex: number, answer: string) => {
    setUserAnswers(prev => {
      const newAnswers = [...prev];
      newAnswers[questionIndex] = answer;
      return newAnswers;
    });
  };

  const handleSave = () => {
    onSaveProgress(generatedQuestions, userAnswers);
    setSaveStatus('saved');
    setTimeout(() => setSaveStatus('idle'), 2000); // Reset after 2s
  };

  const handleQuit = () => {
      if (window.confirm("Are you sure you want to quit? Your progress for this session will be lost unless you've saved it.")) {
          onQuit();
      }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let score = 0;
    generatedQuestions.forEach((question, index) => {
      if (question.correctAnswer === userAnswers[index]) {
        score++;
      }
    });
    onEndQuiz(score, generatedQuestions.length, generatedQuestions, userAnswers);
  };

  const allQuestionsAnswered = generatedQuestions.length > 0 && userAnswers.length === generatedQuestions.length && userAnswers.every(answer => answer !== null);

  if (isLoading) {
    return (
      <div className="text-center bg-slate-800/80 backdrop-blur-sm p-8 sm:p-10 rounded-xl shadow-2xl animate-fade-in border border-slate-700 flex flex-col items-center justify-center">
        <RobotIcon className="h-16 w-16 text-blue-500 animate-bounce mb-6" />
        <h2 className="text-2xl font-bold text-slate-100 mb-2">Generating Your Quiz...</h2>
        <p className="text-slate-400">ALEX is preparing your questions. Please wait a moment.</p>
      </div>
    );
  }
  
  return (
    <div className="bg-slate-800/80 backdrop-blur-sm rounded-xl shadow-2xl w-full border border-slate-700 animate-fade-in">
       <div className="p-4 border-b border-slate-700 bg-slate-900/50 rounded-t-xl flex justify-between items-center">
        <h2 className="text-center font-semibold text-slate-300 text-lg flex-grow">
           {lessonUnit}
        </h2>
        <button
            onClick={handleQuit}
            className="text-slate-400 hover:text-white transition-colors text-sm font-semibold"
          >
            Quit
          </button>
      </div>
      <div className="p-4 sm:p-6">
        <form onSubmit={handleSubmit} className="space-y-8">
            {generatedQuestions.map((q, index) => (
                <fieldset key={index} className="p-6 bg-slate-800/50 rounded-lg border border-slate-700/50">
                    <legend className="text-lg font-semibold text-slate-100 mb-4">
                        Question {index + 1}: {q.questionText}
                    </legend>
                    <div className="space-y-3">
                        {q.options.map((option) => (
                           <label key={option} className={`flex items-center p-3 rounded-lg border hover:bg-slate-700 transition-colors duration-200 cursor-pointer ${userAnswers[index] === option ? 'bg-blue-500/20 border-blue-500 ring-1 ring-blue-500' : 'border-slate-600 bg-slate-900/70'}`}>
                                <input
                                    type="radio"
                                    name={`question-${index}`}
                                    value={option}
                                    checked={userAnswers[index] === option}
                                    onChange={() => handleAnswerChange(index, option)}
                                    className="sr-only"
                                />
                                <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 mr-3 flex items-center justify-center transition-colors duration-200 ${userAnswers[index] === option ? 'border-blue-400' : 'border-slate-500'}`}>
                                    {userAnswers[index] === option && <div className="w-2.5 h-2.5 rounded-full bg-blue-400"></div>}
                                </div>
                                <span className="text-slate-200">{option}</span>
                            </label>
                        ))}
                    </div>
                </fieldset>
            ))}
            <div className="pt-4 flex flex-col sm:flex-row gap-3">
                 <button
                    type="button"
                    onClick={handleSave}
                    className="w-full sm:w-auto bg-slate-600 hover:bg-slate-700 text-white font-bold py-3 px-8 rounded-lg transition-all duration-300"
                >
                    {saveStatus === 'saved' ? 'Saved!' : 'Save Progress'}
                </button>
                <button
                    type="submit"
                    disabled={!allQuestionsAnswered}
                    className="w-full sm:flex-grow bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg transition-all transform hover:scale-105 duration-300 shadow-md disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed disabled:transform-none"
                >
                    Submit Quiz
                </button>
            </div>
        </form>
      </div>
    </div>
  );
};

export default QuizView;