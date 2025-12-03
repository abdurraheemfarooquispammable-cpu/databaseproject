import React, { useState, useEffect } from 'react';
import { User, Course, Enrollment } from '../types';
import { db } from '../services/database';
import { Plus, Trash2, UserPlus, Users, BookOpen, Settings, Database, Download, FileText, Search } from 'lucide-react';

interface Props {
  user: User;
}

export const AdminView: React.FC<Props> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<'students' | 'enrollments' | 'instructors' | 'feedback' | 'db'>('students');
  const [students, setStudents] = useState<User[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [instructors, setInstructors] = useState<User[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  
  // Forms state
  const [newStudentId, setNewStudentId] = useState('');
  const [newStudentName, setNewStudentName] = useState('');
  const [enrollStudentId, setEnrollStudentId] = useState('');
  const [enrollCourseId, setEnrollCourseId] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  // Feedback View State
  const [selectedCourseForFeedback, setSelectedCourseForFeedback] = useState<string>('');
  const [detailedFeedback, setDetailedFeedback] = useState<{studentName: string, rating: number, comment: string, timestamp: string}[]>([]);

  useEffect(() => {
    refreshAll();
  }, []);

  useEffect(() => {
    if (activeTab === 'feedback' && courses.length > 0 && !selectedCourseForFeedback) {
        setSelectedCourseForFeedback(courses[0].id);
    }
  }, [activeTab, courses]);

  useEffect(() => {
    if (selectedCourseForFeedback) {
        // Fetch detailed feedback instead of just status
        setDetailedFeedback(db.getCourseFeedbackDetails(selectedCourseForFeedback));
    }
  }, [selectedCourseForFeedback]);

  const refreshAll = () => {
    setStudents(db.getAllStudents());
    setCourses(db.getAllCourses());
    setInstructors(db.getAllInstructors());
    setEnrollments(db.getAllEnrollments());
  };

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (db.addStudent(newStudentId, newStudentName)) {
      setStatusMsg('Student added successfully.');
      setNewStudentId('');
      setNewStudentName('');
      refreshAll();
    } else {
      setStatusMsg('Error: Student ID already exists.');
    }
    setTimeout(() => setStatusMsg(''), 3000);
  };

  const handleEnroll = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      db.enrollStudent(enrollStudentId, enrollCourseId);
      setStatusMsg('Enrollment successful.');
      refreshAll();
    } catch (err: any) {
      setStatusMsg(err.message || 'Enrollment failed.');
    }
    setTimeout(() => setStatusMsg(''), 3000);
  };

  const handleDeenroll = (sid: string, cid: string) => {
    db.deenrollStudent(sid, cid);
    refreshAll();
  };

  const handleAssignInstructor = (courseId: string, instructorId: string) => {
    db.assignInstructor(courseId, instructorId);
    refreshAll();
  };

  const downloadDatabase = () => {
    const data = db.getDatabaseFile();
    const blob = new Blob([data], { type: 'application/x-sqlite3' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `coursepulse_${new Date().toISOString().split('T')[0]}.sqlite`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Administration</h1>
          <p className="text-gray-500">System Control Panel</p>
        </div>
        <div className="text-sm bg-indigo-50 text-indigo-700 font-semibold px-4 py-2 rounded-full border border-indigo-100">
            Admin Mode
        </div>
      </div>

      {statusMsg && (
        <div className="bg-indigo-50 text-indigo-900 p-4 rounded-xl mb-8 border border-indigo-100 flex items-center shadow-sm">
          <div className="w-2 h-2 bg-indigo-500 rounded-full mr-3"></div>
          {statusMsg}
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-8 space-x-1 overflow-x-auto">
        {[
            { id: 'students', label: 'Students', icon: Users },
            { id: 'enrollments', label: 'Enrollments', icon: UserPlus },
            { id: 'instructors', label: 'Assignments', icon: Settings },
            { id: 'feedback', label: 'Reports', icon: FileText },
            { id: 'db', label: 'System', icon: Database },
        ].map(tab => (
            <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-4 px-6 flex items-center font-medium transition-all border-b-2 whitespace-nowrap text-sm ${
                    activeTab === tab.id 
                    ? 'border-indigo-600 text-indigo-600 bg-indigo-50/50 rounded-t-lg' 
                    : 'border-transparent text-gray-500 hover:text-gray-800 hover:bg-gray-50 rounded-t-lg'
                }`}
            >
                <tab.icon className={`w-4 h-4 mr-2 ${activeTab === tab.id ? 'text-indigo-600' : 'text-gray-400'}`} />
                {tab.label}
            </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 min-h-[500px]">
        {/* Manage Students */}
        {activeTab === 'students' && (
          <div className="animate-in fade-in duration-300">
            <div className="mb-8 p-6 bg-gray-50 rounded-xl border border-gray-100">
              <h3 className="font-bold text-gray-800 mb-4 flex items-center">
                  <UserPlus className="w-5 h-5 mr-2 text-indigo-600" /> Register New Student
              </h3>
              <form onSubmit={handleAddStudent} className="flex flex-wrap gap-4 items-end">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">Student ID</label>
                  <input 
                    required 
                    value={newStudentId} 
                    onChange={e => setNewStudentId(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg w-40 focus:ring-2 focus:ring-indigo-500 outline-none" 
                    placeholder="S999" 
                  />
                </div>
                <div className="flex-1 min-w-[200px]">
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">Full Name</label>
                  <input 
                    required 
                    value={newStudentName} 
                    onChange={e => setNewStudentName(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg w-full focus:ring-2 focus:ring-indigo-500 outline-none" 
                    placeholder="Jane Doe" 
                  />
                </div>
                <button type="submit" className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-semibold flex items-center shadow-md shadow-indigo-200">
                  <Plus className="w-4 h-4 mr-2" /> Add Student
                </button>
              </form>
            </div>
            
            <h3 className="font-bold text-gray-900 mb-4 text-lg">Student Directory</h3>
            <div className="overflow-hidden rounded-xl border border-gray-200">
              <table className="w-full text-left border-collapse">
                <thead className="bg-gray-50">
                  <tr className="text-gray-500 text-xs uppercase tracking-wider">
                    <th className="py-3 px-4 font-semibold">ID</th>
                    <th className="py-3 px-4 font-semibold">Name</th>
                    <th className="py-3 px-4 font-semibold">Course Load</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {students.map(s => {
                    const count = enrollments.filter(e => e.studentId === s.id).length;
                    return (
                      <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                        <td className="py-3 px-4 font-mono text-sm font-medium text-gray-700">{s.id}</td>
                        <td className="py-3 px-4 text-gray-900">{s.name}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${count >= 5 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                            {count} / 5
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Enrollments */}
        {activeTab === 'enrollments' && (
          <div className="animate-in fade-in duration-300">
             <div className="mb-8 p-6 bg-gray-50 rounded-xl border border-gray-100">
              <h3 className="font-bold text-gray-800 mb-4 flex items-center">
                  <Settings className="w-5 h-5 mr-2 text-indigo-600" /> Enrollment Controls
              </h3>
              <form onSubmit={handleEnroll} className="flex flex-wrap gap-4 items-end">
                <div className="flex-1 min-w-[200px]">
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">Student</label>
                  <div className="relative">
                      <select 
                        required
                        value={enrollStudentId}
                        onChange={e => setEnrollStudentId(e.target.value)}
                        className="w-full pl-4 pr-8 py-2 border border-gray-300 rounded-lg appearance-none bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                      >
                        <option value="">Select Student</option>
                        {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.id})</option>)}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                      </div>
                  </div>
                </div>
                <div className="flex-1 min-w-[200px]">
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">Course</label>
                  <div className="relative">
                      <select 
                        required
                        value={enrollCourseId}
                        onChange={e => setEnrollCourseId(e.target.value)}
                        className="w-full pl-4 pr-8 py-2 border border-gray-300 rounded-lg appearance-none bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                      >
                        <option value="">Select Course</option>
                        {courses.map(c => <option key={c.id} value={c.id}>{c.name} ({c.id})</option>)}
                      </select>
                       <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                      </div>
                  </div>
                </div>
                <button type="submit" className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-semibold shadow-md shadow-indigo-200">
                  Enroll
                </button>
              </form>
            </div>

            <h3 className="font-bold text-gray-900 mb-4 text-lg">Active Enrollments</h3>
            <div className="overflow-hidden rounded-xl border border-gray-200">
              <table className="w-full text-left border-collapse">
                <thead className="bg-gray-50">
                  <tr className="text-gray-500 text-xs uppercase tracking-wider">
                    <th className="py-3 px-4 font-semibold">Student</th>
                    <th className="py-3 px-4 font-semibold">Course</th>
                    <th className="py-3 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {enrollments.map((e, idx) => {
                        const s = students.find(st => st.id === e.studentId);
                        const c = courses.find(co => co.id === e.courseId);
                        if(!s || !c) return null;
                        return (
                            <tr key={`${e.studentId}-${e.courseId}`} className="hover:bg-gray-50 transition-colors">
                                <td className="py-3 px-4 font-medium text-gray-900">{s.name} <span className="text-gray-400 font-normal ml-1">({s.id})</span></td>
                                <td className="py-3 px-4 text-gray-600">{c.name} <span className="text-gray-400 text-sm ml-1">({c.id})</span></td>
                                <td className="py-3 px-4 text-right">
                                    <button 
                                        onClick={() => handleDeenroll(e.studentId, e.courseId)}
                                        className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition-colors"
                                        title="Remove Enrollment"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </td>
                            </tr>
                        )
                    })}
                    {enrollments.length === 0 && <tr><td colSpan={3} className="py-8 text-center text-gray-400 italic">No active enrollments found in the system.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Assignments */}
        {activeTab === 'instructors' && (
          <div className="animate-in fade-in duration-300">
            <h3 className="font-bold text-gray-900 mb-6 text-lg">Instructor Assignments</h3>
            <div className="overflow-hidden rounded-xl border border-gray-200 shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead className="bg-gray-50">
                   <tr className="text-gray-500 text-xs uppercase tracking-wider">
                    <th className="py-3 px-4 font-semibold">Course ID</th>
                    <th className="py-3 px-4 font-semibold">Course Name</th>
                    <th className="py-3 px-4 font-semibold">Assigned Instructor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {courses.map(c => (
                    <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                      <td className="py-4 px-4 font-mono text-sm text-gray-500">{c.id}</td>
                      <td className="py-4 px-4 font-medium text-gray-900">{c.name}</td>
                      <td className="py-4 px-4">
                        <div className="relative w-64">
                            <select
                            value={c.instructorId || ''}
                            onChange={(e) => handleAssignInstructor(c.id, e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none appearance-none bg-white"
                            >
                            <option value="">-- Unassigned --</option>
                            {instructors.map(i => (
                                <option key={i.id} value={i.id}>{i.name}</option>
                            ))}
                            </select>
                             <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                            </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Reports */}
        {activeTab === 'feedback' && (
            <div className="animate-in fade-in duration-300">
                 <div className="mb-6 flex items-center gap-4 bg-gray-50 p-4 rounded-xl border border-gray-100">
                    <div className="flex items-center gap-2 text-gray-700 font-semibold">
                         <Search className="w-5 h-5" /> Filter by Course:
                    </div>
                    <div className="relative flex-1 max-w-md">
                        <select 
                            value={selectedCourseForFeedback}
                            onChange={(e) => setSelectedCourseForFeedback(e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 appearance-none bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                        >
                            {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                         <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-700">
                            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                        </div>
                    </div>
                 </div>

                 <h3 className="font-bold text-gray-900 mb-4 text-lg">Detailed Feedback Reports</h3>
                 
                 <div className="overflow-hidden rounded-xl border border-gray-200 shadow-sm">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-gray-50">
                            <tr className="text-gray-500 text-xs uppercase tracking-wider">
                                <th className="py-3 px-6 font-semibold w-1/4">Student</th>
                                <th className="py-3 px-6 font-semibold w-24 text-center">Rating</th>
                                <th className="py-3 px-6 font-semibold">Student Comments</th>
                                <th className="py-3 px-6 font-semibold w-32 text-right">Date</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {detailedFeedback.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="py-12 text-center text-gray-400">
                                        No feedback has been submitted for this course yet.
                                    </td>
                                </tr>
                            ) : (
                                detailedFeedback.map((r, i) => (
                                    <tr key={i} className="hover:bg-gray-50 transition-colors bg-white">
                                        <td className="py-4 px-6 align-top">
                                            <div className="font-medium text-gray-900">{r.studentName}</div>
                                        </td>
                                        <td className="py-4 px-6 align-top text-center">
                                            <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm ${
                                                r.rating >= 8 ? 'bg-green-100 text-green-700' :
                                                r.rating >= 5 ? 'bg-blue-100 text-blue-700' :
                                                'bg-red-100 text-red-700'
                                            }`}>
                                                {r.rating}
                                            </span>
                                        </td>
                                        <td className="py-4 px-6 align-top">
                                            <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-wrap">"{r.comment}"</p>
                                        </td>
                                        <td className="py-4 px-6 align-top text-right text-xs text-gray-400">
                                            {new Date(r.timestamp).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                 </div>
            </div>
        )}

        {/* DB Export */}
        {activeTab === 'db' && (
            <div className="flex flex-col items-center justify-center h-full py-20 text-center animate-in fade-in duration-300">
                 <div className="bg-indigo-100 text-indigo-600 w-20 h-20 rounded-full flex items-center justify-center mb-6 shadow-sm">
                    <Database className="w-10 h-10" />
                 </div>
                 <h3 className="text-2xl font-bold text-gray-900 mb-2">Database Management</h3>
                 <p className="text-gray-500 max-w-md mx-auto mb-8 leading-relaxed">
                    Access raw system data. Download the full SQLite database file to perform external analysis or backups.
                 </p>
                 <button 
                    onClick={downloadDatabase}
                    className="inline-flex items-center px-8 py-4 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition transform hover:-translate-y-1 font-semibold shadow-lg"
                 >
                    <Download className="w-5 h-5 mr-3" />
                    Export .sqlite File
                 </button>
            </div>
        )}
      </div>
    </div>
  );
};