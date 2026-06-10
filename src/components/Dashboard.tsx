/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Users, CheckCircle2, Clock, AlertCircle, CalendarDays } from 'lucide-react';
import { SystemStats } from '../types';
import { motion } from 'motion/react';

interface DashboardProps {
  stats: SystemStats;
  sessionNumber: number;
  sessionDate: string;
}

export default function Dashboard({ stats, sessionNumber, sessionDate }: DashboardProps) {
  // Format Thai dates e.g. "10 มิ.ย. 2026"
  const formatThaiDate = (dateStr: string) => {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      const months = [
        'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
        'ก.ค.', 'ส.ค.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
      ];
      // Thai year is AD + 543
      const thaiYear = date.getFullYear() + (date.getFullYear() < 2400 ? 543 : 0);
      return `${date.getDate()} ${months[date.getMonth()]} ${thaiYear}`;
    } catch {
      return dateStr;
    }
  };

  return (
    <div id="dashboard-section" className="space-y-6">
      {/* Session header and title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-100 shadow-xs">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
            วิชา GE103
          </span>
          <h2 id="session-title" className="text-xl md:text-2xl font-bold text-slate-800 mt-2">
            สรุปการเข้าเรียน คาบเรียนที่ {sessionNumber}
          </h2>
          <p className="text-sm text-slate-500 flex items-center gap-1 mt-1">
            <CalendarDays className="w-4 h-4 text-slate-400" />
            ประจำวันที่ {formatThaiDate(sessionDate)}
          </p>
        </div>

        {/* Big percentage rate */}
        <div className="flex items-center gap-4 bg-emerald-50/80 p-3.5 pr-6 rounded-xl border border-emerald-100/50">
          <div className="relative flex items-center justify-center">
            {/* Simple gorgeous SVG Progress Circle */}
            <svg className="w-16 h-16 transform -rotate-90">
              <circle
                cx="32"
                cy="32"
                r="26"
                className="stroke-emerald-100 fill-none"
                strokeWidth="5"
              />
              <motion.circle
                cx="32"
                cy="32"
                r="26"
                className="stroke-emerald-500 fill-none"
                strokeWidth="5"
                strokeDasharray={163.3}
                initial={{ strokeDashoffset: 163.3 }}
                animate={{ strokeDashoffset: 163.3 - (163.3 * stats.presentRate) / 100 }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute text-sm font-bold text-emerald-800">
              {stats.presentRate}%
            </span>
          </div>
          <div>
            <div className="text-xs font-medium text-emerald-600">อัตราการเข้าเข้าเรียน</div>
            <div className="text-lg font-bold text-emerald-800">เข้าเรียนสูง</div>
          </div>
        </div>
      </div>

      {/* Grid of cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total Students */}
        <div id="stat-card-total" className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex items-center gap-3.5 col-span-2 lg:col-span-1">
          <div className="p-3 rounded-lg bg-slate-50 text-slate-600">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">นักศึกษาทั้งหมด</p>
            <p className="text-xl md:text-2xl font-bold text-slate-800 mt-0.5">{stats.total} <span className="text-xs font-normal text-slate-500">คน</span></p>
          </div>
        </div>

        {/* Present Card */}
        <div id="stat-card-present" className="bg-white p-4 rounded-xl border border-emerald-100 hover:border-emerald-200 transition-colors shadow-xs flex items-center gap-3.5">
          <div className="p-3 rounded-lg bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1 flex-wrap">
                มาเรียน (Present)
              </span>
              <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 self-start px-1.5 py-0.5 rounded border border-emerald-200/50">
                1 ครั้ง = 1 คะแนน
              </span>
            </div>
            <p className="text-xl md:text-2xl font-bold text-emerald-700 mt-0.5">
              {stats.present}{' '}
              <span className="text-xs font-normal text-emerald-500">
                ({stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0}%)
              </span>
            </p>
          </div>
        </div>

        {/* Late Card */}
        <div id="stat-card-late" className="bg-white p-4 rounded-xl border border-amber-100 hover:border-amber-200 transition-colors shadow-xs flex items-center gap-3.5">
          <div className="p-3 rounded-lg bg-amber-50 text-amber-600">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-amber-600">สาย (Late)</p>
            <p className="text-xl md:text-2xl font-bold text-amber-700 mt-0.5">
              {stats.late}{' '}
              <span className="text-xs font-normal text-amber-500">
                ({stats.total > 0 ? Math.round((stats.late / stats.total) * 100) : 0}%)
              </span>
            </p>
          </div>
        </div>

        {/* Absent Card */}
        <div id="stat-card-absent" className="bg-white p-4 rounded-xl border border-rose-100 hover:border-rose-200 transition-colors shadow-xs flex items-center gap-3.5">
          <div className="p-3 rounded-lg bg-rose-50 text-rose-600">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-rose-600">ขาดเรียน (Absent)</p>
            <p className="text-xl md:text-2xl font-bold text-rose-700 mt-0.5">
              {stats.absent}{' '}
              <span className="text-xs font-normal text-rose-500">
                ({stats.total > 0 ? Math.round((stats.absent / stats.total) * 100) : 0}%)
              </span>
            </p>
          </div>
        </div>

        {/* Leave Card */}
        <div id="stat-card-leave" className="bg-white p-4 rounded-xl border border-sky-100 hover:border-sky-200 transition-colors shadow-xs flex items-center gap-3.5">
          <div className="p-3 rounded-lg bg-sky-50 text-sky-600">
            <CalendarDays className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-sky-600">ลากิจ/ป่วย (Leave)</p>
            <p className="text-xl md:text-2xl font-bold text-sky-700 mt-0.5">
              {stats.leave}{' '}
              <span className="text-xs font-normal text-sky-500">
                ({stats.total > 0 ? Math.round((stats.leave / stats.total) * 100) : 0}%)
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Visual Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs">
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs font-medium text-slate-500">สัดส่วนในห้องเรียนภาพรวม</span>
          <span className="text-xs font-semibold text-slate-700">
            เช็คชื่อแล้ว {stats.present + stats.late + stats.absent + stats.leave} / {stats.total} คน
          </span>
        </div>
        
        {/* Segmented bar graph */}
        <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden flex gap-[2px]">
          {stats.total > 0 ? (
            <>
              {stats.present > 0 && (
                <motion.div
                  className="bg-emerald-500 h-full"
                  style={{ width: `${(stats.present / stats.total) * 100}%` }}
                  layoutId="bar-present"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                />
              )}
              {stats.late > 0 && (
                <motion.div
                  className="bg-amber-500 h-full"
                  style={{ width: `${(stats.late / stats.total) * 100}%` }}
                  layoutId="bar-late"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                />
              )}
              {stats.absent > 0 && (
                <motion.div
                  className="bg-rose-500 h-full"
                  style={{ width: `${(stats.absent / stats.total) * 100}%` }}
                  layoutId="bar-absent"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                />
              )}
              {stats.leave > 0 && (
                <motion.div
                  className="bg-sky-500 h-full"
                  style={{ width: `${(stats.leave / stats.total) * 100}%` }}
                  layoutId="bar-leave"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                />
              )}
              {stats.total - (stats.present + stats.late + stats.absent + stats.leave) > 0 && (
                <div
                  className="bg-slate-200 h-full"
                  style={{
                    width: `${
                      ((stats.total - (stats.present + stats.late + stats.absent + stats.leave)) /
                        stats.total) *
                      100
                    }%`,
                  }}
                />
              )}
            </>
          ) : (
            <div className="w-full bg-slate-200 h-full" />
          )}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-4 mt-3 pt-2 text-[11px] font-medium text-slate-500 border-t border-slate-50">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
            <span>มาเรียน ({stats.present} คน)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block"></span>
            <span>สาย ({stats.late} คน)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block"></span>
            <span>ขาด ({stats.absent} คน)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-500 inline-block"></span>
            <span>ลา ({stats.leave} คน)</span>
          </div>
          <div className="flex items-center gap-1.5 ml-auto text-slate-400">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-200 inline-block"></span>
            <span>ยังไม่ได้เช็ค ({stats.total - (stats.present + stats.late + stats.absent + stats.leave)} คน)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
