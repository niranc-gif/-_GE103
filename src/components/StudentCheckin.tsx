/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Student, Session, AttendanceStatus } from '../types';
import { CheckCircle, Search, ArrowLeft, QrCode, ClipboardCheck, Sparkles, LogOut, Award } from 'lucide-react';
import { motion } from 'motion/react';

interface StudentCheckinProps {
  session: Session;
  students: Student[];
  onCheckin: (studentId: string, status: AttendanceStatus) => void;
  onBackToTeacher: () => void;
}

export default function StudentCheckin({
  session,
  students,
  onCheckin,
  onBackToTeacher,
}: StudentCheckinProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [note, setNote] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [successName, setSuccessName] = useState('');

  // Filter students who are not marked present yet (or let everyone check-in but highlight unmarked)
  const filteredStudents = useMemo(() => {
    if (!students) return [];
    const query = searchQuery.trim().toLowerCase();
    
    return students.filter(s => {
      const matchQuery = s.id.toLowerCase().includes(query) || s.name.toLowerCase().includes(query);
      const isAlreadyPresent = session.attendance[s.id] === 'present';
      return matchQuery && !isAlreadyPresent;
    });
  }, [students, searchQuery, session.attendance]);

  const handleConfirmCheckin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId) return;

    const studentObj = students.find(s => s.id === selectedStudentId);
    const studName = studentObj ? studentObj.name : selectedStudentId;

    // Execute check-in
    onCheckin(selectedStudentId, 'present');

    setSuccessName(studName);
    setIsSuccess(true);
    setSearchQuery('');
    setSelectedStudentId('');
    setNote('');

    // Clear success after 4 seconds
    setTimeout(() => {
      setIsSuccess(false);
    }, 4500);
  };

  const selectedStudentDetails = useMemo(() => {
    return students.find(s => s.id === selectedStudentId);
  }, [selectedStudentId, students]);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col justify-between py-10 px-4 select-none">
      <div className="max-w-md w-full mx-auto space-y-6">
        
        {/* BU Branding/Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 rounded-2xl bg-blue-600 text-white shadow-xl shadow-blue-500/20 mb-2">
            <QrCode className="w-8 h-8 animate-pulse" />
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white flex items-center justify-center gap-2">
            GE103 Student Self Check-In
          </h1>
          <p className="text-xs text-slate-400 font-semibold tracking-wider uppercase">
            ระบบเช็คชื่อเข้าชั้นเรียนด้วยตนเองของนักศึกษา
          </p>
        </div>

        {/* Current Lecture Session Card info */}
        <div className="bg-slate-800/80 border border-slate-700/50 p-5 rounded-2xl">
          <div className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">คาบเรียนที่กำลังเปิดให้เช็คปัจจุบัน</div>
          <h2 className="text-base font-bold text-white mt-1">
            ครั้งที่ {session.number} ({session.date})
          </h2>
          {session.topic && (
            <p className="text-xs text-slate-400 mt-1.5 bg-slate-900/50 p-2 rounded-lg border border-slate-700/30">
              หัวข้อ: {session.topic}
            </p>
          )}

          {/* Reward highlights */}
          <div className="mt-4 flex items-center gap-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-2 rounded-xl text-xs">
            <Award className="w-4 h-4 shrink-0 animate-bounce" />
            <div>
              <b>อัตราเกณฑ์คะแนน:</b> เช็คชื่อ 1 ครั้ง รับคะแนนสะสม <b>1 คะแนนเต็ม</b>
            </div>
          </div>
        </div>

        {/* Live Success Banner */}
        {isSuccess && (
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-emerald-500 text-white p-5 rounded-2xl text-center shadow-lg shadow-emerald-500/20 flex flex-col items-center justify-center space-y-2"
          >
            <CheckCircle className="w-10 h-10 animate-bounce text-white" />
            <h3 className="font-bold text-sm">เช็คชื่อเข้าชั้นเรียนสำเร็จแล้ว!</h3>
            <p className="text-xs opacity-90 font-mono">
              นักศึกษา: {successName}
            </p>
            <span className="text-[10px] bg-slate-950/30 font-bold px-2 py-1 rounded-full inline-block mt-1">
              +1 คะแนนสะสมได้รับแล้วในรายงานวิชา GE103
            </span>
          </motion.div>
        )}

        {/* Check-In Form */}
        {!isSuccess && (
          <form onSubmit={handleConfirmCheckin} className="bg-slate-800 border border-slate-700/40 p-6 rounded-2xl shadow-xl space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 block">
                ขั้นตอนที่ 1: ค้นหารหัสนักศึกษา หรือชื่อจริงของคุณ
              </label>
              
              <div className="relative">
                <input
                  type="text"
                  placeholder="พิมพ์ รหัสนักศึกษา หรือชื่อ-นามสกุล..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSelectedStudentId(''); // reset selection if they type again
                  }}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 pl-9 pr-4 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 text-white"
                />
                <Search className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
              </div>
            </div>

            {/* Dropdown containing filtered results */}
            {searchQuery.trim().length > 0 && !selectedStudentId && (
              <div className="max-h-48 overflow-y-auto bg-slate-900 border border-slate-700 rounded-xl divide-y divide-slate-800 text-xs shadow-inner">
                {filteredStudents.length === 0 ? (
                  <div className="p-3 text-slate-500 text-center">ไม่พบชื่อที่ยังไม่ได้เช็คชื่อ หรือเช็คผ่านไปแล้ว</div>
                ) : (
                  filteredStudents.map(student => (
                    <button
                      key={student.id}
                      type="button"
                      onClick={() => {
                        setSelectedStudentId(student.id);
                        setSearchQuery(`${student.id} - ${student.name}`);
                      }}
                      className="w-full text-left p-2.5 hover:bg-slate-800 transition-colors block text-slate-300 font-semibold"
                    >
                      <span className="text-blue-400 font-bold font-mono">{student.id}</span> — {student.name}
                    </button>
                  ))
                )}
              </div>
            )}

            {/* Step 2: Confirm display and optional note */}
            {selectedStudentId && selectedStudentDetails && (
              <div className="bg-slate-900/50 p-4 rounded-xl border border-blue-500/20 space-y-3.5">
                <div className="text-xs text-blue-400 font-bold flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  ตรวจสอบรายละเอียดของท่าน
                </div>
                <div className="text-xs space-y-1">
                  <div>รหัสนักศึกษา: <span className="font-mono font-bold text-white text-sm">{selectedStudentDetails.id}</span></div>
                  <div>ชื่อ-นามสกุล: <span className="font-bold text-white text-sm">{selectedStudentDetails.name}</span></div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-400">หมายเหตุเพิ่มเติมถึงอาจารย์ผู้สอน (ระบุหรือไม่ก็ได้)</label>
                  <input
                    type="text"
                    placeholder="เช่น นั่งแถวหน้าสุด, ส่งรายงานแล้ว"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-300"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer shadow-lg active:scale-98 transition-all"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>ยืนยันการเข้าร่วมชั้นเรียน ได้รับ 1 คะแนน</span>
                </button>
              </div>
            )}
          </form>
        )}

        {/* Guide / Warning */}
        <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700/30 text-[11px] text-slate-400 leading-relaxed text-center">
          กรุณาตรวจสอบรหัสของท่านให้ถี่ถ้วนก่อนทำการเช็คชื่อ หากเช็คชื่อแทนเพื่อนหรือใช้วิธีที่ไม่เหมาะสมจะถูกพิจารณาตัดคะแนนความประพฤติรายบุคคลตามระเบียบภาควิชา
        </div>

      </div>

      {/* Return back to teacher controller */}
      <div className="max-w-md w-full mx-auto mt-6 text-center">
        <button
          onClick={onBackToTeacher}
          className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-bold inline-flex items-center justify-center gap-2 transition-all active:scale-98 cursor-pointer shadow-xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>ออกจากหน้าจอนักศึกษา (กลับโหมดผู้สอน)</span>
        </button>
      </div>
    </div>
  );
}
