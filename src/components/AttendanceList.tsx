/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Student, AttendanceStatus } from '../types';
import { 
  Search, CheckCircle, Clock, AlertTriangle, HelpCircle, 
  Smile, UserCheck, RefreshCw, Filter, ShieldCheck, Tag
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AttendanceListProps {
  students: Student[];
  attendance: Record<string, AttendanceStatus>;
  onStatusChange: (studentId: string, status: AttendanceStatus) => void;
  onSetAllPresent: () => void;
  onResetAllStatus: () => void;
}

export default function AttendanceList({
  students,
  attendance,
  onStatusChange,
  onSetAllPresent,
  onResetAllStatus,
}: AttendanceListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'id' | 'name'>('id');

  // Filter and sort students list list
  const filteredStudents = useMemo(() => {
    let result = [...students];

    // Search filter
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        s => s.id.toLowerCase().includes(query) || s.name.toLowerCase().includes(query)
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      if (statusFilter === 'unmarked') {
        result = result.filter(s => !attendance[s.id]);
      } else {
        result = result.filter(s => attendance[s.id] === statusFilter);
      }
    }

    // Sorting
    result.sort((a, b) => {
      if (sortBy === 'id') {
        return a.id.localeCompare(b.id);
      } else {
        return a.name.localeCompare(b.name, 'th');
      }
    });

    return result;
  }, [students, attendance, searchQuery, statusFilter, sortBy]);

  // Statistics for filters counts
  const totalStudents = students.length;
  const markedCount = students.filter(s => attendance[s.id]).length;

  return (
    <div id="attendance-list-section" className="space-y-4">
      {/* Search and Filters Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
        
        {/* Left side: Search input */}
        <div className="relative w-full md:w-80">
          <input
            type="text"
            placeholder="ค้นหาชื่อ หรือ รหัสนักศึกษา..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-blue-100 focus:border-blue-400 bg-slate-50"
          />
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
        </div>

        {/* Middle/Right: Quick status filters */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" />
            ตัวกรอง:
          </span>
          
          <button
            onClick={() => setStatusFilter('all')}
            className={`py-1.5 px-3 rounded-lg text-xs font-semibold select-none ${
              statusFilter === 'all'
                ? 'bg-slate-800 text-white'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            ทั้งหมด ({totalStudents} คน)
          </button>
          
          <button
            onClick={() => setStatusFilter('unmarked')}
            className={`py-1.5 px-3 rounded-lg text-xs font-semibold select-none ${
              statusFilter === 'unmarked'
                ? 'bg-slate-200 text-slate-800'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            ยังไม่เช็ค ({totalStudents - markedCount} คน)
          </button>

          <button
            onClick={() => setStatusFilter('present')}
            className={`py-1.5 px-3 rounded-lg text-xs font-semibold select-none ${
              statusFilter === 'present'
                ? 'bg-emerald-500 text-white'
                : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
            }`}
          >
            มาเรียน
          </button>

          <button
            onClick={() => setStatusFilter('late')}
            className={`py-1.5 px-3 rounded-lg text-xs font-semibold select-none ${
              statusFilter === 'late'
                ? 'bg-amber-500 text-white'
                : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
            }`}
          >
            สาย
          </button>

          <button
            onClick={() => setStatusFilter('absent')}
            className={`py-1.5 px-3 rounded-lg text-xs font-semibold select-none ${
              statusFilter === 'absent'
                ? 'bg-rose-500 text-white'
                : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
            }`}
          >
            ขาด
          </button>
        </div>
      </div>

      {/* Roster Controls: All Present / Reset Buttons & Sort toggles */}
      <div className="flex flex-col sm:flex-row justify-between items-center bg-slate-50 px-4 py-3 rounded-xl border border-slate-100 gap-3">
        <div className="flex items-center gap-4 text-xs font-semibold text-slate-500 w-full sm:w-auto">
          <span>เรียงลำดับโดย:</span>
          <label className="inline-flex items-center gap-1.5 cursor-pointer selection:bg-transparent">
            <input
              type="radio"
              checked={sortBy === 'id'}
              onChange={() => setSortBy('id')}
              className="accent-slate-800"
            />
            <span>รหัสนักศึกษา</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer selection:bg-transparent">
            <input
              type="radio"
              checked={sortBy === 'name'}
              onChange={() => setSortBy('name')}
              className="accent-slate-800"
            />
            <span>ชื่อนักศึกษา</span>
          </label>
        </div>

        {/* Quick bulk action triggers */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <button
            onClick={onSetAllPresent}
            disabled={students.length === 0}
            className="flex-1 sm:flex-none py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all active:scale-98 cursor-pointer"
          >
            <UserCheck className="w-4 h-4" />
            มาเรียนทั้งหมด (Select All Present)
          </button>
          <button
            onClick={onResetAllStatus}
            disabled={students.length === 0}
            className="flex-1 sm:flex-none py-1.5 px-3 border border-slate-200 hover:bg-slate-100 disabled:opacity-50 text-slate-600 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all active:scale-98 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            รีเซ็ตทั้งหมด
          </button>
        </div>
      </div>

      {/* Main Student Attendance List Area */}
      {filteredStudents.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-2xl border border-slate-100 flex flex-col items-center justify-center text-slate-400">
          <HelpCircle className="w-12 h-12 text-slate-200 mb-2 stroke-[1.5]" />
          <p className="text-sm font-semibold text-slate-600">ไม่พบข้อมูลตามตัวเลือกค้นหา</p>
          <p className="text-xs text-slate-400 mt-1">
            ลองปรับเปลี่ยนคำค้นหรือสร้างรายชื่อในระบบที่แถบ "จัดการรายชื่อนักศึกษา"
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          
          {/* DESKTOP TABLE VIEW (MD & HIGHER SCREENS) */}
          <div className="hidden md:block bg-white rounded-xl border border-slate-100 overflow-hidden shadow-xs">
            <table className="w-full text-left border-collapse text-xs md:text-sm">
              <thead>
                <tr className="bg-slate-50/50 text-slate-500 text-[11px] uppercase font-bold border-b border-slate-100">
                  <th className="p-4 w-16 text-center">ลำดับ</th>
                  <th className="p-4 w-40">รหัสนักศึกษา</th>
                  <th className="p-4">ชื่อ - นามสกุล</th>
                  <th className="p-4 w-80 text-center">ประเภทการเข้าเรียน / สถานะ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredStudents.map((student, idx) => {
                  const currentStatus = attendance[student.id];
                  
                  return (
                    <tr 
                      key={student.id} 
                      className={`hover:bg-slate-50/40 transition-colors ${
                        !currentStatus ? 'bg-amber-50/10' : ''
                      }`}
                    >
                      {/* Order Index */}
                      <td className="p-4 text-center font-mono text-slate-400 font-semibold">
                        {idx + 1}
                      </td>

                      {/* Student ID */}
                      <td className="p-4 font-mono font-bold text-slate-800">
                        {student.id}
                      </td>

                      {/* Name of Student and Note */}
                      <td className="p-4">
                        <div className="font-semibold text-slate-800">{student.name}</div>
                        {student.note && (
                          <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                            <Tag className="w-3 h-3" />
                            {student.note}
                          </div>
                        )}
                      </td>

                      {/* Toggle status columns */}
                      <td className="p-4">
                        <div className="flex justify-center items-center gap-1.5">
                          
                          {/* Present Button: emerald */}
                          <button
                            onClick={() => onStatusChange(student.id, 'present')}
                            className={`status-btn-transition w-10 h-9 rounded-lg text-xs font-black transition-all flex items-center justify-center border cursor-pointer select-none ${
                              currentStatus === 'present'
                                ? 'bg-emerald-500 text-white border-emerald-500 shadow-sm shadow-emerald-500/20'
                                : 'bg-white border-slate-200 text-slate-400 hover:bg-emerald-500 hover:border-emerald-500 hover:text-white'
                            }`}
                            title="มาเรียน (P)"
                          >
                            P
                          </button>

                          {/* Late Button: amber */}
                          <button
                            onClick={() => onStatusChange(student.id, 'late')}
                            className={`status-btn-transition w-10 h-9 rounded-lg text-xs font-black transition-all flex items-center justify-center border cursor-pointer select-none ${
                              currentStatus === 'late'
                                ? 'bg-amber-500 text-white border-amber-500 shadow-sm shadow-amber-500/20'
                                : 'bg-white border-slate-200 text-slate-400 hover:bg-amber-500 hover:border-amber-500 hover:text-white'
                            }`}
                            title="สาย (L)"
                          >
                            L
                          </button>

                          {/* Absent Button: rose */}
                          <button
                            onClick={() => onStatusChange(student.id, 'absent')}
                            className={`status-btn-transition w-10 h-9 rounded-lg text-xs font-black transition-all flex items-center justify-center border cursor-pointer select-none ${
                              currentStatus === 'absent'
                                ? 'bg-rose-500 text-white border-rose-500 shadow-sm shadow-rose-500/20'
                                : 'bg-white border-slate-200 text-slate-400 hover:bg-rose-500 hover:border-rose-500 hover:text-white'
                            }`}
                            title="ขาด (A)"
                          >
                            A
                          </button>

                          {/* Leave Button: indigo */}
                          <button
                            onClick={() => onStatusChange(student.id, 'leave')}
                            className={`status-btn-transition w-10 h-9 rounded-lg text-xs font-black transition-all flex items-center justify-center border cursor-pointer select-none ${
                              currentStatus === 'leave'
                                ? 'bg-indigo-500 text-white border-indigo-500 shadow-sm shadow-indigo-500/10'
                                : 'bg-white border-slate-200 text-slate-400 hover:bg-indigo-500 hover:border-indigo-500 hover:text-white'
                            }`}
                            title="ลา (V)"
                          >
                            V
                          </button>

                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* MOBILE RESPONSIVE CARDS VIEW (SHOWN ONLY ON MOBILE SCREENS) */}
          <div className="md:hidden space-y-3">
            {filteredStudents.map((student, idx) => {
              const currentStatus = attendance[student.id];
              
              return (
                <div 
                  key={student.id} 
                  className={`bg-white p-4 rounded-xl border transition-all ${
                    currentStatus ? 'border-slate-100 shadow-xs' : 'border-amber-200/60 bg-amber-50/5 shadow-xs'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-xs text-slate-400 font-bold font-mono">#{idx + 1}</span>
                      <h4 className="font-bold text-slate-800 text-sm mt-0.5">{student.name}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="font-mono text-xs font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
                          {student.id}
                        </span>
                        {student.note && (
                          <span className="text-[10px] text-slate-500 border border-slate-100 px-1.5 py-0.5 rounded-sm">
                            {student.note}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Status Badge indicator */}
                    <div>
                      {currentStatus ? (
                        <span className={`text-[10px] uppercase font-extrabold px-2 py-1 rounded-full ${
                          currentStatus === 'present' ? 'bg-emerald-100 text-emerald-800' :
                          currentStatus === 'late' ? 'bg-amber-100 text-amber-800' :
                          currentStatus === 'absent' ? 'bg-rose-100 text-rose-800' :
                          'bg-sky-100 text-sky-800'
                        }`}>
                          {currentStatus === 'present' ? 'มาเรียน' :
                           currentStatus === 'late' ? 'สาย' :
                           currentStatus === 'absent' ? 'ขาด' : 'ลา'}
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full font-bold">
                          ยังไม่เช็ค
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Mobile Tap-friendly 4 buttons split button grid */}
                  <div className="grid grid-cols-4 gap-1.5 mt-4 pt-3 border-t border-slate-100">
                    {/* Present Button */}
                    <button
                      onClick={() => onStatusChange(student.id, 'present')}
                      className={`status-btn-transition py-2 rounded-lg text-xs font-black transition-all flex flex-col items-center justify-center gap-0.5 select-none border cursor-pointer ${
                        currentStatus === 'present'
                          ? 'bg-emerald-500 text-white border-emerald-500 shadow-sm'
                          : 'bg-slate-50 border-slate-200 text-slate-400 active:bg-emerald-50 hover:text-emerald-700'
                      }`}
                    >
                      <span>P</span>
                      <span className="text-[9px] font-medium opacity-80">มา</span>
                    </button>

                    {/* Late Button */}
                    <button
                      onClick={() => onStatusChange(student.id, 'late')}
                      className={`status-btn-transition py-2 rounded-lg text-xs font-black transition-all flex flex-col items-center justify-center gap-0.5 select-none border cursor-pointer ${
                        currentStatus === 'late'
                          ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                          : 'bg-slate-50 border-slate-200 text-slate-400 active:bg-amber-50 hover:text-amber-700'
                      }`}
                    >
                      <span>L</span>
                      <span className="text-[9px] font-medium opacity-80">สาย</span>
                    </button>

                    {/* Absent Button */}
                    <button
                      onClick={() => onStatusChange(student.id, 'absent')}
                      className={`status-btn-transition py-2 rounded-lg text-xs font-black transition-all flex flex-col items-center justify-center gap-0.5 select-none border cursor-pointer ${
                        currentStatus === 'absent'
                          ? 'bg-rose-500 text-white border-rose-500 shadow-sm'
                          : 'bg-slate-50 border-slate-200 text-slate-400 active:bg-rose-50 hover:text-rose-700'
                      }`}
                    >
                      <span>A</span>
                      <span className="text-[9px] font-medium opacity-80">ขาด</span>
                    </button>

                    {/* Leave Button */}
                    <button
                      onClick={() => onStatusChange(student.id, 'leave')}
                      className={`status-btn-transition py-2 rounded-lg text-xs font-black transition-all flex flex-col items-center justify-center gap-0.5 select-none border cursor-pointer ${
                        currentStatus === 'leave'
                          ? 'bg-indigo-500 text-white border-indigo-500 shadow-sm'
                          : 'bg-slate-50 border-slate-200 text-slate-400 active:bg-indigo-50 hover:text-indigo-700'
                      }`}
                    >
                      <span>V</span>
                      <span className="text-[9px] font-medium opacity-80">ลา</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      )}
    </div>
  );
}
