import React, { useState, useEffect } from 'react';
import { User, Role } from './types';
import { db } from './services/database';
import { StudentView } from './components/StudentView';
import { InstructorView } from './components/InstructorView';
import { AdminView } from './components/AdminView';
import { LogOut, GraduationCap, Lock, Loader2, ArrowRight, ChevronRight, BarChart3, ShieldCheck } from 'lucide-react';

// Landing Page Component
const LandingPage: React.FC<{ onLoginClick: () => void }> = ({ onLoginClick }) => {
  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans">
      <div className="absolute top-0 left-0 right-0 h-[600px] bg-gradient-to-br from-indigo-50 via-white to-white -z-10" />
      
      {/* Navbar */}
      <nav className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-600 text-white p-2 rounded-lg">
             <GraduationCap className="w-6 h-6" />
          </div>
          <span className="text-xl font-bold tracking-tight text-indigo-900">CoursePulse</span>
        </div>
        <button 
          onClick={onLoginClick}
          className="px-6 py-2.5 bg-gray-900 text-white text-sm font-semibold rounded-full hover:bg-gray-800 transition-all shadow-lg hover:shadow-gray-300"
        >
          Enter Portal
        </button>
      </nav>

      {/* Hero */}
      <div className="max-w-7xl mx-auto px-6 py-20 lg:py-32 grid lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-8 animate-in slide-in-from-left duration-700">
          <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight text-gray-900 leading-[1.1]">
            Elevate Academic <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">Feedback.</span>
          </h1>
          <p className="text-xl text-gray-500 max-w-lg leading-relaxed">
            A state-of-the-art centralized platform for course evaluations. Empowering students, instructors, and administrators with real-time insights.
          </p>
          <div className="flex gap-4">
             <button 
                onClick={onLoginClick}
                className="px-8 py-4 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition shadow-xl shadow-indigo-200 flex items-center gap-2 group"
             >
                Get Started <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
             </button>
          </div>
        </div>
        
        {/* Abstract Art / Features Visual */}
        <div className="relative animate-in slide-in-from-right duration-700 hidden lg:block">
           <div className="absolute inset-0 bg-gradient-to-tr from-indigo-100 to-purple-100 rounded-3xl transform rotate-3 scale-95 opacity-50"></div>
           <div className="bg-white p-8 rounded-3xl shadow-2xl border border-gray-100 relative z-10 grid gap-6 grid-cols-2">
              <div className="bg-gray-50 p-6 rounded-2xl">
                 <BarChart3 className="w-8 h-8 text-indigo-500 mb-4" />
                 <h3 className="font-bold text-gray-900">Analytics</h3>
                 <p className="text-sm text-gray-500 mt-2">Real-time rating distribution and sentiment tracking.</p>
              </div>
              <div className="bg-gray-50 p-6 rounded-2xl">
                 <ShieldCheck className="w-8 h-8 text-green-500 mb-4" />
                 <h3 className="font-bold text-gray-900">Secure</h3>
                 <p className="text-sm text-gray-500 mt-2">Role-based access control for students and faculty.</p>
              </div>
              <div className="col-span-2 bg-indigo-600 p-8 rounded-2xl text-white">
                 <div className="flex items-center justify-between mb-4">
                    <span className="font-bold text-lg">Student Feedback</span>
                    <span className="bg-white/20 px-2 py-1 rounded text-xs">Live</span>
                 </div>
                 <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                    <div className="h-full bg-white w-3/4"></div>
                 </div>
                 <div className="flex justify-between mt-2 text-sm opacity-80">
                    <span>Response Rate</span>
                    <span>75%</span>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'landing' | 'login' | 'app'>('landing');
  
  // Login Form State
  const [loginRole, setLoginRole] = useState<Role>(Role.STUDENT);
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    // Initialize SQLite Database
    db.init()
      .then(() => setLoading(false))
      .catch((err) => {
        console.error(err);
        setLoading(false); 
      });
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    let loggedUser: User | null = null;
    
    if (loginRole === Role.STUDENT) {
      loggedUser = db.authenticateStudent(id);
    } else if (loginRole === Role.INSTRUCTOR) {
      loggedUser = db.authenticateInstructor(id, password);
    } else if (loginRole === Role.ADMIN) {
      loggedUser = db.authenticateAdmin(id, password);
    }

    if (loggedUser) {
      setUser(loggedUser);
      setView('app');
      setId('');
      setPassword('');
    } else {
      setError('Invalid credentials. Please try again.');
    }
  };

  const handleLogout = () => {
    setUser(null);
    setView('landing');
    setLoginRole(Role.STUDENT);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white flex-col gap-4">
        <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
      </div>
    );
  }

  // --- Landing View ---
  if (view === 'landing') {
    return <LandingPage onLoginClick={() => setView('login')} />;
  }

  // --- Login View ---
  if (view === 'login') {
    return (
      <div className="min-h-screen flex bg-white font-sans">
        {/* Left Panel - Visuals */}
        <div className="hidden lg:flex lg:w-1/2 relative bg-indigo-900 overflow-hidden items-center justify-center">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 to-purple-900 opacity-90"></div>
            <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center mix-blend-overlay"></div>
            <div className="relative z-10 p-12 text-white max-w-lg">
                <h2 className="text-4xl font-bold mb-6">Welcome to CoursePulse.</h2>
                <p className="text-indigo-100 text-lg leading-relaxed mb-8">
                    Access your course evaluations, track performance metrics, and manage academic feedback securely in one place.
                </p>
                <div className="flex gap-4">
                    <div className="flex -space-x-4">
                        <div className="w-10 h-10 rounded-full border-2 border-indigo-900 bg-gray-200"></div>
                        <div className="w-10 h-10 rounded-full border-2 border-indigo-900 bg-gray-300"></div>
                        <div className="w-10 h-10 rounded-full border-2 border-indigo-900 bg-gray-400"></div>
                    </div>
                    <p className="text-sm text-indigo-200 self-center">Trusted by 500+ Faculty Members</p>
                </div>
            </div>
        </div>

        {/* Right Panel - Login Form */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-gray-50">
            <div className="w-full max-w-md bg-white p-10 rounded-3xl shadow-xl animate-in slide-in-from-bottom-10 duration-500">
                <button 
                    onClick={() => setView('landing')} 
                    className="mb-8 text-gray-400 hover:text-indigo-600 flex items-center gap-1 text-sm font-medium transition-colors"
                >
                    <ArrowRight className="w-4 h-4 rotate-180" /> Back to Home
                </button>

                <div className="mb-10">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Sign In</h1>
                    <p className="text-gray-500">Please enter your credentials to continue.</p>
                </div>

                {/* Role Toggles */}
                <div className="grid grid-cols-3 gap-2 p-1 bg-gray-100 rounded-xl mb-8">
                     {[Role.STUDENT, Role.INSTRUCTOR, Role.ADMIN].map((role) => (
                         <button
                            key={role}
                            onClick={() => { setLoginRole(role); setError(''); }}
                            className={`py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all duration-200 ${
                                loginRole === role 
                                ? 'bg-white text-indigo-600 shadow-sm' 
                                : 'text-gray-400 hover:text-gray-600'
                            }`}
                         >
                            {role}
                         </button>
                     ))}
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                    <div className="space-y-2">
                         <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">
                            {loginRole === Role.STUDENT ? 'Student ID' : 'User ID'}
                         </label>
                         <input 
                            type="text" 
                            required
                            value={id}
                            onChange={(e) => setId(e.target.value)}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all font-medium text-gray-900"
                            placeholder={loginRole === Role.STUDENT ? "S001" : "I001"}
                         />
                    </div>

                    {loginRole !== Role.STUDENT && (
                        <div className="space-y-2">
                             <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Password</label>
                             <div className="relative">
                                <input 
                                    type="password" 
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all font-medium text-gray-900"
                                    placeholder="••••••••"
                                />
                                <Lock className="w-4 h-4 text-gray-400 absolute right-4 top-3.5" />
                             </div>
                        </div>
                    )}

                    {error && (
                        <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg flex items-center animate-pulse">
                            <span className="w-1.5 h-1.5 bg-red-500 rounded-full mr-2"></span>
                            {error}
                        </div>
                    )}

                    <button 
                        type="submit" 
                        className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-indigo-200 hover:shadow-indigo-300 active:scale-[0.98] flex items-center justify-center gap-2"
                    >
                        Access Portal <ChevronRight className="w-4 h-4" />
                    </button>
                </form>

                <div className="mt-8 pt-6 border-t border-gray-100 text-center">
                    <p className="text-xs text-gray-400">
                        Demo Accounts: <span className="font-mono text-gray-500">S001</span> (Student), <span className="font-mono text-gray-500">I001 / password123</span> (Instructor), <span className="font-mono text-gray-500">ADMIN / admin</span>
                    </p>
                </div>
            </div>
        </div>
      </div>
    );
  }

  // --- Main App View ---
  if (!user) return null; // Should not happen based on view logic

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 font-sans">
      {/* App Navbar */}
      <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView('landing')}>
             <div className="bg-indigo-100 p-1.5 rounded-lg text-indigo-700">
                <GraduationCap className="w-5 h-5" />
             </div>
             <span className="font-bold text-gray-900 tracking-tight">CoursePulse</span>
          </div>

          <div className="flex items-center gap-6">
             <div className="hidden sm:block text-right">
                <div className="text-sm font-bold text-gray-900">{user.name}</div>
                <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{user.role}</div>
             </div>
             <div className="h-8 w-px bg-gray-200 hidden sm:block"></div>
             <button
                onClick={handleLogout}
                className="group flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-red-600 transition-colors"
             >
                <LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                <span className="hidden sm:inline">Sign Out</span>
             </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-grow py-8 animate-in fade-in duration-500">
        {user.role === Role.STUDENT && <StudentView user={user} />}
        {user.role === Role.INSTRUCTOR && <InstructorView user={user} />}
        {user.role === Role.ADMIN && <AdminView user={user} />}
      </main>

      <footer className="bg-white border-t border-gray-200 py-8">
        <div className="max-w-7xl mx-auto px-6 text-center text-gray-400 text-sm">
          <p>&copy; {new Date().getFullYear()} CoursePulse Systems.</p>
          <p className="mt-1 text-xs">Powered by SQLite (WASM) & React</p>
        </div>
      </footer>
    </div>
  );
};

export default App;