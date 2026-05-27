export interface Member {
  id: string;
  name: string;
  role: string; // PM, 디자이너, 개발자, 테스터 등
}

export interface Team {
  id: string;
  name: string;
  members: Member[];
  color: string; // Tailwind hex or class color
}

export type TaskStatus = 'todo' | 'progress' | 'done';

export interface Task {
  id: string;
  title: string;
  description: string;
  teamId: string;
  assigneeId: string | null; // ID of the member
  status: TaskStatus;
}

export interface Feedback {
  id: string;
  giverName: string;
  receiverName: string;
  teamId: string;
  rating: number; // 1 to 5
  comment: string;
  createdAt: string;
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  isCompleted: boolean;
  dueDate: string;
}
