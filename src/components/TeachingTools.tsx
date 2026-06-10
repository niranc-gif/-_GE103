/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, Timer, Play, Pause, RotateCcw, 
  HelpCircle, Shuffle, Award, Trophy, UserCheck, Volume2
} from 'lucide-react';
import { Student } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface TeachingToolsProps {
  students: Student[];
}

export default function TeachingTools({ students }: TeachingToolsProps) {
  // --- Lucky Student Picker State ---
  const [isPicking, setIsPicking] = useState(false);
  const [pickedStudent, setPickedStudent] = useState<Student | null>(null);
  const [shufflingName, setShufflingName] = useState<string>('');
  const shuffleTimerRef = useRef<NodeJS.Timeout | null>(null);

  // --- Countdown Timer State ---
  const [timerSeconds, setTimerSeconds] = useState<number>(300); // Default 5 mins
  const [timerActive, setTimerActive] = useState<boolean>(false);
  const [timerPreset, setTimerPreset] = useState<number>(300);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (shuffleTimerRef.current) clearInterval(shuffleTimerRef.current);
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    };
  }, []);

  // --- Lucky Picker Logic ---
  const handlePickLuckyStudent = () => {
    if (students.length === 0) return;
    setIsPicking(true);
    setPickedStudent(null);
    
    let counter = 0;
    const totalFlips = 15;
    const intervalTime = 120;

    if (shuffleTimerRef.current) clearInterval(shuffleTimerRef.current);

    shuffleTimerRef.current = setInterval(() => {
      const randomIndex = Math.floor(Math.random() * students.length);
      const student = students[randomIndex];
      setShufflingName(student.name);
      
      counter++;
      if (counter >= totalFlips) {
        if (shuffleTimerRef.current) clearInterval(shuffleTimerRef.current);
        setIsPicking(false);
        setPickedStudent(student);
        
        // Voice synthesize picked name if supported
        if ('speechSynthesis' in window) {
          try {
            const utterance = new SpeechSynthesisUtterance(`ผู้โชคดีคือ คุณ ${student.name}`);
            utterance.lang = 'th-TH';
            utterance.rate = 1.0;
            window.speechSynthesis.speak(utterance);
          } catch (e) {
            console.log('Speech synthesis error:', e);
          }
        }
      }
    }, intervalTime);
  };

  // --- Timer Logic ---
  useEffect(() => {
    if (timerActive) {
      countdownIntervalRef.current = setInterval(() => {
        setTimerSeconds((prev) => {
          if (prev <= 1) {
            setTimerActive(false);
            if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
            // Play alert sound or voice synthesize
            if ('speechSynthesis' in window) {
              const utterance = new SpeechSynthesisUtterance('หมดเวลาแล้วค่ะ');
              utterance.lang = 'th-TH';
              window.speechSynthesis.speak(utterance);
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    }

    return () => {
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    };
  }, [timerActive]);

  const toggleTimer = () => {
    setTimerActive(!timerActive);
  };

  const resetTimer = () => {
    setTimerActive(false);
    setTimerSeconds(timerPreset);
  };

  const handleSetPreset = (seconds: number) => {
    setTimerPreset(seconds);
    setTimerActive(false);
    setTimerSeconds(seconds);
  };

  // Convert seconds to MM:SS format
  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div id="teaching-tools-panel" className="grid grid-cols-1 md:grid-cols-2 gap-6">
      
      {/* LUCKY PICKER CARD */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex flex-col justify-between space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-500" />
            ระบบสุ่มเรียกตอบคำถาม (Lucky Student Picker)
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            สุ่มรายชื่อนักศึกษาจากทั้งหมดที่อยู่ในรายวิชานี้ เพื่อกระตุ้นปฏิสัมพันธ์ในห้องบรรยาย
          </p>
        </div>

        {/* Display Area */}
        <div className="flex-1 min-h-[140px] flex items-center justify-center border border-dashed border-slate-200 rounded-xl bg-slate-50/50 p-4">
          <div className="text-center">
            {isPicking && (
              <motion.div 
                animate={{ scale: [1, 1.05, 1] }} 
                transition={{ repeat: Infinity, duration: 0.3 }}
                className="text-lg font-bold text-blue-600 font-mono tracking-wide"
              >
                กำลังสุ่มรายชื่อ...<br/>
                <span className="text-2xl mt-1 block text-slate-700">{shufflingName}</span>
              </motion.div>
            )}

            {!isPicking && !pickedStudent && (
              <div className="text-slate-400 text-xs">
                <Shuffle className="w-10 h-10 mx-auto text-slate-300 stroke-[1.5] mb-2" />
                <span>กดปุ่มสุ่มที่ด้านล่าง เพื่อเลือกผู้โชคดี</span>
              </div>
            )}

            {!isPicking && pickedStudent && (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="space-y-2"
              >
                <div className="inline-flex p-2.5 rounded-full bg-emerald-50 text-emerald-600 mb-1">
                  <Trophy className="w-6 h-6 animate-bounce" />
                </div>
                <p className="text-xs font-bold text-emerald-600 tracking-wider uppercase">ผู้ตอบคำถาม!</p>
                <h4 className="text-xl font-extrabold text-slate-800">{pickedStudent.name}</h4>
                <p className="text-sm font-bold font-mono text-slate-500">รหัสประจำตัว: {pickedStudent.id}</p>
              </motion.div>
            )}
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={handlePickLuckyStudent}
          disabled={students.length === 0 || isPicking}
          className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 active:scale-98 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <Shuffle className="w-4 h-4" />
          {isPicking ? 'กำลังหมุนเรียกชื่อ...' : 'เริ่มสุ่มรายชื่อผู้โชคดี'}
        </button>
      </div>

      {/* STOPWATCH COUNTDOWN TIMER CARD */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex flex-col justify-between space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <Timer className="w-5 h-5 text-emerald-500" />
            ระบบสุ่มเวลาทำกิจกรรม (Activity Classroom Timer)
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            จับเวลาสำหรับการทำใบงาน ควิซกลุ่ม หรือทดสอบปฏิบัติการในชั่วโมงเรียน GE103
          </p>
        </div>

        {/* Countdown Timer Display */}
        <div className="flex-1 flex flex-col justify-center items-center py-3 bg-slate-50 border border-slate-100 rounded-xl relative overflow-hidden">
          {/* Animated Background Pulse if Active */}
          {timerActive && (
            <div className="absolute inset-x-0 bottom-0 bg-emerald-500/5 h-1/2 rounded-b-xl animate-pulse"></div>
          )}

          <div className="text-4xl md:text-5xl font-extrabold text-slate-800 font-mono tracking-tight select-none relative z-10 z-index[10]">
            {formatTime(timerSeconds)}
          </div>
          <span className="text-[10px] font-bold text-slate-400 uppercase mt-1 relative z-10 select-none">
            {timerActive ? 'กำลังเวลานับถอยหลัง' : 'หยุดจับเวลา'}
          </span>
        </div>

        {/* Preset Selector buttons */}
        <div className="flex justify-between items-center gap-1.5 pt-1">
          <button
            onClick={() => handleSetPreset(60)}
            className={`flex-1 py-1 px-1.5 rounded-lg text-[10px] font-extrabold border ${
              timerPreset === 60 ? 'bg-emerald-50 border-emerald-300 text-emerald-700' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
            }`}
          >
            1 นาที
          </button>
          <button
            onClick={() => handleSetPreset(180)}
            className={`flex-1 py-1 px-1.5 rounded-lg text-[10px] font-extrabold border ${
              timerPreset === 180 ? 'bg-emerald-50 border-emerald-300 text-emerald-700' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
            }`}
          >
            3 นาที
          </button>
          <button
            onClick={() => handleSetPreset(300)}
            className={`flex-1 py-1 px-1.5 rounded-lg text-[10px] font-extrabold border ${
              timerPreset === 300 ? 'bg-emerald-50 border-emerald-300 text-emerald-700' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
            }`}
          >
            5 นาที
          </button>
          <button
            onClick={() => handleSetPreset(600)}
            className={`flex-1 py-1 px-1.5 rounded-lg text-[10px] font-extrabold border ${
              timerPreset === 600 ? 'bg-emerald-50 border-emerald-300 text-emerald-700' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
            }`}
          >
            10 นาที
          </button>
          <button
            onClick={() => handleSetPreset(900)}
            className={`flex-1 py-1 px-1.5 rounded-lg text-[10px] font-extrabold border ${
              timerPreset === 900 ? 'bg-emerald-50 border-emerald-300 text-emerald-700' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
            }`}
          >
            15 นาที
          </button>
        </div>

        {/* Action Controls */}
        <div className="flex gap-2">
          <button
            onClick={toggleTimer}
            className={`flex-1 py-2 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all text-white active:scale-98 cursor-pointer ${
              timerActive ? 'bg-amber-600 hover:bg-amber-700' : 'bg-emerald-600 hover:bg-emerald-700'
            }`}
          >
            {timerActive ? (
              <>
                <Pause className="w-4 h-4" />
                พักจับเวลา
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                เริ่มตัวจับเวลา
              </>
            )}
          </button>
          
          <button
            onClick={resetTimer}
            className="py-2 px-3.5 border border-slate-200 hover:bg-slate-50 text-slate-500 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all active:scale-98 cursor-pointer"
            title="รีเซ็ตเวลา"
          >
            <RotateCcw className="w-4 h-4" />
            ใหม่
          </button>
        </div>

      </div>

    </div>
  );
}
