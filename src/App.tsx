/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  GraduationCap, ClipboardList, Users, Sparkles, 
  TrendingUp, CalendarDays, ExternalLink, RefreshCw, CheckCircle, Info, QrCode, X
} from 'lucide-react';
import { Student, Session, AttendanceStatus } from './types';
import { DEFAULT_STUDENTS } from './data/defaultStudents';

// Component Imports
import Dashboard from './components/Dashboard';
import SessionSelector from './components/SessionSelector';
import AttendanceList from './components/AttendanceList';
import RosterManager from './components/RosterManager';
import TeachingTools from './components/TeachingTools';
import HistoryReport from './components/HistoryReport';
import StudentCheckin from './components/StudentCheckin';

export default function App() {
  const [students, setStudents] = useState<Student[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'attendance' | 'roster' | 'tools' | 'report'>('attendance');
  const [isInitialized, setIsInitialized] = useState(false);
  const [dbSize, setDbSize] = useState('0.0KB');

  const [qrModalSession, setQrModalSession] = useState<Session | null>(null);
  const [studentSelfCheckinId, setStudentSelfCheckinId] = useState<string | null>(null);

  // Load check-in query parameters
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sId = params.get('session_id');
    const isCheckin = params.get('checkin');
    if (sId && isCheckin === 'true') {
      setStudentSelfCheckinId(sId);
    }
  }, []);

  // Compute dynamic localStorage usage
  useEffect(() => {
    let bytes = 0;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('ge103_')) {
          bytes += key.length + (localStorage.getItem(key)?.length || 0);
        }
      }
    } catch (e) {
      console.error(e);
    }
    // Set baseline + dynamic size
    const kb = (0.142 + bytes / 1024).toFixed(1);
    setDbSize(`${kb}KB`);
  }, [students, sessions]);

  // 1. Initial State Loading from LocalStorage on mount
  useEffect(() => {
    const loadedStudents = localStorage.getItem('ge103_students');
    const loadedSessions = localStorage.getItem('ge103_sessions');
    const loadedActiveId = localStorage.getItem('ge103_active_session_id');

    let initialStudents = DEFAULT_STUDENTS;
    if (loadedStudents) {
      try {
        initialStudents = JSON.parse(loadedStudents);
      } catch (e) {
        console.error('Failed to parse students:', e);
      }
    }
    setStudents(initialStudents);

    let initialSessions: Session[] = [];
    if (loadedSessions) {
      try {
        initialSessions = JSON.parse(loadedSessions);
      } catch (e) {
        console.error('Failed to parse sessions:', e);
      }
    } else {
      // Bootstrap first demo session with some demo records
      const todayStr = new Date().toISOString().slice(0, 10);
      const demoAttendance: Record<string, AttendanceStatus> = {};
      
      initialStudents.forEach((s, idx) => {
        if (idx % 8 === 0) demoAttendance[s.id] = 'absent';
        else if (idx % 7 === 0) demoAttendance[s.id] = 'leave';
        else if (idx % 5 === 0) demoAttendance[s.id] = 'late';
        else demoAttendance[s.id] = 'present';
      });

      initialSessions = [
        {
          id: 'session-demo-1',
          number: 1,
          date: todayStr,
          topic: 'แนะนำปฐมนิเทศวิชา GE103 (Course Introduction)',
          attendance: demoAttendance
        }
      ];
    }
    setSessions(initialSessions);

    if (loadedActiveId && initialSessions.some(s => s.id === loadedActiveId)) {
      setActiveSessionId(loadedActiveId);
    } else if (initialSessions.length > 0) {
      setActiveSessionId(initialSessions[0].id);
    }

    setIsInitialized(true);
  }, []);

  // 2. State Syncing back to LocalStorage
  useEffect(() => {
    if (!isInitialized) return;
    
    if (students.length > 0) {
      localStorage.setItem('ge103_students', JSON.stringify(students));
    } else {
      localStorage.removeItem('ge103_students');
    }
  }, [students, isInitialized]);

  useEffect(() => {
    if (!isInitialized) return;

    if (sessions.length > 0) {
      localStorage.setItem('ge103_sessions', JSON.stringify(sessions));
    } else {
      localStorage.removeItem('ge103_sessions');
    }
  }, [sessions, isInitialized]);

  useEffect(() => {
    if (!isInitialized) return;

    if (activeSessionId) {
      localStorage.setItem('ge103_active_session_id', activeSessionId);
    } else {
      localStorage.removeItem('ge103_active_session_id');
    }
  }, [activeSessionId, isInitialized]);


  // 3. Active Session Computations
  const activeSession = useMemo(() => {
    return sessions.find(s => s.id === activeSessionId) || null;
  }, [sessions, activeSessionId]);

  // Check if we need to show Student Self Check-in mode
  const selfCheckinSession = useMemo(() => {
    if (!studentSelfCheckinId) return null;
    return sessions.find(s => s.id === studentSelfCheckinId) || null;
  }, [sessions, studentSelfCheckinId]);

  // Compute active stats
  const activeStats = useMemo(() => {
    const stats = {
      present: 0,
      late: 0,
      absent: 0,
      leave: 0,
      total: students.length,
      presentRate: 0
    };

    if (!activeSession) return stats;

    students.forEach((student) => {
      const status = activeSession.attendance[student.id];
      if (status === 'present') stats.present++;
      else if (status === 'late') stats.late++;
      else if (status === 'absent') stats.absent++;
      else if (status === 'leave') stats.leave++;
    });

    const activeTotal = stats.present + stats.late + stats.absent;
    if (activeTotal > 0) {
      // 100% Present, 50% Late, 0% Absent, leave doesn't lower score
      stats.presentRate = Math.round(((stats.present + stats.late * 0.5) / activeTotal) * 100);
    } else if (stats.leave > 0 && stats.leave === stats.total) {
      stats.presentRate = 100;
    }

    return stats;
  }, [students, activeSession]);


  // 4. Client-side Action Handlers
  
  // Update attendance state for single student
  const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
    if (!activeSessionId) return;

    setSessions(prevSessions =>
      prevSessions.map(session => {
        if (session.id === activeSessionId) {
          return {
            ...session,
            attendance: {
              ...session.attendance,
              [studentId]: status
            }
          };
        }
        return session;
      })
    );
  };

  // Quick action: Set all unmarked students to present
  const handleSetAllPresent = () => {
    if (!activeSessionId) return;

    setSessions(prevSessions =>
      prevSessions.map(session => {
        if (session.id === activeSessionId) {
          const updatedAttendance = { ...session.attendance };
          students.forEach((s) => {
            if (!updatedAttendance[s.id]) {
              updatedAttendance[s.id] = 'present';
            }
          });
          return {
            ...session,
            attendance: updatedAttendance
          };
        }
        return session;
      })
    );
  };

  // Quick action: Reset all statuses for the active session
  const handleResetAllStatus = () => {
    if (!activeSessionId) return;
    if (!window.confirm('คุณต้องการยกเลิกและล้างสถานะเช็คชื่อของนักศึกษาทุกคนในคาบนี้ใช่หรือไม่?')) return;

    setSessions(prevSessions =>
      prevSessions.map(session => {
        if (session.id === activeSessionId) {
          return {
            ...session,
            attendance: {}
          };
        }
        return session;
      })
    );
  };

  // Create new learning session
  const handleCreateSession = (number: number, date: string, topic?: string) => {
    const id = `session-${Date.now()}`;
    const newSession: Session = {
      id,
      number,
      date,
      topic,
      attendance: {}
    };

    setSessions(prev => [newSession, ...prev]);
    setActiveSessionId(id);
    setActiveTab('attendance'); // Automatically transition to attendance view
  };

  // Delete a session
  const handleDeleteSession = (id: string, number: number) => {
    if (!window.confirm(`คุณต้องการลบข้อมูลคาบเรียนที่ ครั้งที่ ${number} ใช่หรือไม่?\n(ข้อมูลสถิติของคาบนี้ทั้งหมดจะถูกลบโดยสมบูรณ์)`)) {
      return;
    }

    const filtered = sessions.filter(s => s.id !== id);
    setSessions(filtered);

    // Update active index
    if (activeSessionId === id) {
      if (filtered.length > 0) {
        setActiveSessionId(filtered[0].id);
      } else {
        setActiveSessionId(null);
      }
    }
  };

  // Roster managers update
  const handleUpdateStudents = (updatedStudents: Student[]) => {
    setStudents(updatedStudents);
  };

  // Restore roster back to original Demo setup
  const handleResetToDemo = () => {
    if (window.confirm('คุณต้องการนำเข้ากลุ่มรายชื่อตัวอย่างเพื่อทดสอบระบบเช็คชื่อวิชา GE103 ใช่หรือไม่?')) {
      setStudents(DEFAULT_STUDENTS);
    }
  };

  if (isInitialized && selfCheckinSession) {
    return (
      <StudentCheckin
        session={selfCheckinSession}
        students={students}
        onCheckin={handleStatusChange}
        onBackToTeacher={() => {
          setStudentSelfCheckinId(null);
          try {
            const url = new URL(window.location.href);
            url.searchParams.delete('session_id');
            url.searchParams.delete('checkin');
            window.history.pushState({}, '', url.toString());
          } catch (e) {
            console.error(e);
          }
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans leading-normal selection:bg-blue-100 antialiased flex flex-col justify-between">
      
      {/* 🚀 Header Top banner - Clean Minimalism */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 shrink-0 transition-colors">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 text-white w-10 h-10 rounded-lg flex items-center justify-center font-bold text-xl shadow-lg shadow-blue-200 shrink-0">
              G
            </div>
            <div>
              <h1 className="text-base md:text-lg font-bold text-slate-900 leading-none">
                GE103 Attendance
              </h1>
              <p className="text-xs text-slate-500 font-medium mt-1">
                Client-side Web App System
              </p>
            </div>
          </div>

          {/* Quick status indicators */}
          <div className="flex items-center gap-3 self-start md:self-auto">
            <div className="text-right hidden sm:block">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">System Status</span>
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1 justify-end">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-500" /> Offline Mode Active
              </span>
            </div>
            <div className="h-8 w-[1px] bg-slate-200 hidden sm:block" />
            <a 
              href="https://ai.studio/build" 
              target="_blank" 
              rel="noreferrer" 
              className="px-4 py-1.5 rounded-lg bg-white hover:bg-slate-50 transition-colors text-xs font-semibold flex items-center gap-1.5 border border-slate-200 text-slate-600 shadow-sm"
            >
              <span>AI Studio Build</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
            </a>
          </div>
        </div>
      </header>

      {/* 💻 Primary Navigation tab bar */}
      <nav id="app-navigation" className="bg-white border-b border-slate-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex bg-slate-100 p-1 rounded-lg w-full sm:w-auto overflow-x-auto scrollbar-none gap-0.5">
            
            {/* Tab 1: Attendance checks */}
            <button
              onClick={() => setActiveTab('attendance')}
              className={`py-1.5 px-4 text-xs font-medium rounded-md transition-all cursor-pointer ${
                activeTab === 'attendance'
                  ? 'bg-white shadow-sm text-blue-600'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Session
            </button>

            {/* Tab 2: Student roster */}
            <button
              onClick={() => setActiveTab('roster')}
              className={`py-1.5 px-4 text-xs font-medium rounded-md transition-all cursor-pointer ${
                activeTab === 'roster'
                  ? 'bg-white shadow-sm text-blue-600'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Roster
            </button>

            {/* Tab 3: History & Matrix view */}
            <button
              onClick={() => setActiveTab('report')}
              className={`py-1.5 px-4 text-xs font-medium rounded-md transition-all cursor-pointer ${
                activeTab === 'report'
                  ? 'bg-white shadow-sm text-blue-600'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Report
            </button>

            {/* Tab 4: Teaching Assistant Tools */}
            <button
              onClick={() => setActiveTab('tools')}
              className={`py-1.5 px-4 text-xs font-medium rounded-md transition-all cursor-pointer ${
                activeTab === 'tools'
                  ? 'bg-white shadow-sm text-blue-600'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Tools
            </button>

          </div>

          <div className="hidden sm:flex items-center gap-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50 px-2.5 py-1.5 rounded border border-slate-100">
              GE103 INNOVATION
            </span>
          </div>
        </div>
      </nav>

      {/* 📦 Main Canvas Stage Area */}
      <main className="max-w-7xl w-full mx-auto px-6 py-6 flex-1">
        
        {/* If App is Loading or Not Initialized */}
        {!isInitialized ? (
          <div className="flex flex-col items-center justify-center p-24 text-center">
            <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
            <p className="text-slate-500 text-sm font-semibold mt-3">กำลังเริ่มระบบความจำภายในเครื่อง...</p>
          </div>
        ) : (
          <div className="space-y-6">

            {/* TAB ONE: ATTENDANCE SESSION CHECKS */}
            {activeTab === 'attendance' && (
              <div className="space-y-6">
                
                {/* Session Selector */}
                <SessionSelector
                  sessions={sessions}
                  activeSessionId={activeSessionId}
                  students={students}
                  onSelectSession={setActiveSessionId}
                  onCreateSession={handleCreateSession}
                  onDeleteSession={handleDeleteSession}
                  onOpenQRModal={(session) => setQrModalSession(session)}
                />

                {/* Dashboard summary stats if session displays */}
                {activeSession ? (
                  <>
                    <Dashboard 
                      stats={activeStats} 
                      sessionNumber={activeSession.number} 
                      sessionDate={activeSession.date} 
                    />

                    {/* Quick Warning if list is empty */}
                    {students.length === 0 && (
                      <div className="bg-amber-50 p-4 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-start gap-2">
                        <Info className="w-5 h-5 shrink-0" />
                        <div>
                          <b>ยังไม่มีรายชื่อนักศึกษาในวิชาครึ่งเทอมนี้!</b> เพื่อเช็คชื่อ กรุณาเข้าที่แถบ <b>"จัดการรายชื่อนักศึกษา"</b> เพื่อทำการวางข้อมูลหรือกดยอมรับรายชื่อพรรคพวกตัวอย่างเพื่อทดสอบพฤติกรรมทันที
                        </div>
                      </div>
                    )}

                    {/* Attendance roster list checks */}
                    <AttendanceList
                      students={students}
                      attendance={activeSession.attendance}
                      onStatusChange={handleStatusChange}
                      onSetAllPresent={handleSetAllPresent}
                      onResetAllStatus={handleResetAllStatus}
                    />
                  </>
                ) : (
                  <div className="bg-white p-12 text-center rounded-2xl border border-slate-100 flex flex-col items-center justify-center text-slate-400">
                    <CalendarDays className="w-12 h-12 text-slate-200 stroke-[1.5] mb-2" />
                    <h3 className="text-base font-bold text-slate-600">ยังไม่ได้เริ่มชั่วโมงเรียน</h3>
                    <p className="text-xs text-slate-400 mt-1 max-w-sm">
                      กรุณากดปุ่ม <b>"เพิ่มคาบใหม่"</b> ทางขวาบนเพื่อระบุครั้งที่เรียน วันที่ และประเด็นการสอนวิชา GE103 เพื่อเปิดเช็คชื่อทันที
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* TAB TWO: ROSTER MANAGEMENT */}
            {activeTab === 'roster' && (
              <RosterManager
                students={students}
                onUpdateStudents={handleUpdateStudents}
                onResetToDemo={handleResetToDemo}
              />
            )}

            {/* TAB THREE: CUMULATIVE HISTORY MATRIX & REPORT */}
            {activeTab === 'report' && (
              <HistoryReport
                students={students}
                sessions={sessions}
              />
            )}

            {/* TAB FOUR: CLASSROOM HELPER AIDS AND TOOLS */}
            {activeTab === 'tools' && (
              <TeachingTools
                students={students}
              />
            )}

          </div>
        )}

      </main>

      {/* Bottom Status Bar - Clean Minimalism */}
      <footer className="bg-slate-900 text-slate-400 px-8 py-2.5 flex justify-between items-center shrink-0 mt-6 text-xs">
        <div className="flex items-center gap-4 text-[10px] tracking-widest font-bold">
          <span>SYSTEM: STABLE</span>
          <span className="text-slate-700">|</span>
          <span>STORAGE: {dbSize} / 5MB</span>
          <span className="text-slate-700">|</span>
          <span className="text-emerald-500">OFFLINE MODE ACTIVE</span>
        </div>
        <div className="text-[10px] font-medium hidden sm:block">
          © 2026 GE103 Department of Computer Science
        </div>
      </footer>

      {/* 🔮 QR Code Attendance Modal Overlay */}
      {qrModalSession && (
        <div id="qr-attendance-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 flex flex-col space-y-5 text-slate-800 relative animate-in fade-in zoom-in-95 duration-150">
            
            {/* Close trigger button */}
            <button 
              onClick={() => setQrModalSession(null)}
              className="absolute right-4 top-4 p-1.5 rounded-full hover:bg-slate-100 transition-colors text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header Info */}
            <div className="text-center space-y-1.5">
              <span className="inline-flex px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-100">
                คาบเรียนครั้งที่ {qrModalSession.number}
              </span>
              <h3 className="text-lg font-black text-slate-800">
                QR Code เช็คชื่อเข้าเรียนชั้นเรียน
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                วิชา GE103 ประจำวันที่ {qrModalSession.date}
              </p>
              {qrModalSession.topic && (
                <p className="text-xs text-slate-600 bg-slate-50 px-2.5 py-2 rounded-lg inline-block border border-slate-100 italic">
                  หัวข้อ: {qrModalSession.topic}
                </p>
              )}
            </div>

            {/* Main Interactive QR Frame */}
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex flex-col items-center justify-center space-y-4 shadow-inner relative group">
              
              {/* QR Image fetching live */}
              <div className="w-48 h-48 bg-white p-3 rounded-xl border border-slate-200/60 flex items-center justify-center shadow-xs">
                <img 
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(
                    `${window.location.origin}${window.location.pathname}?session_id=${qrModalSession.id}&checkin=true`
                  )}`} 
                  alt="Students check-in QR Code"
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Status scan indicator */}
              <div className="text-center space-y-1">
                <p className="text-xs font-bold text-slate-700">ให้นักศึกษาสแกนด้วยสมาร์ทโฟน</p>
                <p className="text-[10px] text-slate-400 font-medium font-mono truncate max-w-xs px-2 select-all" title="คัดลอกลิงก์">
                  {`${window.location.origin}${window.location.pathname}?session_id=${qrModalSession.id}&checkin=true`}
                </p>
              </div>
            </div>

            {/* Simulated scan link for preview testing! */}
            <div className="bg-emerald-50/80 border border-emerald-100/80 p-4 rounded-xl space-y-2">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-800 block">🖥️ โหมดจำลอง/ทดสอบระบบ (Simulator):</span>
              <p className="text-xs text-emerald-800 font-medium leading-relaxed">
                เนื่องจากโปรแกรมทำงานแบบ Client-side สมบูรณ์แบบ ท่านสามารถกดปุ่มจำลองด้านล่างเพื่อสลับเป็น <b>"หน้าเช็คชื่อด้วยตัวเองของนักศึกษา"</b> บนเครื่องนี้ได้เลย!
              </p>
              
              <button
                onClick={() => {
                  setStudentSelfCheckinId(qrModalSession.id);
                  setQrModalSession(null);
                  try {
                    const url = new URL(window.location.href);
                    url.searchParams.set('session_id', qrModalSession.id);
                    url.searchParams.set('checkin', 'true');
                    window.history.pushState({}, '', url.toString());
                  } catch (e) {
                    console.error(e);
                  }
                }}
                className="w-full py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer select-none"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>จำลองการเช็คชื่อด้วยตนเอง (Student Portal)</span>
              </button>
            </div>

            {/* Bottom Actions */}
            <div className="flex gap-2">
              <button
                onClick={() => setQrModalSession(null)}
                className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all cursor-pointer select-none"
              >
                ปิดหน้าต่าง
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
