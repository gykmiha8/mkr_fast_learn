import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAppState } from '../store/AppContext';
import { ChevronLeft, CheckCircle2, Circle, ArrowRight, Trophy } from 'lucide-react';

const CourseView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { state, updateCourse } = useAppState();
  const course = state.courses.find(c => c.id === id);

  if (!course) return <div className="p-4">Course not found</div>;

  const allComplete = course.flow.every(t => t.status === 'complete');

  const handleFinishCourse = () => {
    updateCourse(course.id, { status: 'completed' });
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      <header className="bg-white border-b border-gray-200 p-4 flex items-center gap-4 sticky top-0 z-10">
        <button onClick={() => navigate('/')} className="text-gray-500">
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-lg font-bold truncate">{course.title}</h1>
      </header>

      <div className="p-4 space-y-6">
        <div className="relative">
          {/* Vertical Line */}
          <div className="absolute left-6 top-2 bottom-12 w-0.5 bg-gray-200" />

          <div className="space-y-8 relative">
            {course.flow.map((task, index) => {
              const isComplete = task.status === 'complete';
              const isLocked = index > 0 && course.flow[index - 1].status !== 'complete';

              return (
                <div key={task.id} className={`flex items-start gap-4 ${isLocked ? 'opacity-50' : ''}`}>
                  <div className={`z-10 flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${isComplete ? 'bg-green-100 text-green-600' : 'bg-white border-2 border-gray-200 text-gray-400'}`}>
                    {isComplete ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                  </div>
                  
                  <div className="flex-grow pt-1">
                    <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">{task.type}</span>
                        {isComplete && <span className="text-[10px] font-bold text-green-600 uppercase">Completed</span>}
                      </div>
                      <h3 className="font-bold text-gray-800 mb-3">{task.title}</h3>
                      
                      {!isLocked && !isComplete && (
                        <Link 
                          to={`/course/${id}/task/${task.id}`}
                          className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold w-full justify-center"
                        >
                          Start <ArrowRight size={16} />
                        </Link>
                      )}
                      
                      {isComplete && (
                        <Link 
                          to={`/course/${id}/task/${task.id}`}
                          className="text-blue-600 text-sm font-medium"
                        >
                          Review materials
                        </Link>
                      )}

                      {isLocked && (
                        <div className="text-gray-400 text-sm italic">Complete previous tasks to unlock</div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Finish Point */}
            <div className={`flex flex-col items-center gap-6 mt-12 pb-20 ${!allComplete ? 'opacity-30' : ''}`}>
              <div className={`z-10 flex-shrink-0 w-48 h-48 rounded-full flex items-center justify-center transition-all duration-700 ${allComplete ? 'bg-yellow-100 text-yellow-600 shadow-[0_0_50px_rgba(234,179,8,0.3)] scale-110' : 'bg-white border-4 border-gray-100 text-gray-200'}`}>
                <Trophy size={96} strokeWidth={1.5} className={allComplete ? 'animate-bounce' : ''} />
              </div>
              <div className="w-full max-w-lg text-center">
                <div className={`p-8 rounded-[32px] border-4 transition-all duration-500 ${allComplete ? 'bg-white border-yellow-400 shadow-2xl scale-105' : 'bg-gray-50 border-gray-100'}`}>
                  <h3 className="font-black text-gray-900 uppercase tracking-[0.3em] text-sm mb-2">Grand Finale</h3>
                  <p className="text-gray-500 mb-8 font-medium">
                    {allComplete 
                      ? "You've conquered every challenge in this course. Claim your ultimate reward and mastery!" 
                      : "The ultimate reward awaits. Complete all tasks above to unlock your certificate of mastery."}
                  </p>
                  
                  {allComplete && course.status !== 'completed' && (
                    <button 
                      onClick={handleFinishCourse}
                      className="w-full bg-yellow-500 hover:bg-yellow-400 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-lg shadow-[0_10px_30px_rgba(234,179,8,0.4)] active:scale-95 transition-all flex items-center justify-center gap-3"
                    >
                      CLAIM MASTERY 🎓
                    </button>
                  )}

                  {course.status === 'completed' && (
                    <div className="flex flex-col items-center gap-2 text-green-600">
                      <div className="bg-green-100 p-3 rounded-full">
                        <CheckCircle2 size={32} />
                      </div>
                      <span className="font-black uppercase tracking-widest">Mastery Achieved</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseView;
