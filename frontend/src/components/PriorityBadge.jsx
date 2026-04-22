import React from 'react';
import { Zap, Target, Rocket } from 'lucide-react';

export default function PriorityBadge({ priority }) {
  const config = {
    'Quick Win': { cls: 'badge-quick-win', icon: <Zap size={10} strokeWidth={2.5} /> },
    'Strategic': { cls: 'badge-strategic', icon: <Target size={10} strokeWidth={2.5} /> },
    'Transformational': { cls: 'badge-transformational', icon: <Rocket size={10} strokeWidth={2.5} /> },
  };
  const { cls, icon } = config[priority] || config['Strategic'];
  return (
    <span className={cls}>
      {icon}
      {priority}
    </span>
  );
}
