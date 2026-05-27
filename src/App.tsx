import React from 'react';
import { Team, Task, Feedback, Milestone, TaskStatus, Member } from './types';
import { 
  INITIAL_TEAMS, 
  INITIAL_TASKS, 
  INITIAL_FEEDBACKS, 
  INITIAL_MILESTONES,
  TEAM_COLORS 
} from './initialData';

// Subcomponents
import { TeamOrganizer } from './components/TeamOrganizer';
import { KanbanBoard } from './components/KanbanBoard';
import { FeedbackSection } from './components/FeedbackSection';
import { MilestoneTracker } from './components/MilestoneTracker';

// Lucide Icons
import { 
  Sparkles, 
  Trophy, 
  Clock, 
  RotateCcw, 
  Lightbulb, 
  Award, 
  CheckCircle,
  HelpCircle,
  Users2
} from 'lucide-react';

export default function App() {
  // State Initialization with local storage fallbacks
  const [teams, setTeams] = React.useState<Team[]>(() => {
    const saved = localStorage.getItem('team_builder_teams');
    return saved ? JSON.parse(saved) : INITIAL_TEAMS;
  });

  const [tasks, setTasks] = React.useState<Task[]>(() => {
    const saved = localStorage.getItem('team_builder_tasks');
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });

  const [feedbacks, setFeedbacks] = React.useState<Feedback[]>(() => {
    const saved = localStorage.getItem('team_builder_feedbacks');
    return saved ? JSON.parse(saved) : INITIAL_FEEDBACKS;
  });

  const [milestones, setMilestones] = React.useState<Milestone[]>(() => {
    const saved = localStorage.getItem('team_builder_milestones');
    return saved ? JSON.parse(saved) : INITIAL_MILESTONES;
  });

  // Clock state for beautiful classroom atmosphere
  const [currentTime, setCurrentTime] = React.useState('');

  React.useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Save changes to localStorage automatically
  React.useEffect(() => {
    localStorage.setItem('team_builder_teams', JSON.stringify(teams));
  }, [teams]);

  React.useEffect(() => {
    localStorage.setItem('team_builder_tasks', JSON.stringify(tasks));
  }, [tasks]);

  React.useEffect(() => {
    localStorage.setItem('team_builder_feedbacks', JSON.stringify(feedbacks));
  }, [feedbacks]);

  React.useEffect(() => {
    localStorage.setItem('team_builder_milestones', JSON.stringify(milestones));
  }, [milestones]);

  // RESET FULL APP TO DEFAULT SEED DATA
  const handleResetToDefault = () => {
    if (window.confirm('기존 저장 데이터가 모두 지워집니다. 학급 초기 샘플 데이터로 복원할까요?')) {
      setTeams(INITIAL_TEAMS);
      setTasks(INITIAL_TASKS);
      setFeedbacks(INITIAL_FEEDBACKS);
      setMilestones(INITIAL_MILESTONES);
    }
  };

  // 1. SMART RANDOM TEAM FORMATION LOGIC (Fisher-Yates partitioner)
  const handleShuffleTeams = (namesString: string, requestedCount: number) => {
    // Parse names from input split by comma(,) or dot(.) or newline(\n)
    const rawNames = namesString.split(/[,.\n]/);
    const cleanedNames = rawNames
      .map(name => name.trim())
      .filter(name => name.length > 0);

    if (cleanedNames.length === 0) {
      alert('유효한 학생 이름이 입력되지 않았습니다. 쉼표(,)나 마침표(.)로 구분하여 재시도해 주세요.');
      return;
    }

    // Fisher-Yates Shuffle
    const shuffled = [...cleanedNames];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    // Form appropriate partition
    const count = Math.min(requestedCount, shuffled.length);
    const newTeams: Team[] = Array.from({ length: count }, (_, i) => ({
      id: `team-${Date.now()}-${i + 1}`,
      name: `${i + 1}모둠`,
      color: TEAM_COLORS[i % TEAM_COLORS.length],
      members: []
    }));

    // Distribute students evenly
    shuffled.forEach((studentName, i) => {
      const targetTeamIndex = i % count;
      const memberId = `mem-${Date.now()}-${i}`;
      
      // Select appropriate initial starting role
      const memberCount = newTeams[targetTeamIndex].members.length;
      let initialRole = '개발자';
      if (memberCount === 0) initialRole = 'PM (기획총괄)';
      else if (memberCount === 1) initialRole = 'UI/UX 디자이너';
      else if (memberCount === 2) initialRole = 'QA/테스터';
      else if (memberCount === 3) initialRole = '발표자/서기';

      newTeams[targetTeamIndex].members.push({
        id: memberId,
        name: studentName,
        role: initialRole
      });
    });

    setTeams(newTeams);
    // Flush tasks and feedbacks that were bound to obsolete teams
    setTasks([]);
  };

  // 2. TEAM MEMBER R&R ROLES UPDATE LOGIC
  const handleUpdateMemberRole = (teamId: string, memberId: string, newRole: string) => {
    let targetRole = newRole;
    
    // Support Custom Input text prompt fallback
    if (newRole === 'custom-input') {
      const customVal = window.prompt('부여하려는 맞춤 임무/역할명을 상세히 기입하세요:', '인프라 엔지니어');
      if (customVal && customVal.trim()) {
        targetRole = customVal.trim();
      } else {
        return; // Retain current
      }
    }

    setTeams(prevTeams => 
      prevTeams.map(t => {
        if (t.id === teamId) {
          return {
            ...t,
            members: t.members.map(m => m.id === memberId ? { ...m, role: targetRole } : m)
          };
        }
        return t;
      })
    );
  };

  const handleUpdateMemberName = (teamId: string, memberId: string, newName: string) => {
    // Skip empty updates
    if (!newName.trim()) return;

    // Detect old member name to cascade rename in feedback or task assignees
    let oldName = '';
    const updatedTeams = teams.map(t => {
      if (t.id === teamId) {
        const targetMember = t.members.find(m => m.id === memberId);
        if (targetMember) oldName = targetMember.name;
        return {
          ...t,
          members: t.members.map(m => m.id === memberId ? { ...m, name: newName.trim() } : m)
        };
      }
      return t;
    });

    setTeams(updatedTeams);

    // Cascade rename to feedbacks for data consistency
    if (oldName) {
      setFeedbacks(oldFeedbacks => 
        oldFeedbacks.map(f => {
          let nextG = f.giverName;
          let nextR = f.receiverName;
          if (f.giverName === oldName && f.teamId === teamId) nextG = newName.trim();
          if (f.receiverName === oldName && f.teamId === teamId) nextR = newName.trim();
          return { ...f, giverName: nextG, receiverName: nextR };
        })
      );
    }
  };

  const handleAddMemberToTeam = (teamId: string, name: string, role: string) => {
    setTeams(prevTeams => 
      prevTeams.map(t => {
        if (t.id === teamId) {
          const newMember: Member = {
            id: `mem-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            name,
            role
          };
          return {
            ...t,
            members: [...t.members, newMember]
          };
        }
        return t;
      })
    );
  };

  const handleRemoveMemberFromTeam = (teamId: string, memberId: string) => {
    setTeams(prevTeams => 
      prevTeams.map(t => {
        if (t.id === teamId) {
          return {
            ...t,
            members: t.members.filter(m => m.id !== memberId)
          };
        }
        return t;
      })
    );
    // Unassign tasks from this member
    setTasks(prevTasks => 
      prevTasks.map(task => 
        task.assigneeId === memberId ? { ...task, assigneeId: null } : task
      )
    );
  };

  const handleUpdateTeamName = (teamId: string, newName: string) => {
    setTeams(prevTeams => 
      prevTeams.map(t => t.id === teamId ? { ...t, name: newName } : t)
    );
  };

  const handleClearAllTeams = () => {
    if (window.confirm('정말로 전체 모둠을 즉시 해체할까요? 관련 태스크 및 피드백 카드가 삭제 처리될 수 있습니다.')) {
      setTeams([]);
      setTasks([]);
      setFeedbacks([]);
    }
  };

  // 3. KANBAN TASK EVENT MANAGEMENT
  const handleAddTask = (title: string, description: string, teamId: string, assigneeId: string | null) => {
    const newTask: Task = {
      id: `task-${Date.now()}`,
      title,
      description,
      teamId,
      assigneeId,
      status: 'todo'
    };
    setTasks(prev => [...prev, newTask]);
  };

  const handleMoveTask = (id: string, newStatus: TaskStatus) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status: newStatus } : t));
  };

  const handleDeleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  // 4. PEER FEEDBACK SYSTEM
  const handleAddFeedback = (giverName: string, receiverName: string, teamId: string, rating: number, comment: string) => {
    const newFeedback: Feedback = {
      id: `fb-${Date.now()}`,
      giverName,
      receiverName,
      teamId,
      rating,
      comment,
      createdAt: new Date().toISOString()
    };
    setFeedbacks(prev => [newFeedback, ...prev]);
  };

  const handleDeleteFeedback = (id: string) => {
    setFeedbacks(prev => prev.filter(f => f.id !== id));
  };

  // 5. MILESTONE PROGRESS LOGIC
  const handleToggleMilestone = (id: string) => {
    setMilestones(prev => prev.map(m => m.id === id ? { ...m, isCompleted: !m.isCompleted } : m));
  };

  const handleAddMilestone = (title: string, description: string, dueDate: string) => {
    const newMilestone: Milestone = {
      id: `ms-${Date.now()}`,
      title,
      description,
      isCompleted: false,
      dueDate
    };
    setMilestones(prev => [...prev, newMilestone]);
  };

  // CALCULATE ACTIVE METRICS
  const totalStudentsCount = teams.reduce((acc, curr) => acc + curr.members.length, 0);
  const completedMilestones = milestones.filter(m => m.isCompleted).length;
  const overallProgressPercent = Math.round((completedMilestones / (milestones.length || 1)) * 100);

  // Kanban task completion rates
  const finishedTasksCount = tasks.filter(t => t.status === 'done').length;
  const taskCompletionRate = tasks.length > 0 ? Math.round((finishedTasksCount / tasks.length) * 100) : 0;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans selection:bg-cyan-500/20 selection:text-cyan-300">
      
      {/* GLOBAL COSMIC HEADER */}
      <header className="border-b border-zinc-850 bg-zinc-900/40 backdrop-blur-md sticky top-0 z-40 transition-all">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          
          {/* Logo Brand Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center text-white font-extrabold shadow-[0_0_15px_rgba(6,182,212,0.3)] hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-zinc-50 via-zinc-200 to-zinc-400">
                  모둠 조직 및 학급 팀 빌딩 협업기
                </h1>
                <span className="text-[10px] uppercase font-mono tracking-widest text-cyan-400 bg-cyan-950/65 px-2 py-0.5 rounded border border-cyan-900">
                  Smart Suite
                </span>
              </div>
              <p className="text-xs text-zinc-400 mt-0.5">
                스마트 랜덤 모둠 편성, R&R 역할 매치, 대화식 칸반 보드, 상호 칭찬 소통과 일정관리를 관리합니다.
              </p>
            </div>
          </div>

          {/* Interactive Clock & Setup Controller */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-[10px] font-semibold text-zinc-500 font-mono tracking-wider">CLASSROOM CURRENT LOCAL TIME</div>
              <div className="text-xs font-mono font-medium text-zinc-300">{currentTime || '로딩 중...'}</div>
            </div>

            <button
              id="reset-demo-btn"
              onClick={handleResetToDefault}
              className="px-3 py-2 bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-zinc-350 hover:text-white rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 shadow-sm"
              title="초기 세팅 데이터로 즉시 초기화"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              샘플 복원
            </button>
          </div>

        </div>

        {/* CONDITION 5: DYNAMIC PROGRESS LAMPS HEADER UNIT */}
        <div className="border-t border-zinc-900 bg-zinc-950/90 px-4 py-3 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            
            <div className="flex items-center gap-3">
              <Award className="w-4.5 h-4.5 text-emerald-400" />
              <div className="text-xs">
                <span className="font-bold text-zinc-300">학급 협업 종합 진척률:</span>{' '}
                <span className="font-black text-emerald-400 font-mono text-sm leading-none">{overallProgressPercent}% 달성</span>
              </div>
              
              {/* Overall percentage mini status bar */}
              <div className="w-24 h-1.5 bg-zinc-800 rounded-full overflow-hidden hidden sm:block">
                <div 
                  className="h-full bg-emerald-500 shadow-[0_0_8px_#10b981] transition-all duration-300"
                  style={{ width: `${overallProgressPercent}%` }}
                />
              </div>
            </div>

            {/* Dynamic LED Status Lamps mapped from Milestones */}
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-[10px] font-bold text-zinc-500 font-mono uppercase">Status Lamps:</span>
              <div className="flex items-center gap-2.5">
                {milestones.map((ms, index) => {
                  const isActive = ms.isCompleted;
                  return (
                    <div
                      key={ms.id}
                      onClick={() => handleToggleMilestone(ms.id)}
                      className={`group relative flex items-center gap-1.5 px-2 py-1 rounded-md border text-[10px] cursor-pointer transition-all ${
                        isActive
                          ? 'bg-emerald-950/40 border-emerald-800 text-emerald-300 shadow-[0_0_8px_rgba(16,185,129,0.15)]'
                          : 'bg-zinc-900/50 border-zinc-800 text-zinc-500 hover:text-zinc-300 hover:border-zinc-700'
                      }`}
                      title={`상태 보드: ${ms.title} (${isActive ? '달성 완료' : '대기 중'})`}
                    >
                      {/* LED Bulb Glow */}
                      <span 
                        className={`w-2 h-2 rounded-full transition-all duration-300 ${
                          isActive 
                            ? 'bg-emerald-400 shadow-[0_0_10px_#10b981] animate-pulse' 
                            : 'bg-zinc-800'
                        }`}
                      />
                      <span className="font-mono font-bold">{index + 1}단계</span>

                      {/* Hover Tooltip tooltip */}
                      <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 w-48 bg-zinc-950 text-zinc-100 text-[9px] p-2 rounded border border-zinc-800 shadow-xl opacity-0 transition-opacity group-hover:opacity-100 z-50 text-center leading-relaxed">
                        <span className="font-bold block text-emerald-400 mb-0.5">{ms.title}</span>
                        {ms.dueDate} 데드라인 • {isActive ? '참여 완료' : '진행 대기'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        </div>
      </header>

      {/* CORE WORKSPACE container (SINGLE VIEW LAYOUT) */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 sm:px-6 lg:px-8 space-y-6">
        
        {/* TOP LEVEL INTUITIVE HEURISTICS BANNER */}
        <div id="welcome-alert" className="bg-gradient-to-r from-cyan-950/30 via-zinc-900/60 to-indigo-950/30 border border-zinc-800 p-4 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-950 border border-indigo-800 flex items-center justify-center text-indigo-400 font-bold flex-shrink-0">
              <Lightbulb className="w-4.5 h-4.5 animate-bounce" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-zinc-200">학급 협업 시나리오 요약</h4>
              <p className="text-[10.5px] text-zinc-400 mt-0.5">
                편성기에서 모둠을 생성하면 ➔ 역할 분담표에서 R&R이 완성되고 ➔ 칸반 보드에서 수행 상태가 업데이트되며 ➔ 상호 감사 카드를 남겨 칭찬하고 ➔ 마일스톤에 체크하며 전체 과정을 완료합니다.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0 bg-zinc-950/60 p-2 rounded-xl border border-zinc-850">
            <div className="text-center px-3 border-r border-zinc-850">
              <span className="block text-[10px] text-zinc-500 font-semibold uppercase">조직된 모둠</span>
              <span className="text-md font-extrabold text-cyan-400 font-mono">{teams.length}개</span>
            </div>
            <div className="text-center px-3 border-r border-zinc-850">
              <span className="block text-[10px] text-zinc-500 font-semibold uppercase">참여 학생</span>
              <span className="text-md font-extrabold text-indigo-400 font-mono">{totalStudentsCount}명</span>
            </div>
            <div className="text-center px-3">
              <span className="block text-[10px] text-zinc-500 font-semibold uppercase">진행 태스크</span>
              <span className="text-md font-extrabold text-amber-400 font-mono">{tasks.length}개</span>
            </div>
          </div>
        </div>

        {/* FOLD PART 1: TEAM AUTO-SHUFFLER & DISPOSITION ROSTER (Condition 1 & 2) */}
        <section id="module-team-organizer" className="transition-all duration-300">
          <TeamOrganizer
            teams={teams}
            onShuffleTeams={handleShuffleTeams}
            onUpdateMemberRole={handleUpdateMemberRole}
            onUpdateMemberName={handleUpdateMemberName}
            onAddMemberToTeam={handleAddMemberToTeam}
            onRemoveMemberFromTeam={handleRemoveMemberFromTeam}
            onUpdateTeamName={handleUpdateTeamName}
            onClearAllTeams={handleClearAllTeams}
          />
        </section>

        {/* FOLD PART 2: THE INTERACTIVE KANBAN BOARD SYSTEM (Condition 3) */}
        <section id="module-kanban-board" className="transition-all duration-300">
          <KanbanBoard
            tasks={tasks}
            teams={teams}
            onAddTask={handleAddTask}
            onMoveTask={handleMoveTask}
            onDeleteTask={handleDeleteTask}
          />
        </section>

        {/* FOLD PART 3: PEER PRAISE BOARD AND SCHEDULE MILESTONE TIMELINE (Condition 4 & 5) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          
          <section id="module-feedback" className="xl:col-span-7 transition-all duration-300">
            <FeedbackSection
              feedbacks={feedbacks}
              teams={teams}
              onAddFeedback={handleAddFeedback}
              onDeleteFeedback={handleDeleteFeedback}
            />
          </section>

          <section id="module-milestone-tracker" className="xl:col-span-5 transition-all duration-300">
            <MilestoneTracker
              milestones={milestones}
              onToggleMilestone={handleToggleMilestone}
              onAddMilestone={handleAddMilestone}
            />
          </section>

        </div>

      </main>

      {/* FOOTER */}
      <footer className="border-t border-zinc-900 bg-zinc-950 p-6 mt-12">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div className="flex items-center gap-2">
            <Users2 className="w-4 h-4 text-cyan-500" />
            <span>학급 팀 빌딩 협업기 • Classroom Collaboration Framework</span>
          </div>
          <div>
            <span>본 앱은 React 19, TypeScript 및 Tailwind v4로 안전하게 구동 중입니다.</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
