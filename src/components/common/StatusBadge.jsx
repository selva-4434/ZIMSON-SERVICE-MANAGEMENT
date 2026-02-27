const STATUS_MAP = {
    'New': { cls: 'badge-new', label: 'New' },
    'Pending Approval': { cls: 'badge-pending', label: 'Pending Approval' },
    'Approved': { cls: 'badge-approved', label: 'Approved' },
    'Rejected': { cls: 'badge-rejected', label: 'Rejected' },
    'In Progress': { cls: 'badge-inprogress', label: 'In Progress' },
    'Completed': { cls: 'badge-completed', label: 'Completed' },
    'HO Processing': { cls: 'badge-ho', label: 'HO Processing' },
    'Closed': { cls: 'badge-closed', label: 'Closed' },
    'Paid': { cls: 'badge-paid', label: 'Paid' },
    'Pending': { cls: 'badge-pending', label: 'Pending' },
    'Partial': { cls: 'badge-partial', label: 'Partial' },
    'Under Analysis': { cls: 'badge-ho', label: 'Under Analysis' },
    'Repair in Progress': { cls: 'badge-inprogress', label: 'Repair in Progress' },
    'Received': { cls: 'badge-completed', label: 'Received' },
    'On Hold': { cls: 'badge-pending', label: 'On Hold' },
    'Assigned': { cls: 'badge-ho', label: 'Assigned' },
    'Active': { cls: 'badge-completed', label: 'Active' },
    'Inactive': { cls: 'badge-rejected', label: 'Inactive' },
    'Draft': { cls: 'badge-closed', label: 'Draft' },
    'Submitted': { cls: 'badge-new', label: 'Submitted' },
    'Ordered': { cls: 'badge-completed', label: 'Ordered' },
};

export default function StatusBadge({ status, size = 'md' }) {
    const { cls, label } = STATUS_MAP[status] || { cls: 'badge-closed', label: status };
    return <span className={`badge ${cls} ${size === 'sm' ? 'text-xs' : ''}`}>{label}</span>;
}
