import { useState } from 'react';
import { X } from 'lucide-react';
import { Modal } from '@/components/modals/Modal';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { Project } from '@/types';
import { useManageMember } from '../hooks/useProjects';

export function ProjectMembersModal({
  isOpen,
  onClose,
  project,
}: {
  isOpen: boolean;
  onClose: () => void;
  project: Project;
}) {
  const [userId, setUserId] = useState('');
  const { addMember, removeMember } = useManageMember(project._id);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Manage members"
      description="Only admins can add or remove project members."
    >
      <div className="space-y-4">
        <form
          className="flex items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!userId.trim()) return;
            addMember.mutate(userId.trim(), { onSuccess: () => setUserId('') });
          }}
        >
          <Input
            label="User ID"
            placeholder="Paste a member's user id"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            className="flex-1"
          />
          <Button type="submit" isLoading={addMember.isPending}>
            Add
          </Button>
        </form>

        <div className="max-h-64 space-y-1 overflow-y-auto scrollbar-thin">
          {project.members.map((member) => (
            <div
              key={member.id}
              className="flex items-center justify-between rounded-lg px-2 py-2 hover:bg-canvas dark:hover:bg-white/5"
            >
              <div className="flex items-center gap-2.5">
                <Avatar name={member.name} size="sm" />
                <div>
                  <p className="text-sm font-medium text-ink dark:text-ink-dark">{member.name}</p>
                  <p className="text-xs text-ink-dim dark:text-ink-dim-dark">{member.email}</p>
                </div>
              </div>
              <button
                onClick={() => removeMember.mutate(member.id)}
                aria-label={`Remove ${member.name}`}
                className="rounded-md p-1 text-ink-dim hover:bg-danger-100 hover:text-danger-500"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
}
