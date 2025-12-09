import React from 'react';
import { AgentId } from '../types';
import { AGENTS } from '../constants';
import { Icon } from './Icon';

interface AgentBadgeProps {
  agentId: string; // string to handle dynamic parsing
  size?: 'sm' | 'md' | 'lg';
}

export const AgentBadge: React.FC<AgentBadgeProps> = ({ agentId, size = 'md' }) => {
  const agent = AGENTS[agentId as AgentId] || AGENTS[AgentId.GEMINI_CORE];

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 space-x-1',
    md: 'text-sm px-3 py-1 space-x-2',
    lg: 'text-base px-4 py-2 space-x-2',
  };

  const iconSize = {
    sm: 12,
    md: 16,
    lg: 20
  };

  return (
    <div className={`inline-flex items-center rounded-full border border-slate-700 bg-slate-800/50 ${agent.color} ${sizeClasses[size]}`}>
      <Icon name={agent.iconName} size={iconSize[size]} />
      <span className="font-medium">{agent.name}</span>
    </div>
  );
};
