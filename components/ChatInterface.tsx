
import React, { useState, useRef, useEffect } from 'react';
import { Message, HelixResponseStructure, FileAttachment, AgentId, PromptItem } from '../types';
import { HelixMessage } from './HelixMessage';
import { Icon } from './Icon';
import { AGENTS } from '../constants';
import { sendMessageToHelix } from '../services/geminiService';
import { PromptLibraryModal } from './PromptLibraryModal';

interface ChatInterfaceProps {
  apiKey: string;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ apiKey }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [attachments, setAttachments] = useState<FileAttachment[]>([]);
  
  // Phase 9A/B: Library State
  const [promptLibrary, setPromptLibrary] = useState<PromptItem[]>([]);
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Handle Helix Response Actions (Save/Update/Delete)
  const handleHelixAction = (response: HelixResponseStructure) => {
     if (!response.libraryAction) return;
     
     const { type, prompt } = response.libraryAction;
     
     if (type === 'SAVE' || type === 'UPDATE') {
        if (prompt && prompt.name && prompt.content) {
            const newItem: PromptItem = {
                id: prompt.id || Date.now().toString(),
                name: prompt.name,
                content: prompt.content,
                category: prompt.category || 'General',
                tags: prompt.tags || [],
                isLocked: false
            };
            setPromptLibrary(prev => {
                const existing = prev.findIndex(p => p.name === newItem.name);
                if (existing >= 0) {
                    const updated = [...prev];
                    // Preserve lock state if updating from AI unless explicitly handled, 
                    // but usually AI updates override content. 
                    // If locked, we probably shouldn't let AI update it without permission, 
                    // but for now let's assume manual overrides exist.
                    updated[existing] = { ...updated[existing], ...newItem, id: updated[existing].id };
                    return updated;
                }
                return [...prev, newItem];
            });
        }
     } else if (type === 'DELETE') {
         if (prompt.name) {
             setPromptLibrary(prev => prev.filter(p => p.name !== prompt.name));
         }
     }
  };

  const handleUpdatePrompt = (updatedPrompt: PromptItem) => {
      setPromptLibrary(prev => prev.map(p => p.id === updatedPrompt.id ? updatedPrompt : p));
  };

  const handleSendMessage = async () => {
    if ((!input.trim() && attachments.length === 0) || !apiKey) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now(),
      attachments: attachments
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    const currentAttachments = [...attachments];
    setAttachments([]); // Clear attachments immediately after sending
    setIsThinking(true);

    try {
      const response = await sendMessageToHelix(
          userMsg.content as string, 
          currentAttachments, 
          apiKey,
          promptLibrary // Phase 9A: Inject library context
      );
      
      // Phase 9B: Process any library actions requested by Helix
      handleHelixAction(response);

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: response,
        timestamp: Date.now()
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error(error);
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: {
          interpretation: "System Error",
          plan: { steps: ["Error Recovery"], selectedAgents: [AgentId.HELIX] },
          finalOutput: "I encountered an error connecting to the Helix core. Please check your API key and network connection.",
          developerNotes: String(error)
        },
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsThinking(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      
      reader.onload = (event) => {
        if (event.target?.result) {
          setAttachments(prev => [...prev, {
            name: file.name,
            mimeType: file.type,
            data: event.target!.result as string
          }]);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 text-slate-200">
      <PromptLibraryModal 
        isOpen={isLibraryOpen}
        onClose={() => setIsLibraryOpen(false)}
        library={promptLibrary}
        onDelete={(id) => setPromptLibrary(prev => prev.filter(p => p.id !== id))}
        onUpdate={handleUpdatePrompt}
        onSelect={(prompt) => {
            setInput(prev => prev + (prev ? '\n\n' : '') + `[Using Saved Prompt: ${prompt.name}]\n${prompt.content}`);
            setIsLibraryOpen(false);
        }}
      />

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 scroll-smooth">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-6 opacity-80 mt-[-50px]">
             <div className="w-32 h-32 rounded-3xl bg-white overflow-hidden shadow-[0_0_50px_rgba(14,165,233,0.3)] relative">
                <video 
                   src="/helix_logo.mp4" 
                   autoPlay 
                   loop 
                   muted 
                   playsInline 
                   className="w-full h-full object-cover"
                />
             </div>
             <div className="max-w-md space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-mono mb-2">
                   <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                   FULLY OPERATIONAL (PHASE 10)
                </div>
                <h1 className="text-3xl font-bold text-white tracking-tight">Helix Orchestrator</h1>
                <p className="text-slate-400 leading-relaxed">
                  Strategic Coordinator ready. <br/>
                  <span className="text-xs text-slate-500">Loaded: Notebook LLM • ChatGPT • Claude • Code Agent • Prompt Library</span>
                </p>
                
                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-800 text-sm text-left">
                  <h3 className="text-helix-400 font-semibold mb-2 flex items-center gap-2">
                    <Icon name="Zap" size={14} />
                    Try these inputs:
                  </h3>
                  <ul className="space-y-2 text-slate-400">
                    <li className="flex items-start gap-2">
                      <Icon name="FileText" size={14} className="mt-0.5 text-slate-500" />
                      <span>Upload a PDF for <strong className="text-slate-300">Notebook LLM</strong> deep analysis.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Icon name="Map" size={14} className="mt-0.5 text-slate-500" />
                      <span>"Design a <strong className="text-slate-300">multi-agent workflow</strong> for a news app."</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Icon name="Music" size={14} className="mt-0.5 text-slate-500" />
                      <span>"Write a <strong className="text-slate-300">Suno song prompt</strong> about AI coding."</span>
                    </li>
                     <li className="flex items-start gap-2">
                      <Icon name="Library" size={14} className="mt-0.5 text-slate-500" />
                      <span>"Save this prompt as 'Song Writer' in my <strong className="text-slate-300">Library</strong>."</span>
                    </li>
                  </ul>
                </div>
             </div>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'user' ? (
              <div className="max-w-[80%] space-y-2">
                {msg.attachments && msg.attachments.length > 0 && (
                  <div className="flex gap-2 flex-wrap justify-end">
                    {msg.attachments.map((att, i) => (
                      <div key={i} className="flex items-center gap-2 bg-slate-800 text-xs px-2 py-1 rounded border border-slate-700 text-slate-300">
                        <Icon name="File" size={12} />
                        {att.name}
                      </div>
                    ))}
                  </div>
                )}
                <div className="bg-slate-800 text-slate-100 px-4 py-3 rounded-2xl rounded-tr-sm">
                  <p className="whitespace-pre-wrap">{msg.content as string}</p>
                </div>
              </div>
            ) : (
              <div className="flex gap-4 max-w-full md:max-w-4xl w-full">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-helix-900 flex items-center justify-center border border-helix-700 mt-1">
                  <Icon name="BrainCircuit" size={16} className="text-helix-300" />
                </div>
                <HelixMessage content={msg.content as HelixResponseStructure} />
              </div>
            )}
          </div>
        ))}
        
        {isThinking && (
          <div className="flex gap-4">
             <div className="flex-shrink-0 w-8 h-8 rounded-full bg-helix-900 flex items-center justify-center border border-helix-700 mt-1">
                  <Icon name="BrainCircuit" size={16} className="text-helix-300 animate-pulse" />
             </div>
             <div className="flex items-center gap-2 text-slate-500 text-sm h-10">
                <span className="w-2 h-2 bg-helix-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-2 h-2 bg-helix-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-2 h-2 bg-helix-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                <span className="ml-2 font-mono text-xs">Helix is orchestrating agents...</span>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-slate-950 border-t border-slate-900">
        <div className="max-w-4xl mx-auto relative">
          {attachments.length > 0 && (
             <div className="flex gap-2 mb-2 overflow-x-auto pb-2">
                {attachments.map((att, i) => (
                    <div key={i} className="flex items-center gap-2 bg-slate-900 text-xs px-3 py-1.5 rounded-full border border-slate-800 text-slate-300 group">
                      <Icon name="File" size={12} className="text-helix-400" />
                      <span className="max-w-[150px] truncate">{att.name}</span>
                      <button 
                        onClick={() => setAttachments(prev => prev.filter((_, idx) => idx !== i))}
                        className="hover:text-red-400 ml-1"
                      >
                        <Icon name="X" size={12} />
                      </button>
                    </div>
                ))}
             </div>
          )}
          
          <div className="flex items-end gap-2 bg-slate-900/50 border border-slate-800 rounded-xl p-2 focus-within:ring-2 focus-within:ring-helix-500/20 focus-within:border-helix-500/50 transition-all">
             <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                onChange={handleFileSelect} 
              />
             <button 
                onClick={() => fileInputRef.current?.click()}
                className="p-2 text-slate-400 hover:text-helix-400 hover:bg-slate-800 rounded-lg transition-colors"
                title="Upload file for Notebook LLM"
              >
                <Icon name="Paperclip" size={20} />
             </button>
             
             {/* Library Button */}
             <button 
                onClick={() => setIsLibraryOpen(true)}
                className="p-2 text-slate-400 hover:text-helix-400 hover:bg-slate-800 rounded-lg transition-colors relative"
                title="Open Prompt Library"
              >
                <Icon name="Library" size={20} />
                {promptLibrary.length > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-helix-500 rounded-full"></span>
                )}
             </button>
             
             <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask Helix to coordinate a task..."
                className="flex-1 bg-transparent border-none focus:ring-0 text-slate-200 placeholder-slate-500 resize-none max-h-32 min-h-[44px] py-2.5"
                rows={1}
             />
             
             <button 
                onClick={handleSendMessage}
                disabled={!input.trim() && attachments.length === 0 || isThinking}
                className="p-2 bg-helix-600 hover:bg-helix-500 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg shadow-helix-900/20"
              >
                <Icon name="ArrowUp" size={20} />
             </button>
          </div>
          <div className="text-center mt-2">
             <p className="text-[10px] text-slate-600 font-mono">
                Helix AI • Powered by Gemini 2.5 Flash • Orchestration Layer v1.1
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};
