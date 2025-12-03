export enum Role {
  STUDENT = 'STUDENT',
  INSTRUCTOR = 'INSTRUCTOR',
  ADMIN = 'ADMIN'
}

export interface User {
  id: string;
  name: string;
  role: Role;
  password?: string; // Only for instructors/admins
}

export interface Course {
  id: string;
  name: string;
  instructorId: string | null;
  description: string;
}

export interface Enrollment {
  studentId: string;
  courseId: string;
}

export interface Feedback {
  id: string;
  studentId: string;
  courseId: string;
  rating: number; // Overall average rating (1-9)
  responses?: string; // JSON string of specific question ratings
  comment: string;
  timestamp: string;
}

// Stats interface for instructors
export interface CourseStats {
  courseId: string;
  courseName: string;
  averageRating: number;
  totalFeedback: number;
  distribution: { [key: number]: number }; // e.g., { 9: 10, 8: 5 ... }
}