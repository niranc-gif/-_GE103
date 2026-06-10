/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Session, Student } from '../types';
import { Calendar, Plus, Trash2, Check, ChevronDown, BookOpen, QrCode } from 'lucide-react';

interface SessionSelectorProps {
  sessions: Session[];
  activeSessionId: string | null;
  students: Student[];
  onSelectSession: (id: string) => void;
  onCreateSession: (number: number, date: string, topic?: string) => void;
  onDeleteSession: (id: string, number: number) => void;
  onOpenQRModal?: (session: Session) => void;
}

export default function SessionSelector({
  sessions,
  activeSessionId,
  students,
  onSelectSession,
  onCreateSession,
  onDeleteSession,
  onOpenQRModal,
}: SessionSelectorProps) {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newNumber, setNewNumber] = useState<number>(sessions.length + 1);
  const [newDate, setNewDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [newTopic, setNewTopic] = useState<string>('');

  // Auto update default sequential number based on existing session count
  React.useEffect(() => {
    setNewNumber(sessions.length + 1);
  }, [sessions.length]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNumber || !newDate) return;
    
    onCreateSession(newNumber, newDate, newTopic.trim() || undefined);
    
    // Reset or clean up
    setNewTopic('');
    setShowCreateForm(false);
  };

  const activeSession = sessions.find(s => s.id === activeSessionId);

  // Format Helper for Dates
  const getThaiDateShort = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      const m = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
      return `${d.getDate()} ${m[d.getMonth()]} ${d.getFullYear() + 543}`;
    } catch {
      return dateStr;
    }
  };

  return (
    <div id="session-selector-container" className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Active Session Label */}
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">เช็คชื่อคาบเรียนปัจจุบัน</span>
            {activeSession ? (
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 mt-0.5">
                ครั้งที่ {activeSession.number} ({getThaiDateShort(activeSession.date)})
                {activeSession.topic && (
                  <span className="text-xs font-normal text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                    หัวข้อ: {activeSession.topic}
                  </span>
                )}
              </h3>
            ) : (
              <h3 className="text-sm font-bold text-red-500 mt-0.5">
                ยังไม่ได้สร้างคาบเรียน
              </h3>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          {/* QR Code button */}
          {activeSession && (
            <button
              type="button"
              onClick={() => onOpenQRModal?.(activeSession)}
              className="py-2 px-3.5 bg-blue-50 text-blue-700 hover:bg-blue-100/80 rounded-xl text-xs font-bold flex items-center gap-1.5 active:scale-98 transition-all cursor-pointer shadow-xs select-none border border-blue-200"
              title="แสดง QR Code เพื่อเช็คชื่อเข้าเรียน"
            >
              <QrCode className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
              <span>QR Code เช็คชื่อ</span>
            </button>
          )}

          {/* Dropdown Selector */}
          <div className="relative inline-block text-left">
            <select
              value={activeSessionId || ''}
              onChange={(e) => onSelectSession(e.target.value)}
              className="appearance-none bg-slate-50 hover:bg-slate-100 transition-colors border border-slate-200 text-slate-700 py-2 pl-3 pr-9 rounded-xl text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-blue-100 cursor-pointer"
            >
              {sessions.length === 0 ? (
                <option value="">-- ไม่มีคาบเรียน --</option>
              ) : (
                sessions
                  .sort((a, b) => b.number - a.number)
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      ครั้งที่ {s.number} ({getThaiDateShort(s.date)})
                    </option>
                  ))
              )}
            </select>
            <ChevronDown className="absolute right-3 top-2.5 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
          </div>

          {/* New Session Button toggle */}
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className={`py-2 px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 active:scale-98 transition-all duration-150 ${
              showCreateForm
                ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-transparent'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {showCreateForm ? (
              <>ยกเลิก</>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                เพิ่มคาบใหม่
              </>
            )}
          </button>
        </div>
      </div>

      {/* Session Creation form slide item */}
      {showCreateForm && (
        <form
          id="new-session-form"
          onSubmit={handleSubmit}
          className="bg-slate-50 border border-slate-100 p-4 rounded-xl space-y-4 animate-fadeIn"
        >
          <div className="text-xs font-bold text-slate-600 flex items-center gap-1">
            <Plus className="w-4 h-4 text-blue-500" />
            ระบุรายละเอียดคาบเรียนใหม่สำหรับวิชา GE103
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-500">ครั้งที่เรียน (Session No.)</label>
              <input
                type="number"
                required
                min="1"
                value={newNumber}
                onChange={(e) => setNewNumber(parseInt(e.target.value) || 0)}
                className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-500">วันที่เรียน (Date)</label>
              <input
                type="date"
                required
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-mono focus:outline-hidden focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-500">หัวข้อบรรยาย / หมายเหตุ (Topic)</label>
              <input
                type="text"
                placeholder="เช่น การทำงานร่วมกัน, การคิดสร้างสรรค์"
                value={newTopic}
                onChange={(e) => setNewTopic(e.target.value)}
                className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs focus:outline-hidden focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="submit"
              className="py-1.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 transition-all active:scale-98"
            >
              <Check className="w-3.5 h-3.5" />
              สร้างคาบเรียนและสืบทอดรายชื่อ
            </button>
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="py-1.5 px-3 border border-slate-200 hover:bg-slate-100 rounded-lg text-xs font-bold transition-all text-slate-600"
            >
              ปิด
            </button>
          </div>
        </form>
      )}

      {/* Delete/Manage Sessions list (collapsible or miniature) if sessions exist */}
      {sessions.length > 0 && (
        <div className="pt-2 border-t border-slate-50 flex items-center justify-between text-xs text-slate-400">
          <span className="flex items-center gap-1">
            <BookOpen className="w-3.5 h-3.5 text-slate-300" />
            ประวัติการเรียนการสอน GE103 (มีทั้งหมด {sessions.length} คาบเรียน)
          </span>
          {activeSession && (
            <button
              onClick={() => onDeleteSession(activeSession.id, activeSession.number)}
              className="text-stone-400 hover:text-red-600 transition-colors flex items-center gap-1 text-[11px] font-semibold"
              title="ลบคาบเรียนที่กำลังแสดงอยู่ในปัจจุบัน"
            >
              <Trash2 className="w-3.5 h-3.5" />
              ลบคาบที่ {activeSession.number}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
