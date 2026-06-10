/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  Users, UserPlus, Trash2, FileText, ClipboardList, 
  Upload, HelpCircle, RefreshCw, AlertTriangle, Check, BookOpen 
} from 'lucide-react';
import { Student } from '../types';
import { parseStudentInput } from '../utils/csv';

interface RosterManagerProps {
  students: Student[];
  onUpdateStudents: (updated: Student[]) => void;
  onResetToDemo: () => void;
}

export default function RosterManager({ students, onUpdateStudents, onResetToDemo }: RosterManagerProps) {
  const [inputText, setInputText] = useState('');
  const [singleId, setSingleId] = useState('');
  const [singleName, setSingleName] = useState('');
  const [singleNote, setSingleNote] = useState('');
  const [showHelp, setShowHelp] = useState(false);
  const [importStatus, setImportStatus] = useState<{ success: boolean; message: string } | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Single Student Addition Form
  const handleAddSingleStudent = (e: React.FormEvent) => {
    e.preventDefault();
    const id = singleId.trim();
    const name = singleName.trim();

    if (!id || !name) {
      setImportStatus({ success: false, message: 'กรุณากรอกรหัสนักศึกษาและชื่อ-นามสกุลให้ครบถ้วน' });
      return;
    }

    if (students.some(s => s.id === id)) {
      setImportStatus({ success: false, message: `รหัสนักศึกษา ${id} มีอยู่แล้วในระบบ` });
      return;
    }

    const updated = [...students, { id, name, note: singleNote.trim() || undefined }];
    onUpdateStudents(updated);
    setSingleId('');
    setSingleName('');
    setSingleNote('');
    setImportStatus({ success: true, message: `เพิ่มนักศึกษา ${name} เรียบร้อยแล้ว` });
    setTimeout(() => setImportStatus(null), 3000);
  };

  // Bulk Paste Text Import Action
  const handleImportBulk = () => {
    const imported = parseStudentInput(inputText);
    if (imported.length === 0) {
      setImportStatus({ 
        success: false, 
        message: 'ไม่พบข้อมูลรายชื่อนักศึกษาในรูปแบบที่ถูกต้อง กรุณาตรวจสอบรูปแบบ' 
      });
      return;
    }

    // Merge or overwrite option - let's replace or add smartly. We can replace to ensure clean import
    onUpdateStudents(imported);
    setInputText('');
    setImportStatus({
      success: true,
      message: `นำเข้ารายชื่อนักศึกษาสำเร็จทั้งหมด ${imported.length} คน`
    });
    setTimeout(() => setImportStatus(null), 5000);
  };

  // Import from Local File (.csv, .txt)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const imported = parseStudentInput(text);
      if (imported.length === 0) {
        setImportStatus({ 
          success: false, 
          message: 'ไม่สามารถอ่านไฟล์หรือวิเคราะห์รายชื่อได้ กรุณาใช้ไฟล์ .csv และ .txt ที่ถูกต้อง' 
        });
        return;
      }
      onUpdateStudents(imported);
      setImportStatus({
        success: true,
        message: `นำเข้ารายชื่อจากไฟล์สำเร็จทั้งหมด ${imported.length} คน`
      });
      setTimeout(() => setImportStatus(null), 5000);
    };
    reader.onerror = () => {
      setImportStatus({ success: false, message: 'เกิดข้อผิดพลาดในการอ่านไฟล์' });
    };
    reader.readAsText(file, 'utf-8');
  };

  // Delete Individual Student
  const handleDeleteStudent = (id: string, name: string) => {
    if (window.confirm(`คุณแน่ใจหรือไม่ว่าต้องการลบข้อมูลของ ${name} ออกจากระบบ?\n(ประวัติการเข้าเรียนของนักศึกษารายนี้จะหายไปด้วย)`)) {
      const updated = students.filter(s => s.id !== id);
      onUpdateStudents(updated);
    }
  };

  // Clear Roster completely
  const handleClearAll = () => {
    if (window.confirm('คุณกำลังจะลบรายชื่อนักศึกษาทั้งหมดออก! ประวัติและข้อมูลของคาบต่างๆ จะยังคงอยู่แต่จะไม่มีชื่อนักศึกษาแสดงเพื่อเช็คชื่อ ยืนยันการลบรายชื่อนักศึกษาทั้งหมดหรือไม่?')) {
      onUpdateStudents([]);
    }
  };

  return (
    <div id="roster-manager-section" className="space-y-6">
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <Users className="w-5 h-5 text-blue-500" />
          การจัดการรายชื่อนักศึกษา (Student Roster)
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          คุณสามารถคัดลอกรายชื่อจาก Excel, Microsoft Word หรือ อัปโหลดไฟล์รายชื่อ .csv มาวางได้ทันที เพื่อความสะดวก
        </p>

        {/* Feedback Alert */}
        {importStatus && (
          <div 
            className={`mt-4 p-3.5 rounded-xl text-sm flex items-start gap-2 border ${
              importStatus.success 
                ? 'bg-emerald-50 text-emerald-800 border-emerald-100' 
                : 'bg-rose-50 text-rose-800 border-rose-100'
            }`}
          >
            {importStatus.success ? <Check className="w-5 h-5 shrink-0" /> : <AlertTriangle className="w-5 h-5 shrink-0" />}
            <div>{importStatus.message}</div>
          </div>
        )}

        {/* Two Columns: Paste-Import/Add and Current Roster List */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 mt-6">
          
          {/* Column Action Panel (5 cols) */}
          <div className="xl:col-span-5 space-y-6">
            
            {/* Quick Bulk Paste Panel */}
            <div className="border border-slate-100 rounded-xl p-4 bg-slate-50/50 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-700 flex items-center gap-1.5">
                  <ClipboardList className="w-4 h-4 text-blue-500" />
                  วางรายชื่อแบบรวดเร็ว (Bulk Copy-Paste)
                </span>
                <button 
                  onClick={() => setShowHelp(!showHelp)}
                  className="text-slate-400 hover:text-blue-500 transition-colors text-xs flex items-center gap-1"
                >
                  <HelpCircle className="w-4 h-4" />
                  ดูรูปแบบที่รองรับ
                </button>
              </div>

              {/* Help Box if requested */}
              {showHelp && (
                <div className="bg-white p-3 rounded-lg text-xs leading-relaxed text-slate-600 border border-slate-100 space-y-2">
                  <p className="font-semibold text-slate-800">รูปแบบข้อมูลที่รองรับ:</p>
                  <ul className="list-disc pl-4 space-y-1">
                    <li><b>แบบเรียงทีละบรรทัด (รหัส [เว้นวรรค] ชื่อ):</b><br/>
                      <code className="bg-slate-50 p-0.5 rounded text-rose-600">6510310001 สมศักดิ์ รักดี</code><br/>
                      <code className="bg-slate-50 p-0.5 rounded text-rose-600">6510310002 วันวิสา มีชัย</code>
                    </li>
                    <li><b>แบบคั่นด้วยจุลภาค (รหัส, ชื่อ):</b><br/>
                      <code className="bg-slate-50 p-0.5 rounded text-rose-600">6510310001,สมศักดิ์ รักดี</code>
                    </li>
                    <li><b>คัดลอกจากคอลัมน์ Excel:</b> สามารถเลือกสองคอลัมน์ (รหัสนักศึกษา กับ ชื่อ) แล้วขวาคลิก Copy มาวางได้โดยตรง</li>
                  </ul>
                </div>
              )}

              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="วางรายชื่อที่นี่... เช่น
6510318001 สมใจ คุ้มภัย
6510318002 สุนทร พู่ภู่"
                className="w-full h-44 p-3 border border-slate-200 rounded-lg text-sm font-mono focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-hidden bg-white"
              />

              <div className="flex gap-2">
                <button
                  onClick={handleImportBulk}
                  className="flex-1 py-2 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 active:scale-98 transition-all text-white font-semibold text-xs flex items-center justify-center gap-1.5"
                >
                  <FileText className="w-4 h-4" />
                  นำเข้า {inputText.split('\n').filter(l => l.trim()).length} รายชื่อ
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="py-2 px-3.5 rounded-lg border border-slate-200 hover:bg-slate-50 active:scale-98 transition-all text-slate-600 font-semibold text-xs flex items-center justify-center gap-1.5"
                  title="อัปโหลดไฟล์ไฟล์ CSV หรือ TXT"
                >
                  <Upload className="w-4 h-4" />
                  อัปโหลด CSV
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept=".csv,.txt"
                  className="hidden"
                />
              </div>
            </div>

            {/* Single Add Student Form */}
            <form onSubmit={handleAddSingleStudent} className="border border-slate-100 rounded-xl p-4 bg-slate-50/50 space-y-3.5">
              <span className="text-sm font-bold text-slate-700 flex items-center gap-1.5">
                <UserPlus className="w-4 h-4 text-emerald-500" />
                เพิ่มรายคน (Add Single Student)
              </span>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-500">รหัสนักศึกษา</label>
                  <input
                    type="text"
                    required
                    value={singleId}
                    onChange={(e) => setSingleId(e.target.value)}
                    placeholder="เช่น 6510310001"
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs font-mono focus:ring-2 focus:ring-emerald-100 focus:border-emerald-400 outline-hidden bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-500">ชื่อ - นามสกุล</label>
                  <input
                    type="text"
                    required
                    value={singleName}
                    onChange={(e) => setSingleName(e.target.value)}
                    placeholder="เช่น สมพร สมศักดิ์"
                    className="w-full p-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-emerald-100 focus:border-emerald-400 outline-hidden bg-white"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">หมายเหตุ / ฝ่ายสาขา (ระบุหรือไม่ก็ได้)</label>
                <input
                  type="text"
                  value={singleNote}
                  onChange={(e) => setSingleNote(e.target.value)}
                  placeholder="เช่น ภาคเช้า, ทุนการศึกษา"
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-emerald-100 focus:border-emerald-400 outline-hidden bg-white"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 active:scale-98 transition-all text-white font-semibold text-xs flex items-center justify-center gap-1.5"
              >
                <UserPlus className="w-4 h-4" />
                เพิ่มเข้าห้องเรียน
              </button>
            </form>

            {/* Quick Actions / Reset and Wipe */}
            <div className="border border-slate-100 rounded-xl p-4 bg-slate-50/50 flex flex-col sm:flex-row gap-2">
              <button
                onClick={onResetToDemo}
                className="flex-1 py-2 px-3 rounded-lg border border-slate-200 hover:bg-blue-50 hover:text-blue-700 active:scale-98 transition-all text-slate-600 font-semibold text-xs flex items-center justify-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                ใช้รายชื่อตัวอย่างเพื่อทดสอบ
              </button>
              <button
                onClick={handleClearAll}
                className="flex-1 py-2 px-3 rounded-lg border border-red-200 hover:bg-red-50 hover:text-red-700 active:scale-98 transition-all text-red-600 font-semibold text-xs flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                ล้างรายชื่อทิ้งทั้งหมด
              </button>
            </div>

          </div>

          {/* Roster Viewer (7 cols) */}
          <div className="xl:col-span-7 flex flex-col border border-slate-100 rounded-xl overflow-hidden bg-white">
            <div className="p-4 bg-slate-50/80 border-b border-slate-100 flex items-center justify-between">
              <span className="text-sm font-bold text-slate-700 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-indigo-500" />
                รายชื่อนักศึกษาในระบบ ({students.length} คน)
              </span>
            </div>

            {students.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-12 text-center text-slate-400">
                <Users className="w-12 h-12 text-slate-300 stroke-[1.5] mb-2" />
                <p className="text-sm font-medium">ยังไม่มีนักศึกษาในคาบเรียนวิชานี้</p>
                <p className="text-xs text-slate-400 mt-1 max-w-xs">
                  กรุณาวางรายชื่อผ่านระบบคัดลอก-วางด่วนด้านซ้าย หรือกดปุ่ม "ใช้รายชื่อตัวอย่างเพื่อทดสอบ" ด้านล่าง
                </p>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto max-h-[460px]">
                <table className="w-full text-left border-collapse text-xs md:text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 border-b border-slate-100 text-[11px] uppercase font-bold sticky top-0">
                      <th className="p-3 pl-4">ลำดับ</th>
                      <th className="p-3">รหัสนักศึกษา</th>
                      <th className="p-3">ชื่อ-นามสกุล</th>
                      <th className="p-3">หมายเหตุ</th>
                      <th className="p-3 pr-4 text-right">เครื่องมือ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((student, idx) => (
                      <tr 
                        key={student.id} 
                        className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors"
                      >
                        <td className="p-3 pl-4 font-mono text-slate-400 font-semibold">{idx + 1}</td>
                        <td className="p-3 font-mono font-bold text-slate-700">{student.id}</td>
                        <td className="p-3 font-medium text-slate-800">{student.name}</td>
                        <td className="p-3 text-xs text-slate-500">{student.note || '-'}</td>
                        <td className="p-3 pr-4 text-right">
                          <button
                            onClick={() => handleDeleteStudent(student.id, student.name)}
                            className="p-1 px-2 rounded-md hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors text-xs inline-flex items-center gap-1"
                            title="ลบนักศึกษา"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
