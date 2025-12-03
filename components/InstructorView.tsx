import React, { useState, useEffect } from 'react';
import { User, CourseStats } from '../types';
import { db } from '../services/database';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Star, Users, BookOpen, Activity } from 'lucide-react';

interface Props {
  user: User;
}

export const InstructorView: React.FC<Props> = ({ user }) => {
  const [stats, setStats] = useState<CourseStats[]>([]);

  useEffect(() => {
    const data = db.getInstructorCourses(user.id);
    setStats(data);
  }, [user.id]);

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Instructor Analytics</h1>
        <p className="text-gray-500 mt-1">Real-time performance metrics for {user.name}</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {stats.map((course) => {
           // Transform distribution object { '1': count, ... '9': count } into array for Recharts
           const chartData = Object.entries(course.distribution).map(([rating, count]) => ({
             rating: parseInt(rating),
             count
           }));

           return (
            <div key={course.courseId} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 hover:shadow-lg transition-shadow duration-300">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="bg-blue-50 p-2 rounded-lg text-blue-600">
                        <BookOpen className="w-5 h-5" />
                    </div>
                    <h3 className="font-bold text-xl text-gray-900">{course.courseName}</h3>
                  </div>
                  <p className="text-gray-500 text-sm font-mono bg-gray-100 inline-block px-2 py-1 rounded">{course.courseId}</p>
                </div>
                <div className="text-right">
                  <div className="flex items-center justify-end text-gray-900 font-black text-4xl tracking-tight">
                    {course.averageRating} <span className="text-lg text-gray-400 font-medium ml-2">/ 9.0</span>
                  </div>
                  <div className="flex items-center justify-end text-sm text-gray-500 mt-2 font-medium">
                    <Users className="w-4 h-4 mr-1" />
                    {course.totalFeedback} Response{course.totalFeedback !== 1 ? 's' : ''}
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                        <XAxis 
                            dataKey="rating" 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{fontSize: 12, fill: '#6b7280'}} 
                            label={{ value: 'Score (1-9)', position: 'insideBottom', offset: -5, fontSize: 10, fill: '#9ca3af' }}
                        />
                        <YAxis axisLine={false} tickLine={false} allowDecimals={false} tick={{fontSize: 12, fill: '#6b7280'}} />
                        <Tooltip 
                            cursor={{fill: '#f3f4f6'}} 
                            contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '12px'}} 
                        />
                        <Bar dataKey="count" fill="#4f46e5" radius={[4, 4, 0, 0]} barSize={24} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="text-center mt-2 text-xs text-gray-400 font-medium uppercase tracking-wider">
                      Rating Distribution (Strongly Disagree → Strongly Agree)
                  </div>
              </div>
            </div>
           );
        })}
        {stats.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-20 bg-white rounded-2xl border-2 border-dashed border-gray-200">
             <div className="bg-gray-50 p-4 rounded-full mb-4 text-gray-400">
                <Activity className="w-8 h-8" />
             </div>
            <p className="text-gray-500 font-medium">No active courses or feedback data available.</p>
          </div>
        )}
      </div>
    </div>
  );
};