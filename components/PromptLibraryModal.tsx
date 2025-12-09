
import React, { useState, useEffect } from 'react';
import { PromptItem } from '../types';
import { Icon } from './Icon';

interface PromptLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  library: PromptItem[];
  onSelect: (prompt: PromptItem) => void;
  onDelete: (id: string) => void;
  onUpdate: (prompt: PromptItem) => void;
}

export const PromptLibraryModal: React.FC<PromptLibraryModalProps> = ({ 
  isOpen, onClose, library, onSelect, onDelete, onUpdate
}) => {
  const [filter, setFilter] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Editor State
  const [editForm, setEditForm] = useState<Partial<PromptItem>>({});

  useEffect(() => {
    if (!isOpen) {
        setEditingId(null);
        setEditForm({});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const filteredLibrary = library.filter(p => 
    p.name.toLowerCase().includes(filter.toLowerCase()) || 
    p.category.toLowerCase().includes(filter.toLowerCase()) ||
    p.tags.some(t => t.toLowerCase().includes(filter.toLowerCase()))
  );

  const startEditing = (prompt: PromptItem) => {
      setEditingId(prompt.id);
      setEditForm({...prompt});
  };

  const handleSave = () => {
      if (editForm.id && editForm.name && editForm.content) {
          onUpdate(editForm as PromptItem);
          setEditingId(null);
      }
  };

  const toggleLock = (prompt: PromptItem, e: React.MouseEvent) => {
      e.stopPropagation();
      onUpdate({ ...prompt, isLocked: !prompt.isLocked });
  };

  // CATEGORIES for grouping
  const categories = Array.from(new Set(filteredLibrary.map(p => p.category || 'Uncategorized')));

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl h-[85vh] flex flex-col shadow-2xl animate-in zoom-in-95 duration-200 overflow-hidden">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900 z-10">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-lg bg-helix-900/50 flex items-center justify-center border border-helix-500/30 text-helix-400">
               <Icon name="Library" size={20} />
             </div>
             <div>
                <h2 className="text-xl font-bold text-slate-100">Prompt Library</h2>
                <p className="text-sm text-slate-500">
                    {editingId ? 'Editing Prompt' : 'Browse, Manage, and Tweak'}
                </p>
             </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors">
            <Icon name="X" size={20} />
          </button>
        </div>

        {/* EDITOR VIEW */}
        {editingId ? (
            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-950/50">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase">Prompt Name</label>
                        <input 
                            type="text" 
                            value={editForm.name || ''} 
                            onChange={e => setEditForm({...editForm, name: e.target.value})}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-3 text-slate-100 focus:ring-2 focus:ring-helix-500/50 outline-none"
                            placeholder="e.g. Code Refactor Master"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase">Category</label>
                        <input 
                            type="text" 
                            value={editForm.category || ''} 
                            onChange={e => setEditForm({...editForm, category: e.target.value})}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-3 text-slate-100 focus:ring-2 focus:ring-helix-500/50 outline-none"
                            placeholder="e.g. Coding"
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Prompt Content</label>
                    <textarea 
                        value={editForm.content || ''}
                        onChange={e => setEditForm({...editForm, content: e.target.value})}
                        className="w-full h-64 bg-slate-900 border border-slate-800 rounded-lg px-4 py-3 text-slate-200 font-mono text-sm focus:ring-2 focus:ring-helix-500/50 outline-none resize-none leading-relaxed"
                        placeholder="Enter the system instruction or prompt text..."
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Tags (comma separated)</label>
                    <input 
                        type="text" 
                        value={editForm.tags?.join(', ') || ''} 
                        onChange={e => setEditForm({...editForm, tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean)})}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-3 text-slate-100 focus:ring-2 focus:ring-helix-500/50 outline-none"
                        placeholder="e.g. typescript, react, expert"
                    />
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-800">
                    <button 
                        onClick={() => setEditingId(null)}
                        className="px-6 py-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleSave}
                        className="px-6 py-2 rounded-lg bg-helix-600 hover:bg-helix-500 text-white font-medium shadow-lg shadow-helix-500/20 transition-all"
                    >
                        Save Changes
                    </button>
                </div>
            </div>
        ) : (
            /* LIST VIEW */
            <>
                <div className="p-4 border-b border-slate-800 bg-slate-900/50">
                    <div className="relative">
                        <Icon name="Search" size={16} className="absolute left-3 top-3 text-slate-500" />
                        <input 
                        type="text" 
                        placeholder="Search prompts..." 
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-slate-200 focus:ring-2 focus:ring-helix-500/50 outline-none"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-6">
                {filteredLibrary.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-slate-500 space-y-4 opacity-60">
                        <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center">
                            <Icon name="Box" size={32} />
                        </div>
                        <p>No prompts found matching your search.</p>
                    </div>
                ) : (
                    categories.map(category => (
                        <div key={category} className="space-y-3">
                            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider px-2">{category}</h3>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                {filteredLibrary.filter(p => (p.category || 'Uncategorized') === category).map(prompt => (
                                    <div key={prompt.id} className={`group relative flex flex-col bg-slate-950 border rounded-xl p-5 transition-all hover:shadow-lg ${prompt.isLocked ? 'border-slate-800/50 bg-slate-950/30' : 'border-slate-800 hover:border-helix-500/30'}`}>
                                        
                                        {/* Lock Toggle */}
                                        <button 
                                            onClick={(e) => toggleLock(prompt, e)}
                                            className={`absolute top-3 right-3 p-1.5 rounded-md transition-all z-10 ${prompt.isLocked ? 'text-emerald-500 bg-emerald-500/10' : 'text-slate-600 hover:bg-slate-800 hover:text-slate-400'}`}
                                            title={prompt.isLocked ? "Locked (Read-only)" : "Unlock to edit"}
                                        >
                                            <Icon name={prompt.isLocked ? "Lock" : "Unlock"} size={14} />
                                        </button>

                                        <div className="flex-1 mb-4 pr-8">
                                            <div className="flex items-center gap-2 mb-1">
                                                <h4 className={`font-semibold text-lg ${prompt.isLocked ? 'text-slate-400' : 'text-slate-200'}`}>
                                                    {prompt.name}
                                                </h4>
                                            </div>
                                            <p className="text-sm text-slate-500 line-clamp-3 font-mono leading-relaxed">
                                                {prompt.content}
                                            </p>
                                        </div>

                                        <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-800/50">
                                            <div className="flex gap-2">
                                                {prompt.tags.slice(0, 3).map(tag => (
                                                    <span key={tag} className="text-[10px] px-2 py-0.5 bg-slate-900 border border-slate-800 rounded text-slate-400">
                                                        #{tag}
                                                    </span>
                                                ))}
                                            </div>
                                            
                                            <div className="flex items-center gap-1">
                                                {/* Edit Button */}
                                                {!prompt.isLocked && (
                                                    <button 
                                                        onClick={() => startEditing(prompt)}
                                                        className="p-2 text-slate-400 hover:text-helix-400 hover:bg-slate-900 rounded-lg transition-colors"
                                                        title="Edit"
                                                    >
                                                        <Icon name="Edit3" size={16} />
                                                    </button>
                                                )}
                                                
                                                {/* Delete Button */}
                                                {!prompt.isLocked && (
                                                    <button 
                                                        onClick={() => onDelete(prompt.id)}
                                                        className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-900/10 rounded-lg transition-colors"
                                                        title="Delete"
                                                    >
                                                        <Icon name="Trash2" size={16} />
                                                    </button>
                                                )}

                                                {/* Use Button */}
                                                <button 
                                                    onClick={() => onSelect(prompt)}
                                                    className="ml-2 px-3 py-1.5 bg-helix-600 hover:bg-helix-500 text-white text-xs font-bold uppercase tracking-wide rounded-lg shadow transition-colors flex items-center gap-2"
                                                >
                                                    Use <Icon name="ArrowUpRight" size={12} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))
                )}
                </div>
            </>
        )}
      </div>
    </div>
  );
};
