
import React, { useState, useEffect } from 'react';
import { Icon } from './Icon';
import { 
  ModelConfig, 
  ProviderType, 
  UserPreferences 
} from '../types';
import { 
  getUserModelPreferences, 
  saveModelConfig, 
  setActiveModel, 
  restoreDefaultModel, 
  testModelConfig 
} from '../services/settingsService';

interface SettingsViewProps {
  onClose: () => void;
  defaultApiKey?: string;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ onClose, defaultApiKey }) => {
  const [prefs, setPrefs] = useState<UserPreferences>({ activeModelId: 'default-gemini', customModels: [] });
  const [isEditingCustom, setIsEditingCustom] = useState(false);
  const [editConfig, setEditConfig] = useState<ModelConfig>({
    id: `custom-${Date.now()}`,
    label: 'My Custom Model',
    provider: ProviderType.GEMINI,
    endpoint: '',
    apiKey: '',
    modelId: 'gemini-2.5-flash',
    temperature: 0.7,
    maxTokens: 8192,
    isDefault: false
  });
  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'success' | 'failure'>('idle');

  useEffect(() => {
    setPrefs(getUserModelPreferences());
  }, []);

  const handleModeChange = (useDefault: boolean) => {
    if (useDefault) {
      restoreDefaultModel();
      setPrefs(getUserModelPreferences());
      setIsEditingCustom(false);
    } else {
      // Use existing custom or start new
      if (prefs.customModels.length > 0) {
        setActiveModel(prefs.customModels[0].id);
        setEditConfig(prefs.customModels[0]);
      } else {
        setIsEditingCustom(true);
      }
      setPrefs(getUserModelPreferences());
    }
  };

  const handleSave = () => {
    saveModelConfig(editConfig);
    setActiveModel(editConfig.id);
    setPrefs(getUserModelPreferences());
    // Flash success or similar could go here
  };

  const handleTest = async () => {
    setTestStatus('testing');
    try {
      await testModelConfig(editConfig);
      setTestStatus('success');
      setTimeout(() => setTestStatus('idle'), 3000);
    } catch (e) {
      setTestStatus('failure');
      setTimeout(() => setTestStatus('idle'), 3000);
    }
  };

  const isDefaultActive = prefs.activeModelId === 'default-gemini';

  return (
    <div className="flex flex-col h-full bg-slate-950 p-6 md:p-12 overflow-y-auto">
      <div className="max-w-2xl mx-auto w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
        
        <div className="flex items-center justify-between border-b border-slate-800 pb-6">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-slate-900 rounded-lg border border-slate-800">
                <Icon name="Settings" size={24} className="text-slate-400" />
             </div>
             <div>
                <h1 className="text-2xl font-bold text-slate-100">AI Engine Settings</h1>
                <p className="text-slate-500 text-sm">Configure the brain behind Helix.</p>
             </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-900 rounded-full transition-colors text-slate-400">
            <Icon name="X" size={24} />
          </button>
        </div>

        {/* Radio Selector */}
        <div className="space-y-4">
          <label className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition-all ${isDefaultActive ? 'bg-helix-900/10 border-helix-600' : 'bg-slate-900/30 border-slate-800 hover:bg-slate-900'}`}>
            <input 
              type="radio" 
              name="modelSource" 
              checked={isDefaultActive} 
              onChange={() => handleModeChange(true)}
              className="mt-1 w-4 h-4 text-helix-600 bg-slate-900 border-slate-600 focus:ring-helix-500 focus:ring-2"
            />
            <div>
              <span className={`block font-semibold ${isDefaultActive ? 'text-helix-400' : 'text-slate-300'}`}>Use NDIS Insight Default Model</span>
              <p className="text-slate-500 text-sm mt-1">Managed Gemini 2.5 Flash instance. Optimized for speed and cost.</p>
            </div>
          </label>

          <label className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition-all ${!isDefaultActive ? 'bg-helix-900/10 border-helix-600' : 'bg-slate-900/30 border-slate-800 hover:bg-slate-900'}`}>
            <input 
              type="radio" 
              name="modelSource" 
              checked={!isDefaultActive} 
              onChange={() => handleModeChange(false)}
              className="mt-1 w-4 h-4 text-helix-600 bg-slate-900 border-slate-600 focus:ring-helix-500 focus:ring-2"
            />
            <div>
              <span className={`block font-semibold ${!isDefaultActive ? 'text-helix-400' : 'text-slate-300'}`}>Use My Own AI Model</span>
              <p className="text-slate-500 text-sm mt-1">Connect your own API key and endpoint.</p>
            </div>
          </label>
        </div>

        {/* Custom Model Form */}
        {!isDefaultActive && (
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 space-y-6">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                   <label className="text-xs font-semibold text-slate-400 uppercase">Model Label</label>
                   <input 
                      type="text" 
                      value={editConfig.label} 
                      onChange={(e) => setEditConfig({...editConfig, label: e.target.value})}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-slate-200 focus:ring-2 focus:ring-helix-500/50 outline-none" 
                    />
                </div>
                <div className="space-y-2">
                   <label className="text-xs font-semibold text-slate-400 uppercase">Provider</label>
                   <select 
                      value={editConfig.provider} 
                      onChange={(e) => setEditConfig({...editConfig, provider: e.target.value as ProviderType})}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-slate-200 focus:ring-2 focus:ring-helix-500/50 outline-none appearance-none"
                    >
                      <option value={ProviderType.GEMINI}>Google Gemini</option>
                      <option value={ProviderType.OPENAI} disabled>OpenAI (Coming Soon)</option>
                      <option value={ProviderType.OTHER} disabled>Other (Coming Soon)</option>
                    </select>
                </div>

                <div className="space-y-2 md:col-span-2">
                   <label className="text-xs font-semibold text-slate-400 uppercase">API Key</label>
                   <div className="relative">
                      <input 
                        type="password" 
                        value={editConfig.apiKey} 
                        onChange={(e) => setEditConfig({...editConfig, apiKey: e.target.value})}
                        placeholder="sk-..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-slate-200 focus:ring-2 focus:ring-helix-500/50 outline-none font-mono" 
                      />
                      <Icon name="Lock" size={14} className="absolute right-4 top-3.5 text-slate-600" />
                   </div>
                </div>

                <div className="space-y-2">
                   <label className="text-xs font-semibold text-slate-400 uppercase">Model ID</label>
                   <input 
                      type="text" 
                      value={editConfig.modelId} 
                      onChange={(e) => setEditConfig({...editConfig, modelId: e.target.value})}
                      placeholder="gemini-2.5-flash"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-slate-200 focus:ring-2 focus:ring-helix-500/50 outline-none font-mono" 
                    />
                </div>
                
                <div className="space-y-2">
                   <label className="text-xs font-semibold text-slate-400 uppercase">Max Tokens</label>
                   <input 
                      type="number" 
                      value={editConfig.maxTokens} 
                      onChange={(e) => setEditConfig({...editConfig, maxTokens: parseInt(e.target.value)})}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-slate-200 focus:ring-2 focus:ring-helix-500/50 outline-none font-mono" 
                    />
                </div>
             </div>

             <div className="pt-4 flex gap-3 border-t border-slate-800">
                <button 
                  onClick={handleTest}
                  disabled={testStatus === 'testing' || !editConfig.apiKey}
                  className={`px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 transition-colors border ${
                      testStatus === 'success' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/50' : 
                      testStatus === 'failure' ? 'bg-red-500/10 text-red-500 border-red-500/50' :
                      'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                  }`}
                >
                  {testStatus === 'testing' ? <Icon name="Loader2" className="animate-spin" size={16} /> : 
                   testStatus === 'success' ? <Icon name="Check" size={16} /> :
                   testStatus === 'failure' ? <Icon name="AlertTriangle" size={16} /> :
                   <Icon name="Zap" size={16} />
                  }
                  {testStatus === 'testing' ? 'Testing...' : 
                   testStatus === 'success' ? 'Connected' : 
                   testStatus === 'failure' ? 'Failed' : 
                   'Test Model'}
                </button>
                
                <button 
                  onClick={handleSave}
                  className="px-4 py-2 bg-helix-600 hover:bg-helix-500 text-white rounded-lg font-medium text-sm flex-1"
                >
                  Save & Select This Model
                </button>
             </div>
          </div>
        )}

        {/* Must Haves Section */}
        <div className="border-t border-slate-800 pt-8">
           <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">Must Haves</h3>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <a 
                href="https://notebooklm.google.com/notebook/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-4 p-4 bg-slate-900 border border-slate-800 rounded-xl hover:border-helix-500/50 hover:bg-slate-900/80 transition-all group"
              >
                 <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center group-hover:bg-slate-700">
                    <Icon name="BookOpen" size={20} className="text-emerald-500" />
                 </div>
                 <div>
                    <h4 className="font-semibold text-slate-200">Notebook LLM</h4>
                    <p className="text-xs text-slate-500">Google's AI-first notebook</p>
                 </div>
                 <Icon name="ExternalLink" size={16} className="ml-auto text-slate-600 group-hover:text-slate-400" />
              </a>

              <a 
                href="https://glif.app/agents" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-4 p-4 bg-slate-900 border border-slate-800 rounded-xl hover:border-pink-500/50 hover:bg-slate-900/80 transition-all group"
              >
                 <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center group-hover:bg-slate-700">
                    <Icon name="Zap" size={20} className="text-pink-500" />
                 </div>
                 <div>
                    <h4 className="font-semibold text-slate-200">Glif Agents</h4>
                    <p className="text-xs text-slate-500">Build creative AI workflows</p>
                 </div>
                 <Icon name="ExternalLink" size={16} className="ml-auto text-slate-600 group-hover:text-slate-400" />
              </a>
           </div>
        </div>

      </div>
    </div>
  );
};
