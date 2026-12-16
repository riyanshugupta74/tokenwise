import { Plus } from 'lucide-react';
import { DEFAULT_WORKLOAD_LINE } from '../data/mockModels';
import type { WorkloadLine } from '../types';
import { WorkloadCard } from './WorkloadCard';

interface WorkloadFormProps {
  workloads: WorkloadLine[];
  errors: Record<string, Partial<Record<keyof WorkloadLine, string>>>;
  onChange: (workloads: WorkloadLine[]) => void;
}

export function WorkloadForm({ workloads, errors, onChange }: WorkloadFormProps) {
  const handleUpdate = (index: number, updated: WorkloadLine) => {
    const next = [...workloads];
    next[index] = updated;
    onChange(next);
  };

  const handleRemove = (index: number) => {
    onChange(workloads.filter((_, i) => i !== index));
  };

  const handleAdd = () => {
    const newLine: WorkloadLine = {
      ...DEFAULT_WORKLOAD_LINE,
      id: `wl-${Date.now()}`,
      label: `Workload #${workloads.length + 1}`,
      inferredFields: [],
    };
    onChange([...workloads, newLine]);
  };

  return (
    <div className="space-y-4">
      {workloads.map((wl, idx) => (
        <WorkloadCard
          key={wl.id}
          workload={wl}
          index={idx}
          canRemove={true}
          errors={errors[wl.id]}
          onChange={(updated) => handleUpdate(idx, updated)}
          onRemove={() => handleRemove(idx)}
        />
      ))}

      <button
        type="button"
        onClick={handleAdd}
        className="flex w-full items-center justify-center gap-2 rounded-[12px] border border-dashed border-gray-300 bg-white py-3.5 text-sm font-medium text-gray-700 transition-colors hover:border-gray-400 hover:bg-gray-50 hover:text-[#111827]"
      >
        <Plus className="h-4 w-4" />
        Add Workload
      </button>
    </div>
  );
}
