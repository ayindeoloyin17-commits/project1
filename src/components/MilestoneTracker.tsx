import React from 'react';
import { Milestone } from '../types';
import { CheckCircle, Clock, AlertCircle } from 'lucide-react';

interface MilestoneTrackerProps {
  milestones: Milestone[];
  onToggleMilestone: (id: string) => void;
  onAddMilestone: (title: string, description: string, dueDate: string) => void;
}

export const MilestoneTracker: React.FC<MilestoneTrackerProps> = ({
  milestones,
  onToggleMilestone,
  onAddMilestone
}) => {
  const [newTitle, setNewTitle] = React.useState('');
  const [newDesc, setNewDesc] = React.useState('');
  const [newDate, setNewDate] = React.useState('');
  const [showAddForm, setShowAddForm] = React.useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddMilestone(newTitle, newDesc, newDate || new Date().toISOString().split('T')[0]);
    setNewTitle('');
    setNewDesc('');
    setNewDate('');
    setShowAddForm(false);
  };

  const completedCount = milestones.filter(m => m.isCompleted).length;
  const progressPercent = Math.round((completedCount / (milestones.length || 1)) * 100);

  return (
    <div id="milestone-tracker-card" className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 backdrop-blur-md shadow-xl transition-all hover:border-zinc-700">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold text-zinc-100 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            5. 프로젝트 최종 데드라인 마일스톤
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">핵심 요구 협업 과제의 일정을 확인하고 달성해 보세요.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-emerald-400 bg-emerald-950/50 border border-emerald-800 px-2 py-1 rounded">
            달성 {completedCount}/{milestones.length} ({progressPercent}%)
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="relative h-2 bg-zinc-800 rounded-full mb-6 overflow-hidden">
        <div 
          className="absolute h-full left-0 top-0 bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Milestones List */}
      <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
        {milestones.map((milestone) => (
          <div
            id={`milestone-${milestone.id}`}
            key={milestone.id}
            onClick={() => onToggleMilestone(milestone.id)}
            className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
              milestone.isCompleted
                ? 'bg-zinc-800/40 border-emerald-900/50 text-zinc-300'
                : 'bg-zinc-900/40 border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:bg-zinc-800/20'
            }`}
          >
            <div className="mt-1">
              {milestone.isCompleted ? (
                <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center text-zinc-950 shadow-[0_0_10px_rgba(16,185,129,0.3)]">
                  <CheckCircle className="w-4 h-4" />
                </div>
              ) : (
                <div className="w-5 h-5 rounded-full border-2 border-zinc-650 flex items-center justify-center text-zinc-500 hover:border-zinc-400">
                  <span className="w-2 h-2 rounded-full bg-transparent" />
                </div>
              )}
            </div>

            <div className="flex-1">
              <div className="flex justify-between items-start">
                <h3 className={`font-semibold text-sm ${milestone.isCompleted ? 'line-through text-zinc-400' : 'text-zinc-200'}`}>
                  {milestone.title}
                </h3>
                <span className="flex items-center gap-1 text-[10px] font-mono text-zinc-400 bg-zinc-850 px-2 py-0.5 rounded border border-zinc-800">
                  <Clock className="w-3 h-3 text-amber-500" />
                  {milestone.dueDate}
                </span>
              </div>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                {milestone.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Expandable Add Milestone Form */}
      <div className="mt-4 pt-4 border-t border-zinc-800/80">
        {!showAddForm ? (
          <button
            id="toggle-add-milestone-btn"
            onClick={() => setShowAddForm(true)}
            className="w-full py-2 bg-zinc-800/50 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-zinc-300 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
          >
            + 새 관리 마일스톤 생성하기
          </button>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3 bg-zinc-950/40 p-3.5 rounded-xl border border-zinc-800">
            <div>
              <label className="block text-[10px] font-semibold text-zinc-400 mb-1">마일스톤 타이틀</label>
              <input
                id="new-milestone-title-input"
                type="text"
                placeholder="예: 기술 보고서 최종 수정 및 배포"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full text-xs bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-zinc-200 focus:outline-none focus:border-emerald-500"
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-zinc-400 mb-1">상세 협업 기준</label>
              <textarea
                id="new-milestone-desc-input"
                placeholder="예: 최종 피드백 분석 후 보고서를 작성하여 파일 첨부완료하기"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                rows={2}
                className="w-full text-xs bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-zinc-200 focus:outline-none focus:border-emerald-500 resize-none"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-zinc-400 mb-1">목표 데드라인</label>
              <input
                id="new-milestone-date-input"
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="w-full text-xs bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-zinc-200 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                id="cancel-milestone-btn"
                onClick={() => setShowAddForm(false)}
                className="px-2.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 text-[11px] rounded-lg transition-colors"
              >
                취소
              </button>
              <button
                type="submit"
                id="submit-milestone-btn"
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-zinc-950 font-bold text-[11px] rounded-lg transition-colors shadow-md"
              >
                마일스톤 등록
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
