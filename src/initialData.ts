import { Team, Task, Feedback, Milestone } from './types';

export const INITIAL_STUDENTS = [
  '공지민', '김태환', '박서연', '이승우', '최민서', 
  '정우진', '강다은', '신재현', '조예린', '윤동현', 
  '한지우', '안준서', '송하은', '오민재', '배이지',
  '황건우'
].join(', ');

export const TEAM_COLORS = [
  'from-cyan-500 to-blue-600',
  'from-emerald-500 to-teal-600',
  'from-purple-500 to-pink-600',
  'from-amber-500 to-orange-600',
  'from-rose-500 to-red-600',
  'from-indigo-500 to-violet-600'
];

export const INITIAL_TEAMS: Team[] = [
  {
    id: 'team-1',
    name: '아폴로 1조',
    color: 'from-cyan-500 to-blue-600',
    members: [
      { id: 'mem-1', name: '공지민', role: 'PM (총괄)' },
      { id: 'mem-2', name: '김태환', role: '개발자' },
      { id: 'mem-3', name: '박서연', role: '디자이너' },
      { id: 'mem-4', name: '이승우', role: '테스터' }
    ]
  },
  {
    id: 'team-2',
    name: '제네시스 2조',
    color: 'from-emerald-500 to-teal-600',
    members: [
      { id: 'mem-5', name: '최민서', role: 'PM (총괄)' },
      { id: 'mem-6', name: '정우진', role: '디자이너' },
      { id: 'mem-7', name: '강다은', role: '개발자' },
      { id: 'mem-8', name: '신재현', role: '발표자' }
    ]
  }
];

export const INITIAL_TASKS: Task[] = [
  {
    id: 'task-1',
    title: '기획안 초안 작성',
    description: '모둠 프로젝트의 목적과 일정을 담은 워크시트 작성',
    teamId: 'team-1',
    assigneeId: 'mem-1',
    status: 'done'
  },
  {
    id: 'task-2',
    title: '와이어프레임 설계',
    description: '메인 화면 UI 스케치 및 컴포넌트 구조도 그리기',
    teamId: 'team-1',
    assigneeId: 'mem-3',
    status: 'progress'
  },
  {
    id: 'task-3',
    title: '기술 스택 선정 및 검토',
    description: '프로젝트에 사용할 라이브러리 목록 정리',
    teamId: 'team-1',
    assigneeId: 'mem-2',
    status: 'todo'
  },
  {
    id: 'task-4',
    title: '아이디어 브레인스토밍',
    description: '주제 선정 및 포스트잇 마인드맵 회의',
    teamId: 'team-2',
    assigneeId: 'mem-5',
    status: 'done'
  },
  {
    id: 'task-5',
    title: 'UI 프로토타입 제작',
    description: '피그마를 결합하여 핵심 흐름 시각화',
    teamId: 'team-2',
    assigneeId: 'mem-6',
    status: 'progress'
  }
];

export const INITIAL_FEEDBACKS: Feedback[] = [
  {
    id: 'fb-1',
    giverName: '김태환',
    receiverName: '공지민',
    teamId: 'team-1',
    rating: 5,
    comment: '팀장으로서 일정을 체계적으로 리드해 주고 의견 조율을 잘 해주셨습니다! 덕분에 수월하게 시작했어요.',
    createdAt: '2026-05-27T01:30:00Z'
  },
  {
    id: 'fb-2',
    giverName: '강다은',
    receiverName: '정우진',
    teamId: 'team-2',
    rating: 4,
    comment: '디자인 와이어프레임 퀄리티가 너무 훌륭합니다. 개발 구현할 때 아주 큰 도움이 되겠어요!!',
    createdAt: '2026-05-27T01:35:00Z'
  }
];

export const INITIAL_MILESTONES: Milestone[] = [
  {
    id: 'ms-1',
    title: '1단계: 모둠 조직 & R&R 역할 배분',
    description: '팀 빌딩을 완료하고 멤버별 명확한 역할을 매핑합니다.',
    isCompleted: true,
    dueDate: '2026-05-28'
  },
  {
    id: 'ms-2',
    title: '2단계: 문제 정의 및 기획 설정',
    description: '프로젝트 목표와 아이디어 도출 및 승인을 획득합니다.',
    isCompleted: true,
    dueDate: '2026-06-02'
  },
  {
    id: 'ms-3',
    title: '3단계: 협업 및 태스크 수행 (칸반 운영)',
    description: '칸반 보드에 등록된 태스크들을 50% 이상 완료 처리합니다.',
    isCompleted: false,
    dueDate: '2026-06-10'
  },
  {
    id: 'ms-4',
    title: '4단계: 동료 보드 피드백 수렴',
    description: '상호 피드백을 작성하여 피드백 카드를 2회 이상 등록합니다.',
    isCompleted: false,
    dueDate: '2026-06-15'
  },
  {
    id: 'ms-5',
    title: '5단계: 최종 산출물 및 발표자료 제출',
    description: '리포트와 결과물을 병합하여 학급 전체에 최종 발표를 성료합니다.',
    isCompleted: false,
    dueDate: '2026-06-20'
  }
];
