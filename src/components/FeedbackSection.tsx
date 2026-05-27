import React from 'react';
import { Feedback, Team } from '../types';
import { MessageSquare, Star, Trash2, UserPlus } from 'lucide-react';

interface FeedbackSectionProps {
  feedbacks: Feedback[];
  teams: Team[];
  onAddFeedback: (giverName: string, receiverName: string, teamId: string, rating: number, comment: string) => void;
  onDeleteFeedback: (id: string) => void;
}

export const FeedbackSection: React.FC<FeedbackSectionProps> = ({
  feedbacks,
  teams,
  onAddFeedback,
  onDeleteFeedback,
}) => {
  const [selectedTeamId, setSelectedTeamId] = React.useState(teams[0]?.id || '');
  const [giverName, setGiverName] = React.useState('');
  const [receiverName, setReceiverName] = React.useState('');
  const [rating, setRating] = React.useState(5);
  const [hoveredRating, setHoveredRating] = React.useState<number | null>(null);
  const [comment, setComment] = React.useState('');

  // Update selected team ID if teams list changes
  React.useEffect(() => {
    if (teams.length > 0 && !selectedTeamId) {
      setSelectedTeamId(teams[0].id);
    }
  }, [teams, selectedTeamId]);

  const activeTeam = teams.find(t => t.id === selectedTeamId);
  const teamMembers = activeTeam ? activeTeam.members : [];

  // Automatically select the first team member as receiver if applicable
  React.useEffect(() => {
    if (teamMembers.length > 0) {
      setReceiverName(teamMembers[0].name);
    } else {
      setReceiverName('');
    }
  }, [selectedTeamId, teams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!giverName.trim() || !receiverName.trim() || !comment.trim() || !selectedTeamId) return;
    onAddFeedback(giverName.trim(), receiverName.trim(), selectedTeamId, rating, comment.trim());
    setGiverName('');
    // Clear comment, keep selected team & receiver for convenient successive entries if wanted
    setComment('');
    setRating(5);
  };

  return (
    <div id="feedback-section-card" className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 backdrop-blur-md shadow-xl transition-all hover:border-zinc-700">
      <div>
        <h2 className="text-lg font-bold text-zinc-100 flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-indigo-400" />
          4. 동료 칭찬 상호 피드백 박스
        </h2>
        <p className="text-xs text-zinc-400 mt-0.5 mb-4">학급 친구들의 협업 태도와 기여도에 어울리는 응원과 찬사를 전해보세요.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form Container */}
        <form onSubmit={handleSubmit} className="lg:col-span-5 space-y-4 bg-zinc-950/40 p-4 rounded-xl border border-zinc-800/80">
          <h3 className="text-sm font-bold text-zinc-200 border-b border-zinc-850 pb-2 mb-2 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
            칭찬 소통 남기기
          </h3>

          <div>
            <label className="block text-[11px] font-semibold text-zinc-400 mb-1">모둠 선택</label>
            <select
              id="feedback-team-select"
              value={selectedTeamId}
              onChange={(e) => setSelectedTeamId(e.target.value)}
              className="w-full text-xs bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-zinc-200 focus:outline-none focus:border-indigo-500"
            >
              {teams.length === 0 ? (
                <option value="">(편성 완료된 모둠 없음)</option>
              ) : (
                teams.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))
              )}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-zinc-400 mb-1">칭찬할 동료 (받는 이)</label>
              <select
                id="feedback-receiver-select"
                value={receiverName}
                onChange={(e) => setReceiverName(e.target.value)}
                className="w-full text-xs bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-zinc-200 focus:outline-none focus:border-indigo-500"
                disabled={teamMembers.length === 0}
              >
                {teamMembers.length === 0 ? (
                  <option value="">(모둠 인원 없음)</option>
                ) : (
                  teamMembers.map((m) => (
                    <option key={m.id} value={m.name}>{m.name} ({m.role || '미정'})</option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-zinc-400 mb-1">작성자 명칭 (보내는 이)</label>
              <input
                id="feedback-giver-input"
                type="text"
                placeholder="예: 최수호 또는 익명"
                value={giverName}
                onChange={(e) => setGiverName(e.target.value)}
                className="w-full text-xs bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-zinc-200 focus:outline-none focus:border-indigo-500"
                required
              />
            </div>
          </div>

          {/* Star Interactive Rating Selector */}
          <div>
            <label className="block text-[11px] font-semibold text-zinc-400 mb-1">만족도 별점</label>
            <div className="flex items-center gap-1.5 py-1">
              {[1, 2, 3, 4, 5].map((starValue) => {
                const isSelected = starValue <= (hoveredRating ?? rating);
                return (
                  <button
                    key={starValue}
                    type="button"
                    onClick={() => setRating(starValue)}
                    onMouseEnter={() => setHoveredRating(starValue)}
                    onMouseLeave={() => setHoveredRating(null)}
                    className="p-1 focus:outline-none transition-transform hover:scale-125"
                  >
                    <Star
                      className={`w-5 h-5 transition-colors ${
                        isSelected 
                          ? 'fill-amber-400 text-amber-500 drop-shadow-[0_0_8px_rgba(245,158,11,0.4)]' 
                          : 'text-zinc-650'
                      }`}
                    />
                  </button>
                );
              })}
              <span className="text-xs text-amber-400 font-mono font-semibold ml-2">{(hoveredRating ?? rating)} / 5</span>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-zinc-400 mb-1">남기고 싶은 칭찬 한마디</label>
            <textarea
              id="feedback-comment-textarea"
              placeholder="피그마 작업에 주도적으로 기여해주어서 전체 기획 완성도가 높아졌습니다! 적극성에 감동받았어요."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              className="w-full text-xs bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-zinc-200 focus:outline-none focus:border-indigo-500 resize-none leading-relaxed"
              required
            />
          </div>

          <button
            type="submit"
            id="feedback-submit-btn"
            disabled={teams.length === 0 || teamMembers.length === 0}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800/50 disabled:text-zinc-500 disabled:border-zinc-800 text-white hover:text-white font-semibold rounded-xl text-xs transition-colors shadow-md flex items-center justify-center gap-1.5"
          >
            <UserPlus className="w-4 h-4" />
            칭찬 피드백 등록하기
          </button>
        </form>

        {/* Feedback Display Board Container */}
        <div className="lg:col-span-7 flex flex-col h-[350px] lg:h-auto">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-2 mb-3">
            <h4 className="text-xs font-bold font-mono text-zinc-300">누적 상호 칭찬 보드 ({feedbacks.length}건)</h4>
            <div className="text-[10px] text-zinc-400">학급을 긍정 에너지로 가득 채우는 소통 공간</div>
          </div>

          {feedbacks.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center bg-zinc-950/20 rounded-xl border border-dashed border-zinc-800 p-8 text-center">
              <MessageSquare className="w-8 h-8 text-zinc-700 mb-2" />
              <p className="text-xs text-zinc-400">등록된 칭찬 소통글이 없습니다.</p>
              <p className="text-[10px] text-zinc-500 mt-1">상단의 폼을 활용하여 동료들에 대한 격려를 남겨보세요!</p>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto space-y-3 pr-1 max-h-[350px]">
              {feedbacks.map((fb) => {
                const targetTeam = teams.find(t => t.id === fb.teamId);
                const tagColor = targetTeam?.color?.includes('cyan') 
                  ? 'border-cyan-800 bg-cyan-950/30 text-cyan-400' 
                  : targetTeam?.color?.includes('emerald')
                  ? 'border-emerald-800 bg-emerald-950/30 text-emerald-400 animate-pulse'
                  : targetTeam?.color?.includes('purple')
                  ? 'border-purple-800 bg-purple-950/30 text-purple-400'
                  : 'border-indigo-800 bg-indigo-950/30 text-indigo-400';

                return (
                  <div
                    id={`feedback-card-${fb.id}`}
                    key={fb.id}
                    className="relative bg-zinc-900/40 border border-zinc-850 rounded-xl p-4 transition-all hover:bg-zinc-800/30 group"
                  >
                    <button
                      id={`delete-feedback-btn-${fb.id}`}
                      onClick={() => onDeleteFeedback(fb.id)}
                      className="absolute top-3 right-3 text-zinc-650 hover:text-rose-400 p-1 rounded hover:bg-zinc-800 transition-colors opacity-0 group-hover:opacity-100"
                      title="피드백 삭제"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-zinc-200">
                          {fb.giverName} <span className="text-[10px] font-normal text-zinc-500">님 ➔</span> {fb.receiverName}
                        </span>
                        {targetTeam && (
                          <span className={`text-[9px] font-mono border px-1.5 py-0.5 rounded ${tagColor}`}>
                            {targetTeam.name}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-0.5 mr-6">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3 h-3 ${
                              i < fb.rating ? 'fill-amber-400 text-amber-500' : 'text-zinc-800'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <p className="text-xs text-zinc-300 leading-relaxed whitespace-pre-wrap bg-zinc-950/35 p-2.5 rounded-lg border border-zinc-900">
                      {fb.comment}
                    </p>

                    <div className="flex justify-end mt-1.5">
                      <span className="text-[9px] font-mono text-zinc-500">
                        {new Date(fb.createdAt).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
