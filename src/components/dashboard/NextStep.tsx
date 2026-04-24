import React from 'react';
import { Link } from 'react-router-dom';
import { PlayCircle } from 'lucide-react';

interface NextStepProps {
  courses: any[];
}

const NextStep: React.FC<NextStepProps> = ({ courses }) => {
  const currentCourse = courses.find(c => c.status === 'in-progress');
  const nextTask = currentCourse?.flow.find((t: any) => t.status === 'incomplete');

  if (!currentCourse || !nextTask) {
    return (
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center space-y-3">
        <p className="italic text-gray-400">No active tasks. Start a new course!</p>
        <Link 
          to="/browse" 
          className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-full font-bold text-sm shadow-md active:scale-95 transition-all"
        >
          Browse Courses
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-blue-600 p-4 rounded-xl shadow-md text-white">
      <h3 className="text-blue-200 text-xs font-bold uppercase mb-1">Continue Learning</h3>
      <div className="flex justify-between items-center">
        <div>
          <div className="font-bold text-lg leading-tight">{nextTask.title}</div>
          <div className="text-blue-200 text-sm">{currentCourse.title}</div>
        </div>
        <Link to={`/course/${currentCourse.id}`} className="bg-white text-blue-600 p-2 rounded-full shadow-lg">
          <PlayCircle size={24} fill="currentColor" stroke="white" />
        </Link>
      </div>
    </div>
  );
};

export default NextStep;
