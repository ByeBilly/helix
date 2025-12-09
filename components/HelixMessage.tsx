
import React from 'react';
import ReactMarkdown from 'react-markdown';
import { HelixResponseStructure } from '../types';
import { AgentBadge } from './AgentBadge';
import { Icon } from './Icon';

interface HelixMessageProps {
  content: HelixResponseStructure;
}

export const HelixMessage: React.FC<HelixMessageProps> = ({ content }) => {
  return (
    <div className="flex flex-col space-y-6 w-full max-w-4xl animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* 1. Interpretation */}
      <div className="bg-slate-900/50 border-l-4 border-helix-500 p-4 rounded-r-lg">
        <h3 className="text-helix-400 text-xs uppercase tracking-widest font-bold mb-1 flex items-center gap-2">
          <Icon name="BrainCircuit" size={14} />
          Interpretation
        </h3>
        <p className="text-slate-300 italic">{content.interpretation}</p>
      </div>

      {/* 2. Plan (Only show if steps exist and are not empty) */}
      {content.plan && content.plan.steps && content.plan.steps.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-5">
          <h3 className="text-slate-400 text-xs uppercase tracking-widest font-bold mb-3 flex items-center gap-2">
            <Icon name="GitMerge" size={14} />
            Orchestration Plan
          </h3>
          <div className="flex flex-wrap gap-2 mb-4">
            {content.plan.selectedAgents.map((agentId) => (
              <AgentBadge key={agentId} agentId={agentId} size="sm" />
            ))}
          </div>
          <ul className="space-y-2">
            {content.plan.steps.map((step, idx) => (
              <li key={idx} className="flex items-start gap-3 text-sm text-slate-300">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-slate-800 border border-slate-700 text-slate-500 flex items-center justify-center text-xs mt-0.5">
                  {idx + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 3. Final Output */}
      <div className="prose prose-invert prose-slate max-w-none bg-slate-950/30 p-2 rounded">
        <ReactMarkdown
           components={{
            code({node, inline, className, children, ...props}: any) {
              const match = /language-(\w+)/.exec(className || '')
              return !inline && match ? (
                <div className="bg-slate-900 rounded-md border border-slate-800 my-4 overflow-hidden">
                    <div className="bg-slate-800/50 px-3 py-1 text-xs text-slate-400 border-b border-slate-800 font-mono">
                        {match[1]}
                    </div>
                    <code className={`${className} block p-4 overflow-x-auto`} {...props}>
                        {children}
                    </code>
                </div>
              ) : (
                <code className="bg-slate-800 px-1.5 py-0.5 rounded text-sm text-helix-200" {...props}>
                  {children}
                </code>
              )
            }
          }}
        >
            {content.finalOutput}
        </ReactMarkdown>
      </div>

      {/* 4. Developer Notes */}
      <div className="border-t border-slate-800 pt-6 mt-2">
        <h4 className="text-slate-500 text-xs font-mono uppercase tracking-wider mb-3 flex items-center gap-2">
          <Icon name="Terminal" size={12} />
          Developer Notes (for builders, not the end user)
        </h4>
        <div className="font-mono text-xs text-slate-400 bg-slate-950 p-5 rounded border border-slate-900 overflow-x-auto shadow-inner">
             <ReactMarkdown 
                components={{
                    strong: ({node, ...props}) => <span className="text-helix-400 font-bold block mt-4 first:mt-0 mb-1 border-b border-slate-800/50 pb-1 w-full" {...props} />,
                    p: ({node, ...props}) => <p className="mb-2 leading-relaxed" {...props} />,
                    ul: ({node, ...props}) => <ul className="list-disc pl-4 space-y-1 mb-2" {...props} />,
                    li: ({node, ...props}) => <li className="pl-1" {...props} />
                }}
             >
                {content.developerNotes}
             </ReactMarkdown>
        </div>
      </div>
    </div>
  );
};
