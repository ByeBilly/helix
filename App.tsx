
import React, { useState, useEffect } from 'react';
import { ChatInterface } from './components/ChatInterface';
import { SettingsView } from './components/SettingsView';
import { Icon } from './components/Icon';

const App: React.FC = () => {
  const [apiKey, setApiKey] = useState<string>('');
  const [currentView, setCurrentView] = useState<'chat' | 'settings'>('chat');

  useEffect(() => {
    if (process.env.API_KEY) {
      setApiKey(process.env.API_KEY);
    }
  }, []);

  return (
    <div className="h-screen w-full flex bg-slate-950 text-slate-200 font-sans overflow-hidden">
      {/* Sidebar - Visual only, showing connected agents */}
      <div className="w-16 md:w-64 border-r border-slate-900 bg-slate-950 hidden md:flex flex-col">
        <div className="p-4 border-b border-slate-900 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl overflow-hidden shadow-lg shadow-helix-500/20 bg-white relative shrink-0">
             <video 
                src="/helix_logo.mp4" 
                autoPlay 
                loop 
                muted 
                playsInline 
                className="w-full h-full object-cover"
             />
             <div className="absolute inset-0 ring-1 ring-inset ring-black/10 rounded-xl"></div>
          </div>
          <span className="font-bold text-xl tracking-tight text-slate-100">Helix</span>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          <div>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 px-2">Connected Engines</h3>
            <div className="space-y-1">
              <div className="flex items-center gap-3 p-2 rounded-lg bg-slate-900/50 border border-slate-800/50 text-helix-400">
                 <Icon name="BrainCircuit" size={16} />
                 <span className="text-sm font-medium">Helix Core</span>
                 <span className="ml-auto w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></span>
              </div>
              <div className="flex items-center gap-3 p-2 rounded-lg text-slate-400 hover:bg-slate-900/30 transition-colors">
                 <Icon name="BookOpen" size={16} className="text-emerald-500"/>
                 <span className="text-sm">Notebook LLM</span>
                 <span className="ml-auto w-1.5 h-1.5 rounded-full bg-slate-700"></span>
              </div>
              <div className="flex items-center gap-3 p-2 rounded-lg text-slate-400 hover:bg-slate-900/30 transition-colors">
                 <Icon name="MessageSquare" size={16} className="text-violet-500"/>
                 <span className="text-sm">ChatGPT</span>
                 <span className="ml-auto w-1.5 h-1.5 rounded-full bg-slate-700"></span>
              </div>
              <div className="flex items-center gap-3 p-2 rounded-lg text-slate-400 hover:bg-slate-900/30 transition-colors">
                 <Icon name="Sparkles" size={16} className="text-blue-500"/>
                 <span className="text-sm">Gemini Core</span>
                 <span className="ml-auto w-1.5 h-1.5 rounded-full bg-slate-700"></span>
              </div>
              <div className="flex items-center gap-3 p-2 rounded-lg text-slate-400 hover:bg-slate-900/30 transition-colors">
                 <Icon name="Code" size={16} className="text-indigo-500"/>
                 <span className="text-sm">Code Agent</span>
                 <span className="ml-auto w-1.5 h-1.5 rounded-full bg-slate-700"></span>
              </div>
            </div>
          </div>

          {/* Must Haves (Previously External Launchpad) */}
          <div>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 px-2">Must Haves</h3>
            <div className="space-y-1">
              <a 
                href="https://notebooklm.google.com/notebook/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-2 rounded-lg text-slate-400 hover:bg-slate-900/50 hover:text-white transition-colors group"
              >
                 <Icon name="ExternalLink" size={16} className="text-slate-600 group-hover:text-helix-400"/>
                 <span className="text-sm">Notebook LLM</span>
              </a>
              <a 
                href="https://glif.app/agents" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-2 rounded-lg text-slate-400 hover:bg-slate-900/50 hover:text-white transition-colors group"
              >
                 <Icon name="ExternalLink" size={16} className="text-slate-600 group-hover:text-pink-400"/>
                 <span className="text-sm">Glif Agents</span>
              </a>
            </div>
          </div>
          
          <div className="p-4 bg-slate-900/30 rounded-lg border border-slate-800/50">
            <h4 className="text-xs font-semibold text-slate-400 mb-2">System Status</h4>
            <div className="flex justify-between items-center text-xs text-slate-500 mb-1">
               <span>Latency</span>
               <span className="text-emerald-400">24ms</span>
            </div>
            <div className="flex justify-between items-center text-xs text-slate-500">
               <span>Uptime</span>
               <span>99.9%</span>
            </div>
            <div className="mt-3 w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                <div className="bg-helix-600 h-full w-[85%] rounded-full"></div>
            </div>
          </div>
        </div>
        
        <div className="p-4 border-t border-slate-900">
           <button 
             onClick={() => setCurrentView(currentView === 'chat' ? 'settings' : 'chat')}
             className="w-full flex items-center gap-3 p-2 rounded-lg text-slate-400 hover:bg-slate-900 hover:text-helix-400 transition-colors"
            >
             <Icon name={currentView === 'chat' ? 'Settings' : 'MessageSquare'} size={18} />
             <span className="text-sm font-medium">{currentView === 'chat' ? 'Engine Settings' : 'Back to Chat'}</span>
           </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col relative">
        <header className="md:hidden h-14 border-b border-slate-900 flex items-center px-4 justify-between bg-slate-950">
           <div className="flex items-center gap-2">
             <div className="w-8 h-8 rounded-lg overflow-hidden bg-white relative">
                <video 
                  src="/helix_logo.mp4" 
                  autoPlay 
                  loop 
                  muted 
                  playsInline 
                  className="w-full h-full object-cover"
                />
             </div>
             <span className="font-bold text-slate-100">Helix</span>
           </div>
           <button onClick={() => setCurrentView(currentView === 'chat' ? 'settings' : 'chat')}>
              <Icon name={currentView === 'chat' ? 'Settings' : 'X'} size={20} className="text-slate-400" />
           </button>
        </header>

        {/* View Switcher */}
        {currentView === 'settings' ? (
          <SettingsView onClose={() => setCurrentView('chat')} defaultApiKey={apiKey} />
        ) : (
          apiKey ? (
            <ChatInterface apiKey={apiKey} />
          ) : (
             <div className="flex-1 flex items-center justify-center p-8">
                <div className="max-w-md text-center space-y-4">
                   <div className="w-24 h-24 mx-auto rounded-2xl overflow-hidden shadow-2xl shadow-helix-500/20 bg-white relative">
                      <video 
                        src="/helix_logo.mp4" 
                        autoPlay 
                        loop 
                        muted 
                        playsInline 
                        className="w-full h-full object-cover"
                      />
                   </div>
                   <h2 className="text-xl font-bold text-slate-300">System Locked</h2>
                   <p className="text-slate-500">
                     API Key not detected in environment variables. 
                     <br/>
                     Please ensure <code>process.env.API_KEY</code> is configured.
                   </p>
                </div>
             </div>
          )
        )}
      </div>
    </div>
  );
};

export default App;
