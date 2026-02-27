import { RiFileList3Line, RiSettings4Line, RiSearchLine } from 'react-icons/ri';

const ICONS = { list: RiFileList3Line, wrench: RiSettings4Line, search: RiSearchLine };

export default function EmptyState({ icon = 'list', title = 'No records found', desc = '', action }) {
    const Icon = ICONS[icon] || RiFileList3Line;
    return (
        <div className="empty-state">
            <div className="empty-icon"><Icon /></div>
            <div className="empty-title">{title}</div>
            {desc && <p className="empty-desc">{desc}</p>}
            {action && <div style={{ marginTop: 20 }}>{action}</div>}
        </div>
    );
}
