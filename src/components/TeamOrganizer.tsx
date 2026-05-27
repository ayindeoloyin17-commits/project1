import React from 'react';
import { Team, Member } from '../types';
import { TEAM_COLORS, INITIAL_STUDENTS } from '../initialData';
import { Users, Shuffle, Plus, Trash2, Edit2, ShieldAlert, Award, Star } from 'lucide-react';

interface TeamOrganizerProps {
  teams: Team[];
  onShuffleTeams: (namesString: string, teamCount: number) => void;
  onUpdateMemberRole: (teamId: string, memberId: string, newRole: string) => void;
  onUpdateMemberName: (teamId: string, memberId: string, newName: string) => void;
  onAddMemberToTeam: (teamId: string, name: string, role: string) => void;
  onRemoveMemberFromTeam: (teamId: string, memberId: string) => void;
  onUpdateTeamName: (teamId: string, newName: string) => void;
  onClearAllTeams: () => void;
}

export const TeamOrganizer: React.FC<TeamOrganizerProps> = ({
  teams,
  onShuffleTeams,
  onUpdateMemberRole,
  onUpdateMemberName,
  onAddMemberToTeam,
  onRemoveMemberFromTeam,
  onUpdateTeamName,
  onClearAllTeams,
}) => {
  const [namesInput, setNamesInput] = React.useState(INITIAL_STUDENTS);
  const [teamCount, setTeamCount] = React.useState(3);
  const [editingTeamId, setEditingTeamId] = React.useState<string | null>(null);
  const [tempTeamName, setTempTeamName] = React.useState('');
  
  // Custom new member form trackers
  const [newMemberNames, setNewMemberNames] = React.useState<{ [teamId: string]: string }>({});
  const [newMemberRoles, setNewMemberRoles] = React.useState<{ [teamId: string]: string }>({});

  const handleShuffle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!namesInput.trim() || teamCount < 1) return;
    onShuffleTeams(namesInput, teamCount);
  };

  const startRenameTeam = (teamId: string, currentName: string) => {
    setEditingTeamId(teamId);
    setTempTeamName(currentName);
  };

  const saveTeamName = (teamId: string) => {
    if (tempTeamName.trim()) {
      onUpdateTeamName(teamId, tempTeamName.trim());
    }
    setEditingTeamId(null);
  };

  const handleAddMemberSubmit = (teamId: string) => {
    const name = newMemberNames[teamId] || '';
    const role = newMemberRoles[teamId] || '개발자';
    if (!name.trim()) return;

    onAddMemberToTeam(teamId, name.trim(), role);
    
    // Clear the input
    setNewMemberNames(prev => ({ ...prev, [teamId]: '' }));
    setNewMemberRoles(prev => ({ ...prev, [teamId]: '개발자' }));
  };

  // Standard predefined software/project roles for speed selection
  const STANDARDIZED_ROLES = [
    'PM (기획총괄)',
    'UI/UX 디자이너',
    '프론트엔드 개발자',
    '백엔드 개발자',
    'QA/테스터',
    '발표자/서기'
  ];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      
      {/* LEFT FORM: TEAM INITIALIZER (Requirement 1) */}
      <div id="team-initializer-card" className="xl:col-span-4 bg-zinc-900/60 border border-zinc-800 rounded-2xl p-5 backdrop-blur-md shadow-xl flex flex-col justify-between h-fit">
        <div>
          <h2 className="text-lg font-bold text-zinc-100 flex items-center gap-2 mb-1">
            <Shuffle className="w-5 h-5 text-cyan-400" />
            1. 스마트 랜덤 모둠 자동 편성기
          </h2>
          <p className="text-xs text-zinc-400 mb-4 leading-relaxed">
            학생 명단을 마침표(.)나 쉼표(,)로 구분해 입력해 주세요. 난수 배정과 무작위 셔플을 통해 모둠 카드가 완성됩니다.
          </p>

          <form onSubmit={handleShuffle} className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-[11px] font-semibold text-zinc-405">학생 명단 입력창</label>
                <button
                  type="button"
                  id="reset-student-list-btn"
                  onClick={() => setNamesInput(INITIAL_STUDENTS)}
                  className="text-[10px] text-cyan-450 hover:underline hover:text-cyan-400 font-mono"
                >
                  기본 샘플 복원
                </button>
              </div>
              <textarea
                id="student-names-textarea"
                value={namesInput}
                onChange={(e) => setNamesInput(e.target.value)}
                rows={5}
                placeholder="예: 홍길동. 장보고, 유관순. 강감찬, 이순신, 심사임당"
                className="w-full text-xs font-mono bg-zinc-950/80 border border-zinc-800 rounded-xl px-3 py-2.5 text-zinc-200 focus:outline-none focus:border-cyan-500 leading-relaxed resize-none"
                required
              />
              <div className="flex justify-end mt-1">
                <span className="text-[10px] text-zinc-500">
                  총 입력된 이름 수: {namesInput.split(/[,.]\s*/).filter(Boolean).length}명
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11px] font-semibold text-zinc-400 mb-1.5">편성할 모둠 수</label>
                <div className="flex items-center gap-1">
                  <input
                    id="team-count-input"
                    type="number"
                    min={1}
                    max={15}
                    value={teamCount}
                    onChange={(e) => setTeamCount(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full text-xs text-center bg-zinc-950/80 border border-zinc-800 rounded-xl px-3 py-2 text-zinc-200 font-mono focus:outline-none focus:border-cyan-500"
                  />
                  <span className="text-xs text-zinc-400 ml-1">개</span>
                </div>
              </div>

              <div className="flex items-end justify-end">
                <button
                  type="button"
                  id="clear-teams-btn"
                  onClick={onClearAllTeams}
                  className="w-full py-2 bg-zinc-950/60 hover:bg-zinc-900 border border-zinc-800 text-zinc-450 hover:text-rose-400 text-xs font-bold rounded-xl transition-all"
                >
                  조직 전체 초기화
                </button>
              </div>
            </div>

            <button
              type="submit"
              id="shuffle-submit-btn"
              className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-450 hover:to-blue-500 text-zinc-950 font-extrabold text-sm rounded-xl transition-all shadow-[0_0_15px_rgba(6,182,212,0.2)] hover:shadow-[0_0_20px_rgba(6,182,212,0.3)] flex items-center justify-center gap-2 mt-4"
            >
              <Shuffle className="w-4 h-4" />
              스마트 랜덤 모둠 편성하기
            </button>
          </form>
        </div>

        {/* Status Help */}
        <div className="mt-6 p-3 bg-zinc-950/40 rounded-xl border border-zinc-800/60 text-[11px] text-zinc-400 flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
          <p className="leading-normal">
            <strong>자동 매칭 룰</strong>: 입력된 학생 명단을 편향 없이 공평하게 난수로 무작위 분등 배포합니다. 생성된 모둠 내에서 자유롭게 팀원을 추가하거나 세부 역할을 바꿀 수 있습니다.
          </p>
        </div>
      </div>

      {/* RIGHT TEAMS VIEWER: R&R ASSIGNMENT BOARD (Requirement 2) */}
      <div id="teams-dashboard-board" className="xl:col-span-8 flex flex-col justify-between">
        <div className="flex items-center justify-between mb-3.5">
          <div>
            <h3 className="text-md font-bold text-zinc-200 flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-400" />
              2. 팀 내부 R&R 역할 분담표 시스템 ({teams.length}개 모둠 조직됨)
            </h3>
            <span className="text-xs text-zinc-400">각 구성이 맡은 메인 프로젝트 임무를 할당하고 인공 R&R 현황을 모니터링 합니다.</span>
          </div>
        </div>

        {teams.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-12 bg-zinc-950/20 rounded-2xl border-2 border-dashed border-zinc-800 text-center min-h-[350px]">
            <Users className="w-12 h-12 text-zinc-700 mb-3" />
            <h3 className="text-sm font-semibold text-zinc-400">조직된 모둠이 존재하지 않습니다.</h3>
            <p className="text-xs text-zinc-500 max-w-sm mt-1.5 leading-relaxed">
              왼쪽 자동 편성기에서 학생 목록과 원하는 팀 수를 기입한 뒤 <strong>‘스마트 랜덤 모둠 편성하기’</strong> 버튼을 눌러보세요!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {teams.map((team, index) => {
              // Role statistics for this team
              const rolesCount = team.members.reduce((acc, curr) => {
                const shortRole = curr.role.split('(')[0].trim();
                acc[shortRole] = (acc[shortRole] || 0) + 1;
                return acc;
              }, {} as { [key: string]: number });

              return (
                <div
                  id={`team-card-${team.id}`}
                  key={team.id}
                  className="bg-zinc-900/40 border border-zinc-800 rounded-xl overflow-hidden focus-within:border-zinc-750 transition-all shadow-md hover:shadow-lg flex flex-col justify-between"
                >
                  {/* Dynamic Gradient Header with Team Name inline editor */}
                  <div className={`p-4 bg-gradient-to-r ${team.color} text-zinc-950 font-bold flex items-center justify-between relative`}>
                    {editingTeamId === team.id ? (
                      <div className="flex items-center gap-1.5 w-full mr-4">
                        <input
                          id={`rename-team-input-${team.id}`}
                          type="text"
                          value={tempTeamName}
                          onChange={(e) => setTempTeamName(e.target.value)}
                          className="bg-zinc-950 text-zinc-100 text-xs font-bold rounded px-2 py-1 outline-none w-full"
                          maxLength={16}
                        />
                        <button
                          id={`save-team-name-btn-${team.id}`}
                          onClick={() => saveTeamName(team.id)}
                          className="px-2 py-1 bg-zinc-200 text-zinc-950 font-bold text-[10px] rounded hover:bg-white"
                        >
                          저장
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 group/title">
                        <h4 className="text-sm tracking-tight text-white drop-shadow-sm font-black">
                          {team.name}
                        </h4>
                        <button
                          id={`edit-team-name-trigger-${team.id}`}
                          onClick={() => startRenameTeam(team.id, team.name)}
                          className="text-white/65 hover:text-white p-0.5 rounded transition-colors"
                          title="이름 수정"
                        >
                          <Edit2 className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                    
                    <span className="text-[10px] bg-zinc-900/80 text-white font-mono px-2 py-0.5 rounded-full border border-white/10">
                      정원 {team.members.length}명
                    </span>
                  </div>

                  {/* Roster & Role Matrix */}
                  <div className="p-4 space-y-2.5 flex-1">
                    {team.members.length === 0 ? (
                      <div className="text-center py-6 text-[11px] text-zinc-500 border border-dashed border-zinc-800 rounded-lg">
                        소속 멤버가 없습니다. 아래 폼으로 팀원을 영입해보세요.
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                        {team.members.map((member) => (
                          <div
                            id={`team-member-row-${member.id}`}
                            key={member.id}
                            className="bg-zinc-950/40 border border-zinc-850 p-2 rounded-lg flex items-center justify-between gap-1.5 transition-colors hover:border-zinc-800"
                          >
                            {/* Editable Student Name input */}
                            <input
                              id={`member-rename-input-${member.id}`}
                              type="text"
                              value={member.name}
                              onChange={(e) => onUpdateMemberName(team.id, member.id, e.target.value)}
                              className="bg-transparent text-xs font-bold text-zinc-100 border-b border-transparent focus:border-cyan-500/55 hover:bg-zinc-900/30 px-1 py-0.5 outline-none rounded w-16 text-center"
                              title="클릭하여 이름 편집 가능"
                            />

                            {/* Dropdown Role Picker */}
                            <div className="flex-1 max-w-[130px]">
                              <select
                                id={`member-role-select-${member.id}`}
                                value={member.role}
                                onChange={(e) => onUpdateMemberRole(team.id, member.id, e.target.value)}
                                className="w-full text-[10px] bg-zinc-900 border border-zinc-800 rounded px-1.5 py-0.5 text-zinc-300 outline-none focus:border-indigo-500"
                              >
                                {STANDARDIZED_ROLES.map((role) => (
                                  <option key={role} value={role}>{role}</option>
                                ))}
                                {/* If current role is custom and not in list */}
                                {!STANDARDIZED_ROLES.includes(member.role) && (
                                  <option value={member.role}>{member.role}</option>
                                )}
                                <option value="custom-input">직접 쓰기...</option>
                              </select>
                            </div>

                            {/* Quick deletion from team */}
                            <button
                              id={`kick-member-btn-${member.id}`}
                              onClick={() => {
                                if (confirm(`${member.name} 학생을 이 모둠에서 제외할까요?`)) {
                                  onRemoveMemberFromTeam(team.id, member.id);
                                }
                              }}
                              className="text-zinc-650 hover:text-rose-400 p-1 rounded hover:bg-zinc-900 transition-colors"
                              title="멤버 삭제"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Foot statistics summary & Fast Addition */}
                  <div className="px-4 pb-4 pt-2 border-t border-zinc-850/65 bg-zinc-950/20">
                    {/* Role statistics capsules */}
                    {team.members.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-3">
                        {Object.entries(rolesCount).map(([role, qty]) => (
                          <span
                            key={role}
                            className="text-[8px] bg-zinc-850 text-zinc-400 border border-zinc-800 px-1.5 py-0.5 rounded font-mono"
                          >
                            {role}: {qty}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Quick Add Form inside a card to support expansion */}
                    <div className="flex gap-1.5">
                      <input
                        id={`quick-add-member-name-${team.id}`}
                        type="text"
                        placeholder="영유권 학생 추가"
                        value={newMemberNames[team.id] || ''}
                        onChange={(e) => setNewMemberNames(prev => ({ ...prev, [team.id]: e.target.value }))}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddMemberSubmit(team.id)}
                        className="text-[10px] bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-zinc-300 outline-none focus:border-indigo-500 flex-1"
                      />
                      <select
                        id={`quick-add-member-role-${team.id}`}
                        value={newMemberRoles[team.id] || '개발자'}
                        onChange={(e) => setNewMemberRoles(prev => ({ ...prev, [team.id]: e.target.value }))}
                        className="text-[9px] bg-zinc-900 border border-zinc-800 rounded px-1.5 py-1 text-zinc-300 outline-none"
                      >
                        {STANDARDIZED_ROLES.map(r => (
                          <option key={r} value={r}>{r.split(' ')[0]}</option>
                        ))}
                      </select>
                      <button
                        id={`quick-add-member-submit-${team.id}`}
                        onClick={() => handleAddMemberSubmit(team.id)}
                        className="p-1 bg-zinc-800 hover:bg-zinc-700 hover:text-white rounded text-zinc-400 border border-zinc-800 flex items-center justify-center transition-colors"
                        title="팀원 영입"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
