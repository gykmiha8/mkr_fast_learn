import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppState } from '../store/AppContext';
import { useTimeTracker } from '../hooks/useTimeTracker';
import { courseTutorChat } from '../services/aiService';
import { ChevronLeft, Send, CheckCircle2, Zap, Clock, Bot, Trophy } from 'lucide-react';

const TaskView = () => {
  const { id, taskId } = useParams();
  const navigate = useNavigate();
  const { state, updateTask, updateUser, isMonkMode } = useAppState();
  const { sessionSeconds, syncToGlobal, toggleMonkMode } = useTimeTracker();

  const course = state.courses.find(c => c.id === id);
  const task = course?.flow.find(t => t.id === taskId);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [task?.chatHistory]);

  if (!course || !task) return <div className="p-4">Task not found</div>;

  const handleSendMessage = async () => {
    if (!input.trim() || loading) return;

    const currentHistory = task.chatHistory || [];
    const userMsg = { role: 'user', content: input };
    const updatedHistory = [...currentHistory, userMsg];
    
    updateTask(course.id, task.id, { chatHistory: updatedHistory });
    setInput('');
    setLoading(true);

    try {
      const response = await courseTutorChat(input, task.materials, currentHistory);
      const botMsg = { role: 'bot', content: response };
      updateTask(course.id, task.id, { chatHistory: [...updatedHistory, botMsg] });
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [testScore, setTestScore] = useState(0);
  const [testFinished, setTestFinished] = useState(false);

  const questions = task.questions || [];
  const chatHistory = task.chatHistory || [];

  const handleNextQuestion = () => {
    if (questions.length === 0) return;
    
    if (selectedOption === questions[currentQuestion].correct) {
      setTestScore(prev => prev + 1);
    }

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
      setSelectedOption(null);
    } else {
      setTestFinished(true);
    }
  };

  const completeTask = () => {
    syncToGlobal();
    updateTask(course.id, task.id, { status: 'complete' });
    updateUser({ exp: state.user.exp + (task.type === 'test' ? 100 : 50) });
    navigate(`/course/${course.id}`);
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const rs = s % 60;
    return `${m}:${rs < 10 ? '0' : ''}${rs}`;
  };

  const isTest = task.type === 'test';

  return (
    <div className={`flex flex-col h-[calc(100vh-80px)] bg-white overflow-hidden rounded-t-3xl shadow-2xl border-x border-t border-gray-100 ${isMonkMode ? 'grayscale contrast-125' : ''}`}>
      {/* Header */}
      <header className="bg-white border-b border-gray-100 p-3 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <button onClick={() => { syncToGlobal(); navigate(`/course/${course.id}`); }} className="text-gray-500 hover:bg-gray-100 p-1 rounded-full transition-colors">
            <ChevronLeft size={24} />
          </button>
          <div className="flex flex-col">
            <h1 className="text-sm font-black truncate max-w-[120px] md:max-w-xs">{task.title}</h1>
            <span className="text-[10px] text-blue-600 uppercase font-black tracking-widest">{task.type}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isTest && !testFinished && questions.length > 0 && (
            <div className="bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
              Q {currentQuestion + 1} / {questions.length}
            </div>
          )}
          <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-100 px-2.5 py-1 rounded-full text-[10px] font-black font-mono text-gray-500">
            <Clock size={12} />
            {formatTime(sessionSeconds)}
          </div>
          <button 
            onClick={toggleMonkMode}
            className={`p-2 rounded-xl transition-all ${isMonkMode ? 'bg-purple-600 text-white shadow-lg shadow-purple-200' : 'bg-gray-50 text-gray-400 border border-gray-100'}`}
          >
            <Zap size={18} fill={isMonkMode ? 'currentColor' : 'none'} />
          </button>
        </div>
      </header>

      {/* Content Area */}
      <div className="flex-grow flex flex-col md:flex-row overflow-hidden">
        {/* Left: Materials / Quiz (Scrollable) */}
        <div className={`flex-grow overflow-y-auto p-4 md:p-6 custom-scrollbar ${isTest ? 'max-w-2xl mx-auto w-full' : 'md:w-1/2 border-b md:border-b-0 md:border-r border-gray-50'}`}>
          {!isTest ? (
            <section>
              <h2 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-4">Study Material</h2>
              <div className="text-gray-700 leading-relaxed whitespace-pre-wrap text-sm md:text-base">
                {task.materials}
              </div>
              
              <button 
                onClick={completeTask}
                disabled={task.status === 'complete'}
                className={`mt-8 w-full py-4 rounded-2xl font-black uppercase tracking-widest text-sm flex items-center justify-center gap-3 transition-all
                  ${task.status === 'complete' 
                    ? 'bg-green-50 text-green-600 border-2 border-green-200 cursor-default' 
                    : 'bg-blue-600 text-white shadow-xl shadow-blue-100 active:scale-95'}`}
              >
                {task.status === 'complete' ? (
                  <>COMPLETED <CheckCircle2 size={18} /></>
                ) : (
                  <>COMPLETE TASK +50 XP</>
                )}
              </button>
            </section>
          ) : (
            <section className="h-full flex flex-col">
              {!testFinished && questions.length > 0 ? (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Knowledge Check</span>
                    <h2 className="text-xl md:text-2xl font-black text-gray-900 leading-tight">
                      {questions[currentQuestion].question}
                    </h2>
                  </div>
                  <div className="space-y-3">
                    {questions[currentQuestion].options.map((option: string, idx: number) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedOption(idx)}
                        className={`w-full text-left p-5 rounded-2xl border-2 transition-all font-bold ${
                          selectedOption === idx 
                            ? 'border-blue-600 bg-blue-50 text-blue-700' 
                            : 'border-gray-100 hover:border-gray-200 text-gray-600 bg-white'
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs ${selectedOption === idx ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-400'}`}>
                            {String.fromCharCode(65 + idx)}
                          </div>
                          {option}
                        </div>
                      </button>
                    ))}
                  </div>
                  <button 
                    onClick={handleNextQuestion}
                    disabled={selectedOption === null}
                    className="w-full bg-blue-600 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl shadow-blue-100 active:scale-95 transition-all disabled:opacity-50 mt-4"
                  >
                    {currentQuestion === questions.length - 1 ? 'Finish Quiz' : 'Next Question'}
                  </button>
                </div>
              ) : testFinished ? (
                <div className="text-center py-12 space-y-8">
                  <div className="relative inline-block">
                    <div className="w-32 h-32 bg-yellow-100 rounded-full flex items-center justify-center mx-auto text-yellow-600 shadow-inner">
                      <Trophy size={64} />
                    </div>
                    <div className="absolute -bottom-2 -right-2 bg-green-500 text-white p-2 rounded-full border-4 border-white">
                      <CheckCircle2 size={24} />
                    </div>
                  </div>
                  <div>
                    <h2 className="text-3xl font-black text-gray-900 italic uppercase tracking-tighter">Quiz Complete!</h2>
                    <p className="text-gray-500 font-bold mt-2">You scored <span className="text-blue-600 text-xl">{testScore}</span> out of {questions.length}</p>
                  </div>
                  
                  {(testScore / (questions.length || 1)) >= 0.8 ? (
                    <div className="bg-green-50 text-green-700 p-6 rounded-3xl border-2 border-green-100 shadow-sm">
                      <p className="font-black uppercase tracking-[0.2em] text-xs">Mastery Confirmed! 🎓</p>
                      <p className="text-sm mt-2 font-medium">You've absolutely crushed this. Your brain is a machine.</p>
                    </div>
                  ) : (
                    <div className="bg-orange-50 text-orange-700 p-6 rounded-3xl border-2 border-orange-100 shadow-sm">
                      <p className="font-black uppercase tracking-[0.2em] text-xs">Passed! 📚</p>
                      <p className="text-sm mt-2 font-medium">You made it through, but there's room to sharpen those skills.</p>
                    </div>
                  )}

                  <button 
                    onClick={completeTask}
                    className="w-full bg-blue-600 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl shadow-blue-100 active:scale-95 transition-all"
                  >
                    CLAIM +100 XP & CONTINUE
                  </button>
                </div>
              ) : (
                <div className="text-center py-12 italic text-gray-400">
                  No questions available for this test.
                </div>
              )}
            </section>
          )}
        </div>

        {/* Right: AI Chat (Only for tasks) */}
        {!isTest && (
          <div className="flex flex-col md:w-1/2 bg-gray-50/50 h-[400px] md:h-auto overflow-hidden">
            {/* Chat Messages */}
          <div className="flex-grow overflow-y-auto p-4 space-y-4 custom-scrollbar">
            {chatHistory.length === 0 && (
              <div className="text-center py-8">
                <div className="bg-white w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3 text-blue-600 shadow-sm border border-gray-100">
                  <Bot size={24} />
                </div>
                <h3 className="font-black text-gray-900 text-xs uppercase tracking-widest">AI Tutor</h3>
                <p className="text-xs text-gray-400 mt-1 max-w-[200px] mx-auto">Ask me anything to deepen your understanding.</p>
              </div>
            )}
            
            {chatHistory.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                  msg.role === 'user' 
                    ? 'bg-blue-600 text-white rounded-tr-none' 
                    : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white text-gray-400 rounded-2xl px-4 py-2.5 text-sm border border-gray-100 rounded-tl-none flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce" />
                  <span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce [animation-delay:0.2s]" />
                  <span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Chat Input */}
          <div className="p-4 bg-white border-t border-gray-100 shadow-[0_-4px_12px_rgba(0,0,0,0.02)]">
            <div className="relative flex gap-2">
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Message tutor..."
                className="flex-grow bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all"
              />
              <button 
                onClick={handleSendMessage}
                disabled={loading || !input.trim()}
                className="bg-blue-600 text-white p-3 rounded-xl disabled:bg-gray-200 disabled:text-gray-400 shadow-lg shadow-blue-100 active:scale-95 transition-all"
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>)}
      </div>
    </div>
  );
};

export default TaskView;
