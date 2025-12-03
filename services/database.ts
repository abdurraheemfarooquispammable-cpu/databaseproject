import { User, Course, Enrollment, Feedback, Role, CourseStats } from '../types';

declare var initSqlJs: any;

class SqliteService {
  private db: any = null;
  private initialized: boolean = false;

  async init(): Promise<void> {
    if (this.initialized) return;

    try {
      const SQL = await initSqlJs({
        locateFile: (file: string) => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/${file}`
      });

      const savedDb = localStorage.getItem('coursepulse_sqlite_db');
      
      if (savedDb) {
        // Load existing DB
        const binary = this.base64ToUint8Array(savedDb);
        this.db = new SQL.Database(binary);
        
        // Migration: Ensure 'responses' column exists for existing users
        try {
            this.db.run("ALTER TABLE feedback ADD COLUMN responses TEXT");
        } catch (e) {
            // Column likely exists or error is harmless in this context
        }
      } else {
        // Create new DB
        this.db = new SQL.Database();
        this.seed();
        this.save();
      }
      
      this.initialized = true;
      console.log("SQLite Database Initialized");
    } catch (err) {
      console.error("Failed to initialize SQLite:", err);
      throw err;
    }
  }

  // --- Persistence Helpers ---
  private save() {
    if (!this.db) return;
    const binary = this.db.export();
    const str = this.uint8ArrayToBase64(binary);
    localStorage.setItem('coursepulse_sqlite_db', str);
  }

  private base64ToUint8Array(base64: string): Uint8Array {
    const binaryString = window.atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  }

  private uint8ArrayToBase64(bytes: Uint8Array): string {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
  }

  getDatabaseFile(): Uint8Array {
      return this.db.export();
  }

  // --- Query Helpers ---
  private run(sql: string, params: any[] = []) {
    this.db.run(sql, params);
    this.save(); // Auto-save on writes
  }

  private query<T>(sql: string, params: any[] = []): T[] {
    const res = this.db.exec(sql, params);
    if (res.length === 0) return [];
    
    const columns = res[0].columns;
    const values = res[0].values;
    
    return values.map((row: any[]) => {
      const obj: any = {};
      columns.forEach((col: string, i: number) => {
        // Convert snake_case DB columns to camelCase JS props if needed,
        // but for simplicity we'll keep mapping manually or strict naming.
        // Let's rely on aliases in SQL or manual mapping in methods.
        obj[col] = row[i];
      });
      return obj as T;
    });
  }

  private seed() {
    // Enable foreign keys
    this.db.run("PRAGMA foreign_keys = ON;");

    // Create Tables
    this.db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        role TEXT NOT NULL,
        password TEXT
      );
    `);

    this.db.run(`
      CREATE TABLE IF NOT EXISTS courses (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        instructor_id TEXT,
        FOREIGN KEY(instructor_id) REFERENCES users(id)
      );
    `);

    this.db.run(`
      CREATE TABLE IF NOT EXISTS enrollments (
        student_id TEXT,
        course_id TEXT,
        PRIMARY KEY (student_id, course_id),
        FOREIGN KEY(student_id) REFERENCES users(id),
        FOREIGN KEY(course_id) REFERENCES courses(id)
      );
    `);

    this.db.run(`
      CREATE TABLE IF NOT EXISTS feedback (
        id TEXT PRIMARY KEY,
        student_id TEXT,
        course_id TEXT,
        rating REAL,
        responses TEXT,
        comment TEXT,
        timestamp TEXT,
        UNIQUE(student_id, course_id),
        FOREIGN KEY(student_id) REFERENCES users(id),
        FOREIGN KEY(course_id) REFERENCES courses(id)
      );
    `);

    // Insert Dummy Data
    const users = [
      ['S001', 'Alice Johnson', 'STUDENT', null],
      ['S002', 'Bob Smith', 'STUDENT', null],
      ['S003', 'Charlie Brown', 'STUDENT', null],
      ['S004', 'Diana Prince', 'STUDENT', null],
      ['S005', 'Evan Wright', 'STUDENT', null],
      ['I001', 'Dr. Sarah Connor', 'INSTRUCTOR', 'password123'],
      ['I002', 'Prof. Alan Grant', 'INSTRUCTOR', 'password123'],
      ['I003', 'Dr. Ellie Sattler', 'INSTRUCTOR', 'password123'],
      ['ADMIN', 'System Administrator', 'ADMIN', 'admin']
    ];

    users.forEach(u => this.db.run("INSERT INTO users (id, name, role, password) VALUES (?, ?, ?, ?)", u));

    const courses = [
      ['CS101', 'Intro to Computer Science', 'I001', 'Basics of programming and algorithms.'],
      ['MATH202', 'Linear Algebra', 'I002', 'Vectors, matrices, and spaces.'],
      ['PHYS101', 'General Physics I', 'I003', 'Mechanics and Thermodynamics.'],
      ['HIST105', 'World History', 'I001', 'A survey of global history.'],
      ['ART303', 'Modern Art', 'I002', 'Art history from 1860s to 1970s.']
    ];

    courses.forEach(c => this.db.run("INSERT INTO courses (id, name, instructor_id, description) VALUES (?, ?, ?, ?)", c));

    const enrollments = [
      ['S001', 'CS101'], ['S001', 'MATH202'],
      ['S002', 'CS101'],
      ['S003', 'PHYS101'],
      ['S004', 'HIST105'],
      ['S005', 'ART303']
    ];

    enrollments.forEach(e => this.db.run("INSERT INTO enrollments (student_id, course_id) VALUES (?, ?)", e));

    const feedbacks = [
      [`F${Date.now()}_1`, 'S002', 'CS101', 9, JSON.stringify({0:9,1:9,2:9,3:9,4:9,5:9,6:9}), 'Excellent course! Exceeded expectations.', new Date().toISOString()],
      [`F${Date.now()}_2`, 'S003', 'PHYS101', 7, JSON.stringify({0:7,1:7,2:7,3:7,4:7,5:7,6:7}), 'Good but challenging.', new Date().toISOString()]
    ];

    feedbacks.forEach(f => this.db.run("INSERT INTO feedback (id, student_id, course_id, rating, responses, comment, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?)", f));
  }

  // --- Auth ---
  authenticateStudent(id: string): User | null {
    const res = this.query<User>("SELECT * FROM users WHERE id = ? AND role = 'STUDENT'", [id]);
    return res.length ? res[0] : null;
  }

  authenticateInstructor(id: string, password: string): User | null {
    const res = this.query<User>("SELECT * FROM users WHERE id = ? AND password = ? AND role = 'INSTRUCTOR'", [id, password]);
    return res.length ? res[0] : null;
  }

  authenticateAdmin(id: string, password: string): User | null {
    const res = this.query<User>("SELECT * FROM users WHERE id = ? AND password = ? AND role = 'ADMIN'", [id, password]);
    return res.length ? res[0] : null;
  }

  // --- Student Ops ---
  getStudentEnrollments(studentId: string): Course[] {
    return this.query<Course>(`
      SELECT c.id, c.name, c.instructor_id as instructorId, c.description 
      FROM courses c 
      JOIN enrollments e ON c.id = e.course_id 
      WHERE e.student_id = ?
    `, [studentId]);
  }

  hasSubmittedFeedback(studentId: string, courseId: string): boolean {
    const res = this.query("SELECT id FROM feedback WHERE student_id = ? AND course_id = ?", [studentId, courseId]);
    return res.length > 0;
  }

  submitFeedback(studentId: string, courseId: string, ratings: Record<number, number>, comment: string): boolean {
    if (this.hasSubmittedFeedback(studentId, courseId)) return false;

    const id = `F${Date.now()}`;
    const timestamp = new Date().toISOString();
    const responsesJson = JSON.stringify(ratings);
    
    // Calculate Average
    const values = Object.values(ratings);
    const sum = values.reduce((a, b) => a + b, 0);
    const avg = values.length > 0 ? parseFloat((sum / values.length).toFixed(2)) : 0;
    
    this.run(
      "INSERT INTO feedback (id, student_id, course_id, rating, responses, comment, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?)", 
      [id, studentId, courseId, avg, responsesJson, comment, timestamp]
    );
    return true;
  }

  // --- Instructor Ops ---
  getInstructorCourses(instructorId: string): CourseStats[] {
    const myCourses = this.query<Course>("SELECT id, name FROM courses WHERE instructor_id = ?", [instructorId]);

    return myCourses.map(course => {
      // We use the 'rating' column which now stores the average of the 7 questions
      const result = this.query<{count: number, avg: number}>(`
        SELECT COUNT(*) as count, AVG(rating) as avg 
        FROM feedback 
        WHERE course_id = ?
      `, [course.id]);
      
      const { count, avg } = result[0];
      
      // Distribution - we round the average rating to get the distribution bin
      const distRes = this.query<{rating: number, cnt: number}>(`
        SELECT CAST(ROUND(rating) AS INTEGER) as rating, COUNT(*) as cnt 
        FROM feedback 
        WHERE course_id = ? 
        GROUP BY CAST(ROUND(rating) AS INTEGER)
      `, [course.id]);
      
      // Initialize distribution for 1-9 scale
      const distribution: {[key: number]: number} = {};
      for(let i=1; i<=9; i++) distribution[i] = 0;

      distRes.forEach(r => {
        if(r.rating >= 1 && r.rating <= 9) {
            distribution[r.rating] = r.cnt;
        }
      });

      return {
        courseId: course.id,
        courseName: course.name,
        averageRating: avg ? parseFloat(avg.toFixed(1)) : 0,
        totalFeedback: count,
        distribution
      };
    });
  }

  // --- Admin Ops ---
  getAllStudents(): User[] { return this.query<User>("SELECT id, name, role FROM users WHERE role = 'STUDENT'"); }
  getAllInstructors(): User[] { return this.query<User>("SELECT id, name, role, password FROM users WHERE role = 'INSTRUCTOR'"); }
  getAllAdmins(): User[] { return this.query<User>("SELECT id, name, role, password FROM users WHERE role = 'ADMIN'"); }
  getAllCourses(): Course[] { return this.query<Course>("SELECT id, name, instructor_id as instructorId, description FROM courses"); }
  
  getAllEnrollments(): Enrollment[] { 
    return this.query<Enrollment>("SELECT student_id as studentId, course_id as courseId FROM enrollments"); 
  }
  
  getAllFeedback(): Feedback[] {
    return this.query<Feedback>("SELECT id, student_id as studentId, course_id as courseId, rating, comment, timestamp FROM feedback");
  }

  addStudent(id: string, name: string): boolean {
    const existing = this.query("SELECT id FROM users WHERE id = ?", [id]);
    if (existing.length > 0) return false;
    
    this.run("INSERT INTO users (id, name, role) VALUES (?, ?, 'STUDENT')", [id, name]);
    return true;
  }

  enrollStudent(studentId: string, courseId: string): boolean {
    const existing = this.query("SELECT * FROM enrollments WHERE student_id = ? AND course_id = ?", [studentId, courseId]);
    if (existing.length > 0) return false;

    const counts = this.query<{cnt: number}>("SELECT COUNT(*) as cnt FROM enrollments WHERE student_id = ?", [studentId]);
    if (counts[0].cnt >= 5) throw new Error("Student is already enrolled in 5 courses.");

    this.run("INSERT INTO enrollments (student_id, course_id) VALUES (?, ?)", [studentId, courseId]);
    return true;
  }

  deenrollStudent(studentId: string, courseId: string) {
    this.run("DELETE FROM enrollments WHERE student_id = ? AND course_id = ?", [studentId, courseId]);
  }

  assignInstructor(courseId: string, instructorId: string) {
    const inst = instructorId === '' ? null : instructorId;
    this.run("UPDATE courses SET instructor_id = ? WHERE id = ?", [inst, courseId]);
  }

  // Enhanced feedback retrieval for Admins
  getCourseFeedbackDetails(courseId: string): { studentName: string, rating: number, comment: string, timestamp: string }[] {
    const res = this.query<{studentName: string, rating: number, comment: string, timestamp: string}>(`
      SELECT u.name as studentName, f.rating, f.comment, f.timestamp
      FROM feedback f
      JOIN users u ON f.student_id = u.id
      WHERE f.course_id = ?
      ORDER BY f.timestamp DESC
    `, [courseId]);
    return res;
  }

  getFeedbackStatus(courseId: string): { studentId: string, studentName: string, submitted: boolean }[] {
    const rows = this.query<{studentId: string, name: string, fbId: string}>(`
      SELECT e.student_id as studentId, u.name, f.id as fbId
      FROM enrollments e
      JOIN users u ON e.student_id = u.id
      LEFT JOIN feedback f ON e.student_id = f.student_id AND e.course_id = f.course_id
      WHERE e.course_id = ?
    `, [courseId]);

    return rows.map(r => ({
      studentId: r.studentId,
      studentName: r.name,
      submitted: !!r.fbId
    }));
  }
}

export const db = new SqliteService();