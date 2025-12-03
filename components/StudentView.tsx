import React, { useState, useEffect } from 'react';
import { User, Course } from '../types';
import { db } from '../services/database';
import { MessageSquare, CheckCircle, AlertCircle, X, ChevronRight } from 'lucide-react';

interface Props {
  user: User;
}

const FEEDBACK_QUESTIONS = [
  "The course learning objectives were clear and achievable.",
  "The instructor explained complex concepts effectively.",
  "The course materials (slides, readings) were helpful.",
  "The assignments contributed to my understanding of the subject.",
  "The grading was fair, transparent, and timely.",
  "The instructor was accessible for questions and support.",
  "I am satisfied with the overall quality of this course."
];

export const StudentView: React.FC<Props> = ({ user }) => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  
  // State for multiple question ratings. Key is index 0-6.
  const [ratings, setRatings] = useState<Record<number, number>>({});
  
  const [comment, setComment] = useState('');
  const [submittedCourses, setSubmittedCourses] = useState<Set<string>>(new Set());
  const [msg, setMsg] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    refreshData();
  }, [user.id]);

  useEffect(() => {
    // Reset ratings when modal opens
    if (selectedCourse) {
        const initialRatings: Record<number, number> = {};
        FEEDBACK_QUESTIONS.forEach((_, idx) => initialRatings[idx] = 5);
        setRatings(initialRatings);
        setComment('');
    }
  }, [selectedCourse]);

  const refreshData = () => {
    const enrolled = db.getStudentEnrollments(user.id);
    setCourses(enrolled);
    
    // Check which ones have feedback
    const submittedSet = new Set<string>();
    enrolled.forEach(c => {
      if (db.hasSubmittedFeedback(user.id, c.id)) {
        submittedSet.add(c.id);
      }
    });
    setSubmittedCourses(submittedSet);
  };

  const setQuestionRating = (index: number, value: number) => {
    setRatings(prev => ({ ...prev, [index]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse) return;

    try {
      const success = db.submitFeedback(user.id, selectedCourse.id, ratings, comment);
      if (success) {
        setMsg({ type: 'success', text: 'Feedback submitted successfully!' });
        refreshData();
        setSelectedCourse(null);
      } else {
        setMsg({ type: 'error', text: 'You have already submitted feedback for this course.' });
      }
    } catch (err) {
      setMsg({ type: 'error', text: 'An error occurred.' });
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Student Dashboard</h1>
          <p className="text-gray-500 mt-1">Welcome back, {user.name} ({user.id})</p>
        </div>
      </div>

      {msg && (
        <div className={`p-4 mb-6 rounded-lg flex items-center shadow-sm border ${msg.type === 'success' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
          {msg.type === 'success' ? <CheckCircle className="w-5 h-5 mr-3" /> : <AlertCircle className="w-5 h-5 mr-3" />}
          <span className="font-medium">{msg.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map(course => {
          const isSubmitted = submittedCourses.has(course.id);
          return (
            <div key={course.id} className="group bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-xl transition-all duration-300">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-600">
                    {course.id}
                  </span>
                  {isSubmitted ? (
                    <span className="inline-flex items-center text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-md">
                      <CheckCircle className="w-3 h-3 mr-1" /> Completed
                    </span>
                  ) : (
                    <span className="inline-flex items-center text-xs font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-md">
                      Pending
                    </span>
                  )}
                </div>
                <h4 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-indigo-600 transition-colors">{course.name}</h4>
                <p className="text-gray-500 text-sm mb-6 line-clamp-2 h-10">{course.description}</p>
                
                <button
                  onClick={() => setSelectedCourse(course)}
                  disabled={isSubmitted}
                  className={`w-full py-3 px-4 rounded-xl flex items-center justify-center font-semibold transition-all duration-200 ${
                    isSubmitted 
                    ? 'bg-gray-50 text-gray-400 cursor-not-allowed border border-gray-100' 
                    : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200'
                  }`}
                >
                  <MessageSquare className="w-4 h-4 mr-2" />
                  {isSubmitted ? 'Feedback Sent' : 'Start Evaluation'}
                </button>
              </div>
            </div>
          );
        })}
        {courses.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-16 bg-white rounded-2xl border-2 border-dashed border-gray-200">
            <div className="bg-gray-50 p-4 rounded-full mb-4">
               <MessageSquare className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">No courses found</h3>
            <p className="text-gray-500">You are not enrolled in any courses yet.</p>
          </div>
        )}
      </div>

      {/* Modern Feedback Modal */}
      {selectedCourse && (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-4xl shadow-2xl relative animate-in fade-in zoom-in duration-200 my-8 flex flex-col max-h-[90vh]">
            
            {/* Header */}
            <div className="p-8 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white z-10 rounded-t-2xl">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-1">Course Evaluation</h2>
                    <p className="text-gray-500 text-sm">{selectedCourse.name} ({selectedCourse.id})</p>
                </div>
                <button 
                    onClick={() => setSelectedCourse(null)}
                    className="text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-gray-100 transition"
                >
                    <X className="w-6 h-6" />
                </button>
            </div>

            {/* Scrollable Content */}
            <div className="p-8 overflow-y-auto custom-scrollbar">
                <form onSubmit={handleSubmit} id="feedbackForm">
                    <div className="space-y-8">
                        {FEEDBACK_QUESTIONS.map((question, idx) => (
                            <div key={idx} className="bg-gray-50 p-6 rounded-xl border border-gray-100 transition-colors hover:border-indigo-100 hover:bg-indigo-50/30">
                                <div className="flex gap-4 mb-4">
                                    <span className="flex-shrink-0 w-8 h-8 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center font-bold text-sm">
                                        {idx + 1}
                                    </span>
                                    <label className="text-lg font-semibold text-gray-800 pt-0.5">
                                        {question}
                                    </label>
                                </div>
                                
                                <div className="ml-12">
                                    <div className="flex flex-wrap gap-1 sm:gap-2 justify-between max-w-2xl">
                                        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((val) => (
                                            <button
                                                key={val}
                                                type="button"
                                                onClick={() => setQuestionRating(idx, val)}
                                                className={`
                                                    w-8 h-8 sm:w-12 sm:h-12 rounded-lg flex items-center justify-center text-sm sm:text-lg font-bold transition-all duration-200
                                                    ${ratings[idx] === val 
                                                        ? 'bg-indigo-600 text-white shadow-lg ring-2 ring-indigo-200 ring-offset-2' 
                                                        : 'bg-white border border-gray-200 text-gray-500 hover:border-indigo-300 hover:text-indigo-600'
                                                    }
                                                `}
                                            >
                                                {val}
                                            </button>
                                        ))}
                                    </div>
                                    <div className="flex justify-between text-[10px] sm:text-xs font-bold uppercase tracking-wide text-gray-400 mt-2 max-w-2xl px-1">
                                        <span>Strongly Disagree</span>
                                        <span>Strongly Agree</span>
                                    </div>
                                </div>
                            </div>
                        ))}

                        <div className="pt-4">
                            <label className="block text-sm font-semibold text-gray-700 mb-2 ml-1">Additional Comments</label>
                            <textarea
                            required
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            className="w-full px-6 py-4 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none h-32 resize-none transition-all placeholder-gray-400 text-gray-700"
                            placeholder="Please share any other thoughts about the course structure, instructor, or content..."
                            />
                        </div>
                    </div>
                </form>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-100 bg-gray-50 rounded-b-2xl flex gap-4 sticky bottom-0 z-10">
                <button
                  type="button"
                  onClick={() => setSelectedCourse(null)}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-100 font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="feedbackForm"
                  className="flex-1 px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 font-semibold shadow-lg shadow-indigo-200 transition transform active:scale-[0.98] flex items-center justify-center gap-2"
                >
                  Submit Evaluation <ChevronRight className="w-4 h-4" />
                </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};