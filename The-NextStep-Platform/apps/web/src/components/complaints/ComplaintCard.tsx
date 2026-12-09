'use client';

import { Complaint } from '@/services/complaints.service';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { format } from 'date-fns';
import Link from 'next/link';
import { AlertCircle, Clock, CheckCircle, XCircle } from 'lucide-react';

interface ComplaintCardProps {
  complaint: Complaint;
  onClick?: () => void;
}

const statusConfig: Record<string, { color: string; label: string; icon: React.ReactNode }> = {
  open: {
    color: 'bg-blue-100 text-blue-800',
    label: 'Open',
    icon: <AlertCircle className="w-4 h-4" />,
  },
  assigned: {
    color: 'bg-yellow-100 text-yellow-800',
    label: 'Assigned',
    icon: <Clock className="w-4 h-4" />,
  },
  in_progress: {
    color: 'bg-purple-100 text-purple-800',
    label: 'In Progress',
    icon: <Clock className="w-4 h-4" />,
  },
  resolved: {
    color: 'bg-green-100 text-green-800',
    label: 'Resolved',
    icon: <CheckCircle className="w-4 h-4" />,
  },
  closed: {
    color: 'bg-gray-100 text-gray-800',
    label: 'Closed',
    icon: <XCircle className="w-4 h-4" />,
  },
};

const priorityConfig: Record<string, string> = {
  low: 'bg-blue-50 text-blue-700 border border-blue-200',
  medium: 'bg-yellow-50 text-yellow-700 border border-yellow-200',
  high: 'bg-orange-50 text-orange-700 border border-orange-200',
  critical: 'bg-red-50 text-red-700 border border-red-200',
};

export const ComplaintCard = ({ complaint, onClick }: ComplaintCardProps) => {
  const status = statusConfig[complaint.status] || statusConfig.open;
  const priorityStyle = priorityConfig[complaint.priority] || priorityConfig.medium;

  return (
    <Link href={`/complaints/${complaint.tracking_id}`} onClick={onClick}>
      <Card className="p-4 hover:shadow-lg transition-shadow cursor-pointer">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h3 className="font-semibold text-lg text-gray-900 dark:text-white">
              {complaint.subject}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">{complaint.tracking_id}</p>
          </div>
        </div>

        {/* Badges */}
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <Badge className={status.color} variant="gray">
            <span className="inline-flex items-center gap-1">
              {status.icon}
              {status.label}
            </span>
          </Badge>
          <Badge className={priorityStyle}>
            {complaint.priority.charAt(0).toUpperCase() + complaint.priority.slice(1)} Priority
          </Badge>
          <Badge variant="gray">{complaint.category}</Badge>
        </div>

        {/* Description */}
        <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2 mb-3">
          {complaint.description}
        </p>

        {/* Footer */}
        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <span>{format(new Date(complaint.created_at), 'MMM dd, yyyy')}</span>
          {complaint.resolved_at && (
            <span>Resolved: {format(new Date(complaint.resolved_at), 'MMM dd, yyyy')}</span>
          )}
        </div>
      </Card>
    </Link>
  );
};
