import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppState } from '../store/AppContext';
import { BookOpen, Play, Lock, ChevronLeft } from 'lucide-react';

const BrowseCourses = () => {
  const { state, updateCourse } = useAppState();
  const navigate = useNavigate();

  const handleStartCourse = (courseId: string) => {
    updateCourse(courseId, { status: 'in-progress' });
    navigate(`/course/${courseId}`);
  };

  return (
    <div className="p-4 space-y-6 pb-8">
      <header className="flex items-center gap-4">
        <button onClick={() => navigate('/')} className="text-gray-500">
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-2xl font-black text-gray-900">Browse Courses</h1>
      </header>

      <div className="grid gap-4">
        {state.courses.map(course => (
          <div key={course.id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-4">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-xl ${course.status === 'locked' ? 'bg-gray-100 text-gray-400' : 'bg-blue-50 text-blue-600'}`}>
                  <BookOpen size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">{course.title}</h3>
                  <p className="text-xs text-gray-500 uppercase font-black tracking-widest">{course.flow.length} Lessons</p>
                </div>
              </div>
              <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-md ${
                course.status === 'in-progress' ? 'bg-orange-100 text-orange-600' : 
                course.status === 'completed' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'
              }`}>
                {course.status.replace('-', ' ')}
              </span>
            </div>

            {course.status === 'locked' ? (
              <button 
                onClick={() => handleStartCourse(course.id)}
                className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 active:scale-95 transition-all shadow-md"
              >
                <Play size={16} fill="currentColor" /> Start Learning
              </button>
            ) : (
              <button 
                onClick={() => navigate(`/course/${course.id}`)}
                className="w-full bg-gray-100 text-gray-800 py-3 rounded-xl font-bold flex items-center justify-center gap-2 active:scale-95 transition-all"
              >
                {course.status === 'completed' ? 'Review Course' : 'Continue Learning'}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default BrowseCourses;
