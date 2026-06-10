/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Student, Session } from '../types';
import { exportToCSV, getStatusLabelThai } from '../utils/csv';
import { 
  FileSpreadsheet, ClipboardCheck, ArrowDownToLine, 
  BookOpen, Heart, CalendarRange, ArrowUpDown
} from 'lucide-react';

interface HistoryReportProps {
  students: Student[];
  sessions: Session[];
}

export default function HistoryReport({ students, sessions }: HistoryReportProps) {
  const sortedSessions = [...sessions].sort((a, b) => a.number - b.number);

  // Trigger Excel UTF-8 BOM CSV Download
  const handleExport = () => {
    if (students.length === 0) {
      alert('ไม่สามารถดาวน์โหลดได้เนื่องจากไม่มีรายชื่อนักศึกษาในระบบ');
      return;
    }
    const { fileName, content } = exportToCSV(students, sessions);
    
    // browser download link trigger
    const link = document.createElement('a');
    const url = URL.createObjectURL(content);
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Helper to find attendance rate per student
  const getStudentStats = (studentId: string) => {
    let present = 0;
    let late = 0;
    let absent = 0;
    let leave = 0;
    let checked = 0;

    for (const s of sortedSessions) {
      const status = s.attendance[studentId];
      if (status) {
        checked++;
        if (status === 'present') present++;
        else if (status === 'late') late++;
        else if (status === 'absent') absent++;
        else if (status === 'leave') leave++;
      }
    }

    const activeSessions = checked - leave;
    let rate = 0;
    if (activeSessions > 0) {
      rate = Math.round(((present + late * 0.5) / activeSessions) * 100);
    } else if (checked > 0 && leave === checked) {
      rate = 100;
    }

    return { present, late, absent, leave, rate };
  };

  return (
    <div id="history-report-section" className="space-y-6">
      
      {/* Top Banner and Export Controller */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100">
            <ClipboardCheck className="w-3.5 h-3.5" />
            รายงานประจำวิชา GE103
          </span>
          <h2 className="text-xl font-bold text-slate-800 mt-2">
            ข้อมูลพฤติกรรมการเข้าเรียน (Attendance Master Matrix)
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            รายงานรวมตารางพฤติกรรม สถิติการสะสมรายบุคคล และปริมาณการสุ่มคะแนนสะสม เพื่อจัดเกรดในห้องเรียน
          </p>
        </div>

        {/* Download CSV Trigger */}
        <button
          onClick={handleExport}
          disabled={students.length === 0}
          className="py-3 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/10 active:scale-98 transition-all cursor-pointer select-none"
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>ดาวน์โหลดรายงาน Excel (CSV UTF-8)</span>
          <ArrowDownToLine className="w-3.5 h-3.5 ml-0.5" />
        </button>
      </div>

      {/* MATRIX TABLE PREVIEW */}
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-xs">
        
        {/* Table Header Action Label */}
        <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center gap-2">
          <CalendarRange className="w-4 h-4 text-emerald-600" />
          <span className="text-xs font-bold text-slate-700">
            ตารางภาพรวมรายงาน (แสดงผลร่วม {sortedSessions.length} คาบ และนักศึกษา {students.length} คน)
          </span>
        </div>

        {students.length === 0 ? (
          <div className="p-16 text-center text-slate-400">
            <BookOpen className="w-12 h-12 text-slate-200 stroke-[1.5] mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-600">ไม่มีสถิติเพื่อออกรายงาน</p>
            <p className="text-xs text-slate-400 mt-1">กรุณารถสร้างคาบเรียนและสืบทอดรายชื่อก่อน</p>
          </div>
        ) : (
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse text-xs">
              
              {/* Columns defined */}
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 uppercase font-bold text-slate-500">
                  <th className="p-3 pl-4 text-center w-12 sticky left-0 bg-slate-50 z-10">ลำดับ</th>
                  <th className="p-3 w-28 sticky left-12 bg-slate-50 z-10 border-r border-slate-100">รหัสนักศึกษา</th>
                  <th className="p-3 w-44 sticky left-40 bg-slate-50 z-10 border-r border-slate-100">ชื่อ - นามสกุล</th>
                  
                  {/* Dynamic Session Column Names */}
                  {sortedSessions.map((session) => (
                    <th key={session.id} className="p-3 text-center border-r border-slate-100 min-w-[70px]">
                      ครั้งที่ {session.number}<br/>
                      <span className="font-normal text-[10px] text-slate-400">{session.date.split('-').slice(1).join('/')}</span>
                    </th>
                  ))}

                  {/* Summary Columns */}
                  <th className="p-3 text-center text-emerald-600 bg-emerald-50/50">มา (ครั้ง)</th>
                  <th className="p-3 text-center text-amber-600 bg-amber-50/50">สาย</th>
                  <th className="p-3 text-center text-rose-600 bg-rose-50/50">ขาด</th>
                  <th className="p-3 text-center text-sky-600 bg-sky-50/50">ลา</th>
                  <th className="p-3 text-center text-blue-700 bg-blue-50/80 font-bold border-l border-r border-blue-100">คะแนนสะสม (คะแนน)</th>
                  <th className="p-3 text-center bg-indigo-50/50 text-indigo-700 pr-4">เปอร์เซ็นต์ (%)</th>
                </tr>
              </thead>

              {/* Data Rows */}
              <tbody className="divide-y divide-slate-100">
                {students.map((student, idx) => {
                  const stats = getStudentStats(student.id);

                  return (
                    <tr key={student.id} className="hover:bg-slate-50/60 transition-colors">
                      {/* Order Index */}
                      <td className="p-3 pl-4 text-center font-mono text-slate-400 sticky left-0 bg-white group-hover:bg-slate-50 z-10">{idx + 1}</td>
                      
                      {/* Student ID */}
                      <td className="p-3 font-mono font-bold text-slate-700 sticky left-12 bg-white group-hover:bg-slate-50 z-10 border-r border-slate-100">{student.id}</td>
                      
                      {/* Student Name */}
                      <td className="p-3 font-semibold text-slate-800 sticky left-40 bg-white group-hover:bg-slate-50 z-10 border-r border-slate-100 whitespace-nowrap">{student.name}</td>

                      {/* Status Cells */}
                      {sortedSessions.map((session) => {
                        const status = session.attendance[student.id];
                        let statusColor = 'text-slate-300';
                        let bgPill = 'bg-slate-50';

                        if (status === 'present') {
                          statusColor = 'text-emerald-700 bg-emerald-50 border border-emerald-100';
                          bgPill = 'bg-emerald-500';
                        } else if (status === 'late') {
                          statusColor = 'text-amber-700 bg-amber-50 border border-amber-100';
                          bgPill = 'bg-amber-500';
                        } else if (status === 'absent') {
                          statusColor = 'text-rose-700 bg-rose-50 border border-rose-100';
                          bgPill = 'bg-rose-500';
                        } else if (status === 'leave') {
                          statusColor = 'text-sky-700 bg-sky-50 border border-sky-100';
                          bgPill = 'bg-sky-500';
                        }

                        return (
                          <td key={session.id} className="p-3 text-center border-r border-slate-100">
                            {status ? (
                              <span className={`px-2 py-0.5 rounded-full inline-block text-[10px] font-bold ${statusColor}`}>
                                {getStatusLabelThai(status)}
                              </span>
                            ) : (
                              <span className="text-slate-300 text-[10px] select-none">-</span>
                            )}
                          </td>
                        );
                      })}

                      {/* Math Summary count columns */}
                      <td className="p-3 text-center font-bold text-emerald-700 bg-emerald-50/10 border-r border-slate-50">{stats.present}</td>
                      <td className="p-3 text-center font-bold text-amber-700 bg-amber-50/10 border-r border-slate-50">{stats.late}</td>
                      <td className="p-3 text-center font-bold text-rose-700 bg-rose-50/10 border-r border-slate-50">{stats.absent}</td>
                      <td className="p-3 text-center font-bold text-sky-700 bg-sky-50/10 border-r border-slate-50">{stats.leave}</td>
                      <td className="p-3 text-center font-black text-blue-800 bg-blue-50/20 border-l border-r border-blue-100 font-mono text-xs">{stats.present} <span className="text-[10px] text-blue-400 font-normal">คะแนน</span></td>
                      
                      {/* Attendance Percentage progress layout */}
                      <td className="p-3 text-center pr-4 bg-indigo-50/10">
                        <span className={`font-mono font-extrabold px-2 py-0.5 rounded text-xs ${
                          stats.rate >= 80 ? 'text-emerald-700 bg-emerald-50' :
                          stats.rate >= 60 ? 'text-amber-700 bg-amber-50' : 'text-rose-700 bg-rose-50'
                        }`}>
                          {stats.rate}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>

            </table>
          </div>
        )}
      </div>

      {/* Guide/Legend */}
      <div className="bg-amber-50/50 p-4 rounded-xl border border-amber-100 text-[11px] leading-relaxed text-amber-900/80">
        <p className="font-bold text-slate-800">💡 คำมั่นสัญญาของระบบและแนวทางคำนวณสถิติ:</p>
        <ul className="list-disc pl-4 space-y-1.5 mt-1.5">
          <li><b>เกณฑ์การคิดคะแนนเข้าเรียน:</b> การเช็คชื่อสถานะ <b>"มาเรียน" (Present)</b> 1 ครั้ง ได้รับคะแนนสะสม <b>1 คะแนน</b> ทันที</li>
          <li><b>สูตรคำนวณอัตราเข้าเรียน:</b> อัตราเข้าเรียนคำนวณจาก <code className="bg-white px-1 py-0.5 rounded border border-amber-200">(จำนวนครั้งที่มา + 0.5 * จำนวนครั้งที่สาย) / (คาบทั้งหมดที่เช็คชื่อจริง - คาบที่ขอลาเช็คผ่าน) * 100</code></li>
          <li><b>การสืบทอดข้อมูล:</b> บันทึกและประมวลผลผ่านตัวเบราว์เซอร์ LocalStorage ไม่มีการอัปโหลดขึ้นเซิร์ฟเวอร์ สะอาด มีความเป็นส่วนตัว ปลอดภัยจากการเข้าแฮ็กข้อมูลแน่นอน 100%</li>
        </ul>
      </div>

    </div>
  );
}
