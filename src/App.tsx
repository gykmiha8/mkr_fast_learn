import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AppProvider } from './store/AppContext';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import CourseView from './pages/CourseView';
import TaskView from './pages/TaskView';
import Mentor from './pages/Mentor';
import Vault from './pages/Vault';
import BrowseCourses from './pages/BrowseCourses';

function App() {
  return (
    <AppProvider>
      <Router>
        <div className="min-h-screen bg-gray-50 pt-16 pb-4">
          <Navbar />
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/browse" element={<BrowseCourses />} />
            <Route path="/course/:id" element={<CourseView />} />
            <Route path="/course/:id/task/:taskId" element={<TaskView />} />
            <Route path="/mentor" element={<Mentor />} />
            <Route path="/vault" element={<Vault />} />
          </Routes>
          <Navbar />
        </div>
      </Router>
    </AppProvider>
  );
}

export default App;
