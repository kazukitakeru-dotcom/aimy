'use client'

import { useState } from 'react'
import ModelSelector from '@/components/ModelSelector'
import ScriptTree from '@/components/ScriptTree'
import FinanceDashboard from '@/components/FinanceDashboard'
import ChatInterface from '@/components/ChatInterface'
import { FolderTree, PieChart, MessageSquare, Sparkles } from 'lucide-react'

type Tab = 'chat' | 'tree' | 'finance'

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>('tree')

  return (
    <div className="flex flex-col h-[100dvh] bg-[#000000] text-gray-100 font-sans overflow-hidden">
      {/* Top Bar / Model Multiplexer */}
      <div className="z-40 glass-dark">
        <div className="pt-safe px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-sm font-black tracking-tight text-white">AI HUB</h1>
          </div>
          <div className="flex-1 max-w-[240px] ml-4">
            <ModelSelector />
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden relative">
        <div className={`absolute inset-0 transition-all duration-300 transform ${activeTab === 'chat' ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0 pointer-events-none'}`}>
          <ChatInterface />
        </div>

        <div className={`absolute inset-0 transition-all duration-300 transform ${activeTab === 'tree' ? 'translate-x-0 opacity-100' : (activeTab === 'chat' ? 'translate-x-full' : '-translate-x-full') + ' opacity-0 pointer-events-none'}`}>
          <ScriptTree />
        </div>

        <div className={`absolute inset-0 transition-all duration-300 transform ${activeTab === 'finance' ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0 pointer-events-none'}`}>
          <FinanceDashboard />
        </div>
      </main>

      {/* Bottom Navigation for Mobile */}
      <nav className="z-40 pb-safe glass-dark border-t border-white/5 px-6">
        <div className="h-16 flex justify-around items-center">
          <button 
            onClick={() => setActiveTab('chat')}
            className={`relative flex flex-col items-center gap-1 group transition-all duration-300 ${activeTab === 'chat' ? 'text-indigo-400 scale-110' : 'text-gray-500'}`}
          >
            <MessageSquare className={`w-6 h-6 transition-transform ${activeTab === 'chat' ? 'animate-pulse' : ''}`} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Chat</span>
            {activeTab === 'chat' && <div className="absolute -bottom-1 w-1 h-1 bg-indigo-400 rounded-full" />}
          </button>
          
          <button 
            onClick={() => setActiveTab('tree')}
            className={`relative flex flex-col items-center gap-1 group transition-all duration-300 ${activeTab === 'tree' ? 'text-indigo-400 scale-110' : 'text-gray-500'}`}
          >
            <FolderTree className={`w-6 h-6 transition-transform ${activeTab === 'tree' ? 'animate-pulse' : ''}`} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Script</span>
            {activeTab === 'tree' && <div className="absolute -bottom-1 w-1 h-1 bg-indigo-400 rounded-full" />}
          </button>

          <button 
            onClick={() => setActiveTab('finance')}
            className={`relative flex flex-col items-center gap-1 group transition-all duration-300 ${activeTab === 'finance' ? 'text-indigo-400 scale-110' : 'text-gray-500'}`}
          >
            <PieChart className={`w-6 h-6 transition-transform ${activeTab === 'finance' ? 'animate-pulse' : ''}`} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Asset</span>
            {activeTab === 'finance' && <div className="absolute -bottom-1 w-1 h-1 bg-indigo-400 rounded-full" />}
          </button>
        </div>
      </nav>
    </div>
  )
}
