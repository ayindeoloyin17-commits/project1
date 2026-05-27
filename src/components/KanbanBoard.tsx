import React from 'react';
import { Task, Team, TaskStatus } from '../types';
import { Kanban, ArrowLeft, ArrowRight, Trash2, CheckSquare, Clock, Plus, HelpCircle } from 'lucide-react';

interface KanbanBoardProps {
  tasks: Task[];
  teams: Team[];
  onAddTask: (title: string, description: string, teamId: string, assigneeId: string | null) => void;
  onMoveTask: (id: string, newStatus: TaskStatus) => void;
  onDeleteTask: (id: string) => void;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  tasks,
  teams,
  onAddTask,
  onMoveTask,
  onDeleteTask
}) => {
  const [selectedTeamFilter, setSelectedTeamFilter] = React.useState<string>('all');
  const [showAddForm, setShowAddForm] = React.useState(false);
  
  // New task form states
  const [taskTitle, setTaskTitle] = React.useState('');
  const [taskDesc, setTaskDesc] = React.useState('');
  const [taskTeamId, setTaskTeamId] = React.useState(teams[0]?.id || '');
  const [taskAssigneeId, setTaskAssigneeId] = React.useState<string>('');

  // Synchronize first default team when teams list loads or changes
  React.useEffect(() => {
    if (teams.length > 0 && !taskTeamId) {
      setTaskTeamId(teams[0].id);
    }
  }, [teams, taskTeamId]);

  const activeFormTeam = teams.find(t => t.id === taskTeamId);
  const formTeamMembers = activeFormTeam ? activeFormTeam.members : [];

  // Synchronize assignee dropdown whenever selected team in form transitions
  React.useEffect(() => {
    if (formTeamMembers.length > 0) {
      setTaskAssigneeId(formTeamMembers[0].id);
    } else {
      setTaskAssigneeId('');
    }
  }, [taskTeamId, teams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim() || !taskTeamId) return;
    onAddTask(
      taskTitle.trim(),
      taskDesc.trim(),
      taskTeamId,
      taskAssigneeId ? taskAssigneeId : null
    );
    setTaskTitle('');
    setTaskDesc('');
    setShowAddForm(false);
  };

  // Filter tasks based on selected filter dropdown
  const filteredTasks = tasks.filter(task => {
    if (selectedTeamFilter === 'all') return true;
    return task.teamId === selectedTeamFilter;
  });

  const todoTasks = filteredTasks.filter(t => t.status === 'todo');
  const progressTasks = filteredTasks.filter(t => t.status === 'progress');
  const doneTasks = filteredTasks.filter(t => t.status === 'done');

  // Helper to find assignee name and role safely
  const getAssigneeInfo = (teamId: string, assigneeId: string | null) => {
    if (!assigneeId) return { name: '미지정', role: '역할 미정' };
    const team = teams.find(t => t.id === teamId);
    if (!team) return { name: '미지정', role: '역할 미정' };
    const member = team.members.find(m => m.id === assigneeId);
    if (!member) return { name: '미지정', role: '역할 미정' };
    return { name: member.name, role: member.role };
  };

  const shiftStatus = (id: string, currentStatus: TaskStatus, direction: 'left' | 'right') => {
    if (currentStatus === 'todo' && direction === 'right') {
      onMoveTask(id, 'progress');
    } else if (currentStatus === 'progress') {
      if (direction === 'left') onMoveTask(id, 'todo');
      if (direction === 'right') onMoveTask(id, 'done');
    } else if (currentStatus === 'done' && direction === 'left') {
      onMoveTask(id, 'progress');
    }
  };

  return (
    <div id="kanban-board-card" className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 backdrop-blur-md shadow-xl transition-all hover:border-zinc-700">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-lg font-bold text-zinc-100 flex items-center gap-2">
            <Kanban className="w-5 h-5 text-emerald-400" />
            3. 직관적인 드래그/클릭식 팀 칸반 보드
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">버튼을 클릭하여 할 일의 진행 상태를 좌우 컬럼으로 역동적으로 조작하세요.</p>
        </div>

        {/* Filter & Add Actions Toolbelt */}
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 bg-zinc-950/40 p-1 rounded-xl border border-zinc-800">
            <span className="text-[10px] font-semibold text-zinc-400 pl-2 pr-1">모둠 필터:</span>
            <select
              id="kanban-team-filter-select"
              value={selectedTeamFilter}
              onChange={(e) => setSelectedTeamFilter(e.target.value)}
              className="text-xs bg-zinc-900 border-none rounded-lg px-2 py-1 text-zinc-200 outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer text-center"
            >
              <option value="all">전체 모둠 보기</option>
              {teams.map(t => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>

          <button
            id="toggle-add-task-btn"
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-zinc-950 font-bold text-xs rounded-xl transition-colors flex items-center gap-1 shadow-md"
          >
            <Plus className="w-4 h-4" />
            할 일 추가
          </button>
        </div>
      </div>

      {/* Embedded New Task Form */}
      {showAddForm && (
        <div id="add-task-modal" className="mb-6 bg-zinc-950/40 border border-emerald-990/40 p-5 rounded-2xl">
          <h3 className="text-sm font-bold text-emerald-400 mb-3 flex items-center gap-1.5">
            <CheckSquare className="w-4 h-4" />
            새 태스크 계획 작성
          </h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-4">
              <label className="block text-[10px] font-semibold text-zinc-400 mb-1">대상 모둠</label>
              <select
                id="task-form-team-select"
                value={taskTeamId}
                onChange={(e) => setTaskTeamId(e.target.value)}
                className="w-full text-xs bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-zinc-200 focus:outline-none focus:border-emerald-500"
              >
                {teams.length === 0 ? (
                  <option value="">(먼저 모둠을 생성해 주세요)</option>
                ) : (
                  teams.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))
                )}
              </select>
            </div>

            <div className="md:col-span-4">
              <label className="block text-[10px] font-semibold text-zinc-400 mb-1">수행 팀원 (R&R)</label>
              <select
                id="task-form-assignee-select"
                value={taskAssigneeId}
                onChange={(e) => setTaskAssigneeId(e.target.value)}
                className="w-full text-xs bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-zinc-200 focus:outline-none focus:border-emerald-500"
                disabled={formTeamMembers.length === 0}
              >
                {formTeamMembers.length === 0 ? (
                  <option value="">(선택 가능한 팀 동료 없음)</option>
                ) : (
                  formTeamMembers.map(m => (
                    <option key={m.id} value={m.id}>{m.name} ({m.role})</option>
                  ))
                )}
              </select>
            </div>

            <div className="md:col-span-4">
              <label className="block text-[10px] font-semibold text-zinc-400 mb-1">태스크 핵심 타이틀</label>
              <input
                id="task-form-title-input"
                type="text"
                placeholder="예: 데이터 구조 다이어그램 작성"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                className="w-full text-xs bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-zinc-200 focus:outline-none focus:border-emerald-500"
                required
              />
            </div>

            <div className="md:col-span-10">
              <label className="block text-[10px] font-semibold text-zinc-400 mb-1">세부 수행 내용</label>
              <input
                id="task-form-desc-input"
                type="text"
                placeholder="예: 피그마 혹은 파워포인트를 활용하여 컴포넌트 간 데이터 전달도를 그려옵니다."
                value={taskDesc}
                onChange={(e) => setTaskDesc(e.target.value)}
                className="w-full text-xs bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-zinc-200 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="md:col-span-2 flex items-end justify-end">
              <button
                type="submit"
                id="task-form-submit-btn"
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-zinc-950 font-bold rounded-lg text-xs transition-colors"
                disabled={teams.length === 0}
              >
                추가 완료
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Columns Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* TO DO Column */}
        <div id="todo-column" className="bg-zinc-950/30 rounded-xl border border-zinc-800/80 p-4 transition-all">
          <div className="flex items-center justify-between border-b border-rose-500/20 pb-2 mb-3">
            <h3 className="text-xs font-bold text-zinc-300 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
              할 일 (To Do)
            </h3>
            <span className="text-[10px] font-mono font-bold text-rose-400 bg-rose-950/40 px-2 py-0.5 rounded border border-rose-900/40">
              {todoTasks.length}
            </span>
          </div>

          <div className="space-y-3 min-h-[300px] overflow-y-auto max-h-[420px] pr-1">
            {todoTasks.length === 0 ? (
              <div className="h-full min-h-[140px] flex flex-col items-center justify-center p-6 text-center text-zinc-600 border border-dashed border-zinc-850 rounded-xl">
                <Clock className="w-6 h-6 text-zinc-700 mb-1.5" />
                <span className="text-[11px] font-medium">대기 중인 태스크가 없습니다</span>
              </div>
            ) : (
              todoTasks.map(task => renderTaskCard(task, 'todo'))
            )}
          </div>
        </div>

        {/* IN PROGRESS Column */}
        <div id="progress-column" className="bg-zinc-950/30 rounded-xl border border-zinc-800/80 p-4 transition-all">
          <div className="flex items-center justify-between border-b border-amber-500/20 pb-2 mb-3">
            <h3 className="text-xs font-bold text-zinc-300 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              진행 중 (In Progress)
            </h3>
            <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-950/40 px-2 py-0.5 rounded border border-amber-900/40">
              {progressTasks.length}
            </span>
          </div>

          <div className="space-y-3 min-h-[300px] overflow-y-auto max-h-[420px] pr-1">
            {progressTasks.length === 0 ? (
              <div className="h-full min-h-[140px] flex flex-col items-center justify-center p-6 text-center text-zinc-600 border border-dashed border-zinc-850 rounded-xl">
                <Clock className="w-6 h-6 text-zinc-700 mb-1.5 animate-spin" style={{ animationDuration: '4s' }} />
                <span className="text-[11px] font-medium">진행 중인 태스크가 없습니다</span>
              </div>
            ) : (
              progressTasks.map(task => renderTaskCard(task, 'progress'))
            )}
          </div>
        </div>

        {/* DONE Column */}
        <div id="done-column" className="bg-zinc-950/30 rounded-xl border border-zinc-800/80 p-4 transition-all">
          <div className="flex items-center justify-between border-b border-emerald-500/20 pb-2 mb-3">
            <h3 className="text-xs font-bold text-zinc-300 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              완료 (Done)
            </h3>
            <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-900/40">
              {doneTasks.length}
            </span>
          </div>

          <div className="space-y-3 min-h-[300px] overflow-y-auto max-h-[420px] pr-1">
            {doneTasks.length === 0 ? (
              <div className="h-full min-h-[140px] flex flex-col items-center justify-center p-6 text-center text-zinc-600 border border-dashed border-zinc-850 rounded-xl">
                <CheckSquare className="w-6 h-6 text-zinc-700 mb-1.5" />
                <span className="text-[11px] font-medium">아직 완료한 태스크가 없습니다</span>
              </div>
            ) : (
              doneTasks.map(task => renderTaskCard(task, 'done'))
            )}
          </div>
        </div>

      </div>
    </div>
  );

  // Helper routine to render visual task card with moving arrows
  function renderTaskCard(task: Task, columnStatus: TaskStatus) {
    const parentTeam = teams.find(t => t.id === task.teamId);
    const { name: assigneeName, role: assigneeRole } = getAssigneeInfo(task.teamId, task.assigneeId);
    
    // Choose specific theme color depending on matching parent team structure
    const teamColorText = parentTeam?.color?.includes('cyan') 
      ? 'text-cyan-400 bg-cyan-950/40 border-cyan-850'
      : parentTeam?.color?.includes('emerald')
      ? 'text-emerald-400 bg-emerald-950/40 border-emerald-850'
      : parentTeam?.color?.includes('purple')
      ? 'text-purple-400 bg-purple-950/40 border-purple-850'
      : parentTeam?.color?.includes('amber')
      ? 'text-amber-400 bg-amber-950/40 border-amber-850'
      : 'text-zinc-400 bg-zinc-900 border-zinc-800';

    return (
      <div
        id={`task-card-${task.id}`}
        key={task.id}
        className="bg-zinc-900/70 border border-zinc-850 rounded-xl p-3.5 hover:border-zinc-750 transition-all group shadow-sm flex flex-col justify-between"
      >
        <div>
          {/* Header row in Task Card */}
          <div className="flex items-center justify-between mb-2">
            <span className={`text-[9px] font-mono px-2 py-0.5 rounded border ${teamColorText}`}>
              {parentTeam ? parentTeam.name : '알수없음'}
            </span>
            <button
              id={`delete-task-btn-${task.id}`}
              onClick={() => onDeleteTask(task.id)}
              className="text-zinc-600 hover:text-rose-400 p-1 rounded hover:bg-zinc-800 opacity-0 group-hover:opacity-100 transition-all"
              title="활동 삭제"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Title & Info */}
          <h4 className="text-xs font-bold text-zinc-200 leading-snug group-hover:text-zinc-50 transition-colors">
            {task.title}
          </h4>
          
          {task.description && (
            <p className="text-[11px] text-zinc-400 mt-1 lines-clamp-2 leading-relaxed whitespace-pre-line">
              {task.description}
            </p>
          )}
        </div>

        {/* Footer info: assignee + navigation arrows */}
        <div className="mt-3.5 pt-2.5 border-t border-zinc-850/80 flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5 overflow-hidden">
            <div className="w-5 h-5 rounded-full bg-zinc-800 border border-zinc-750 text-[10px] text-emerald-400 font-bold flex items-center justify-center flex-shrink-0">
              {assigneeName.charAt(0)}
            </div>
            <div className="truncate text-left">
              <div className="text-[10px] font-semibold text-zinc-300 truncate">{assigneeName}</div>
              <div className="text-[8px] text-zinc-500 font-mono truncate">{assigneeRole}</div>
            </div>
          </div>

          {/* Action trigger arrows */}
          <div className="flex items-center gap-1.5 flex-shrink-0">
            {/* Left shift arrow */}
            {columnStatus !== 'todo' && (
              <button
                id={`move-left-${task.id}`}
                onClick={() => shiftStatus(task.id, columnStatus, 'left')}
                className="w-6 h-6 rounded-lg bg-zinc-800/80 hover:bg-zinc-850 hover:text-emerald-400 text-zinc-400 border border-zinc-800/80 flex items-center justify-center transition-colors shadow-sm"
                title={columnStatus === 'done' ? '진행 중 컬럼으로 이동' : '할 일 컬럼으로 이동'}
              >
                <ArrowLeft className="w-3 h-3" />
              </button>
            )}

            {/* Right shift arrow */}
            {columnStatus !== 'done' && (
              <button
                id={`move-right-${task.id}`}
                onClick={() => shiftStatus(task.id, columnStatus, 'right')}
                className="w-6 h-6 rounded-lg bg-zinc-800/80 hover:bg-zinc-850 hover:text-emerald-400 text-zinc-400 border border-zinc-800/80 flex items-center justify-center transition-colors shadow-sm"
                title={columnStatus === 'todo' ? '진행 중 컬럼으로 이동' : '완료 컬럼으로 이동'}
              >
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }
};
