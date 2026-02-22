import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';

interface SortableHeaderProps<T> {
  label: string;
  sortKey: keyof T;
  currentSortKey: keyof T | null;
  sortDirection: 'asc' | 'desc' | null;
  onSort: (key: keyof T) => void;
  className?: string;
}

export function SortableHeader<T>({
  label,
  sortKey,
  currentSortKey,
  sortDirection,
  onSort,
  className = ''
}: SortableHeaderProps<T>) {
  const isActive = currentSortKey === sortKey;

  return (
    <th
      className={`px-6 py-3 text-xs font-medium text-gray-500 uppercase cursor-pointer hover:bg-gray-100 select-none ${className}`}
      onClick={() => onSort(sortKey)}
    >
      <div className="flex items-center gap-2">
        <span>{label}</span>
        {isActive ? (
          sortDirection === 'asc' ? (
            <ArrowUp size={14} className="text-blue-600" />
          ) : (
            <ArrowDown size={14} className="text-blue-600" />
          )
        ) : (
          <ArrowUpDown size={14} className="text-gray-400" />
        )}
      </div>
    </th>
  );
}
