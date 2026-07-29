import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { TaskPriority, TaskStatus, User } from '@/types';

export function TaskFilterBar({
  status,
  priority,
  assignee,
  overdueOnly,
  assigneeOptions,
  onStatusChange,
  onPriorityChange,
  onAssigneeChange,
  onOverdueToggle,
}: {
  status: TaskStatus | '';
  priority: TaskPriority | '';
  assignee: string;
  overdueOnly: boolean;
  assigneeOptions: User[];
  onStatusChange: (value: TaskStatus | '') => void;
  onPriorityChange: (value: TaskPriority | '') => void;
  onAssigneeChange: (value: string) => void;
  onOverdueToggle: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select
        value={status}
        onChange={(e) => onStatusChange(e.target.value as TaskStatus | '')}
        className="w-40"
      >
        <option value="">All statuses</option>
        <option value="todo">To Do</option>
        <option value="in_progress">In Progress</option>
        <option value="done">Done</option>
      </Select>
      <Select
        value={priority}
        onChange={(e) => onPriorityChange(e.target.value as TaskPriority | '')}
        className="w-40"
      >
        <option value="">All priorities</option>
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
      </Select>
      <Select
        value={assignee}
        onChange={(e) => onAssigneeChange(e.target.value)}
        className="w-44"
      >
        <option value="">All assignees</option>
        {assigneeOptions.map((u) => (
          <option key={u.id} value={u.id}>
            {u.name}
          </option>
        ))}
      </Select>
      <Button
        variant={overdueOnly ? 'primary' : 'secondary'}
        size="sm"
        onClick={onOverdueToggle}
      >
        Overdue only
      </Button>
    </div>
  );
}
