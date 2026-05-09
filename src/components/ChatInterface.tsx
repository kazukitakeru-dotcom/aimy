'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { useStore } from '@/store/useStore'
import {
  Send, Bot, Loader2, Sparkles, Trash2, Copy, Check,
  AlertCircle, Key
} from 'lucide-react'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  loading?: boolean
  error?: boolean
}

const MODEL_STYLES: Record<string, { color: string; label: string }> = {
  'Gemini 3.1 Pro (High)':        { color: 'from-blue-500 to-indigo-600',   label: 'Llama 3.3 70B'   },
  'Gemini 3.1 Pro (Low)':         { color: 'from-indigo-400 to-blue-500',   label: 'Llama 3.1 8B'    },
  'Gemini 3 Flash':               { color: 'from-cyan-400 to-blue-500',     label: 'Mixtral 8x7B'    },
  'Claude Sonnet 4.6 (Thinking)': { color: 'from-orange-400 to-amber-500',  label: 'Llama 3.3 70B'   },
  'Claude Opus 4.6 (Thinking)':   { color: 'from-amber-500 to-orange-600',  label: 'Llama 3.3 70B'   },
  'GPT-OSS 120B':                 { color: 'from-emerald-400 to-teal-500',  label: 'Llama 3.1 70B'   },
}

// Groqモデルマッピング
const GROQ_MODEL_MAP: Record<string, string> = {
  'Gemini 3.1 Pro (High)':        'llama-3.3-70b-versatile',
  'Gemini 3.1 Pro (Low)':         'llama-3.1-8b-instant',
  'Gemini 3 Flash':               'mixtral-8x7b-32768',
  'Claude Sonnet 4.6 (Thinking)': 'llama-3.3-70b-versatile',
  'Claude Opus 4.6 (Thinking)':   'llama-3.3-70b-versatile',
  'GPT-OSS 120B':                 'llama-3.1-70b-versatile',
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const handleCopy = async () => {
    await navigator.clipboard.writeText(text).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button
      onClick={handleCopy}
      className="p-1.5 rounded-lg hover:bg-white/10 text-gray-500 hover:text-gray-300 transition-colors"
      title="コピー"
    >
      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
    </button>
  )
}

function MessageBubble({ msg }: { msg: Message }) {
  const isUser = msg.role === 'user'
  if (isUser) {
    return (
      <div className="flex justify-end mb-4 animate-fade-in">
        <div className="max-w-[85%] group">
          <div className="bg-indigo-600 text-white rounded-2xl rounded-tr-sm px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap break-words shadow-lg shadow-indigo-500/20">
            {msg.content}
          </div>
          <div className="flex justify-end mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <CopyButton text={msg.content} />
          </div>
        </div>
      </div>
    )
  }
  return (
    <div className="flex gap-2 mb-4 animate-fade-in">
      <div className="flex-shrink-0 w-7 h-7 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center mt-0.5 shadow-md shadow-indigo-500/20">
        {msg.loading
          ? <Loader2 className="w-3.5 h-3.5 text-white animate-spin" />
          : msg.error
            ? <AlertCircle className="w-3.5 h-3.5 text-red-300" />
            : <Bot className="w-3.5 h-3.5 text-white" />
        }
      </div>
      <div className="flex-1 group">
        <div className={`rounded-2xl rounded-tl-sm px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap break-words ${
          msg.error
            ? 'bg-red-500/10 border border-red-500/20 text-red-300'
            : 'bg-white/5 border border-white/8 text-gray-200'
        }`}>
          {msg.loading && !msg.content
            ? (
              <div className="flex gap-1 items-center py-1">
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:0ms]" />
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:150ms]" />
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:300ms]" />
              </div>
            )
            : msg.content}
        </div>
        {!msg.loading && !msg.error && msg.content && (
          <div className="flex mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <CopyButton text={msg.content} />
          </div>
        )}
      </div>
    </div>
  )
}

// APIキー設定モーダル
function ApiKeyModal({ onClose }: { onClose: (key: string) => void }) {
  const [val, setVal] = useState('')
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-md bg-[#1a1a2e] border border-white/10 rounded-t-3xl p-6 pb-10 space-y-4">
        <div className="flex items-center gap-2">
          <Key className="w-4 h-4 text-emerald-400" />
          <h3 className="text-sm font-bold text-white">Groq API キーを入力</h3>
        </div>
        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-3">
          <p className="text-xs text-emerald-400 font-semibold mb-1">✅ 完全無料・カード不要</p>
          <p className="text-xs text-gray-400 leading-relaxed">
            Groq は無料で使えるAI APIです。<br />
            クレジットカードの登録は一切不要です。
          </p>
        </div>
        <p className="text-xs text-gray-500 leading-relaxed">
          <a
            href="https://console.groq.com/keys"
            target="_blank"
            rel="noopener noreferrer"
            className="text-indigo-400 underline font-semibold"
          >
            console.groq.com/keys
          </a>{' '}
          を開いて「Create API key」でキーを発行し、貼り付けてください。
        </p>
        <input
          autoFocus
          type="password"
          value={val}
          onChange={e => setVal(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && val.trim() && onClose(val.trim())}
          placeholder="gsk_..."
          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 outline-none focus:border-indigo-500 transition-colors font-mono"
        />
        <div className="flex gap-3">
          <button
            onClick={() => onClose('')}
            className="flex-1 py-3 rounded-xl bg-white/5 text-gray-400 text-sm font-semibold hover:bg-white/10 transition-colors"
          >キャンセル</button>
          <button
            onClick={() => val.trim() && onClose(val.trim())}
            disabled={!val.trim()}
            className="flex-1 py-3 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-500 disabled:opacity-40 transition-colors"
          >保存して接続</button>
        </div>
      </div>
    </div>
  )
}

export default function ChatInterface() {
  const { currentModel } = useStore()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [apiKey, setApiKey] = useState<string>('')
  const [showKeyModal, setShowKeyModal] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const abortRef = useRef<boolean>(false)

  const style = MODEL_STYLES[currentModel] ?? MODEL_STYLES['Gemini 3.1 Pro (High)']

  useEffect(() => {
    const saved = localStorage.getItem('groq_api_key')
    if (saved) setApiKey(saved)
    else setShowKeyModal(true)
  }, [])

  const handleKeyModalClose = (key: string) => {
    setShowKeyModal(false)
    if (key) {
      localStorage.setItem('groq_api_key', key)
      setApiKey(key)
    }
  }

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    const ta = textareaRef.current
    if (!ta) return
    ta.style.height = 'auto'
    ta.style.height = `${Math.min(ta.scrollHeight, 120)}px`
  }, [input])

  const sendMessage = useCallback(async () => {
    const trimmed = input.trim()
    if (!trimmed || isStreaming) return
    if (!apiKey) { setShowKeyModal(true); return }

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: trimmed }
    const aiMsgId = (Date.now() + 1).toString()
    const aiMsg: Message = { id: aiMsgId, role: 'assistant', content: '', loading: true }

    setMessages(prev => [...prev, userMsg, aiMsg])
    setInput('')
    setIsStreaming(true)
    abortRef.current = false

    const groqModel = GROQ_MODEL_MAP[currentModel] ?? 'llama-3.3-70b-versatile'
    const allMsgs = [...messages, userMsg]

    try {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: groqModel,
          messages: allMsgs.map(m => ({ role: m.role, content: m.content })),
          stream: true,
          max_tokens: 2048,
        }),
      })

      if (!res.ok) {
        const errText = await res.text()
        let friendlyMsg = `エラー (${res.status})`
        if (res.status === 401) {
          friendlyMsg = '🔑 APIキーが無効です。右上の🔑ボタンから正しいキーを再入力してください。'
        } else if (res.status === 429) {
          friendlyMsg = '⚠️ リクエストが多すぎます。少し待ってから再度お試しください。'
        } else if (errText) {
          friendlyMsg = errText
        }
        setMessages(prev => prev.map(m =>
          m.id === aiMsgId ? { ...m, content: friendlyMsg, loading: false, error: true } : m
        ))
        return
      }

      const reader = res.body?.getReader()
      const decoder = new TextDecoder()
      let accumulated = ''

      if (reader) {
        while (true) {
          if (abortRef.current) break
          const { done, value } = await reader.read()
          if (done) break
          const chunk = decoder.decode(value, { stream: true })
          const lines = chunk.split('\n').filter(l => l.startsWith('data: '))
          for (const line of lines) {
            const data = line.slice(6)
            if (data === '[DONE]') break
            try {
              const json = JSON.parse(data)
              const delta = json.choices?.[0]?.delta?.content ?? ''
              accumulated += delta
              const snap = accumulated
              setMessages(prev => prev.map(m =>
                m.id === aiMsgId ? { ...m, content: snap, loading: false } : m
              ))
            } catch { /* skip */ }
          }
        }
      }
    } catch (err: unknown) {
      if (abortRef.current) return
      const msg = err instanceof Error ? err.message : '接続エラーが発生しました'
      setMessages(prev => prev.map(m =>
        m.id === aiMsgId ? { ...m, content: msg, loading: false, error: true } : m
      ))
    } finally {
      setIsStreaming(false)
      abortRef.current = false
    }
  }, [input, isStreaming, messages, currentModel, apiKey])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      sendMessage()
    }
  }

  const clearChat = () => {
    abortRef.current = true
    setMessages([])
    setIsStreaming(false)
  }

  return (
    <div className="flex flex-col h-full bg-[#0d0d1a]">
      {showKeyModal && <ApiKeyModal onClose={handleKeyModalClose} />}

      {/* ヘッダー */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className={`w-6 h-6 rounded-lg bg-gradient-to-br ${style.color} flex items-center justify-center shadow-md`}>
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
          <div>
            <p className="text-xs font-bold text-white leading-none">{style.label}</p>
            <p className="text-[10px] text-gray-500 mt-0.5">Powered by Groq ⚡</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {messages.length > 0 && (
            <button
              onClick={clearChat}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              クリア
            </button>
          )}
          <button
            onClick={() => setShowKeyModal(true)}
            title="APIキーを変更"
            className="p-1.5 rounded-lg text-gray-600 hover:text-indigo-400 hover:bg-indigo-500/10 transition-colors"
          >
            <Key className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* メッセージ一覧 */}
      <div className="flex-1 overflow-y-auto px-4 py-4 no-scrollbar">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center select-none">
            <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${style.color} flex items-center justify-center mb-4 shadow-xl shadow-indigo-500/20`}>
              <Bot className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-base font-bold text-white mb-1">{style.label}</h2>
            <p className="text-[11px] text-emerald-400 font-semibold mb-3">✅ 完全無料 · Groq 超高速AI</p>
            <p className="text-sm text-gray-500 max-w-[240px] leading-relaxed">
              何でも聞いてください。<br />スクリプトの作成・資産計画の相談など、なんでもOKです。
            </p>
            <div className="mt-6 flex flex-col gap-2 w-full max-w-xs">
              {['スクリプトを書いて', '5.5万円の節約プランを教えて', '今週の収支を分析して'].map(s => (
                <button
                  key={s}
                  onClick={() => { setInput(s); textareaRef.current?.focus() }}
                  className="text-sm px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-gray-200 border border-white/8 transition-all text-left"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map(msg => <MessageBubble key={msg.id} msg={msg} />)
        )}
        <div ref={bottomRef} />
      </div>

      {/* 入力エリア */}
      <div className="flex-shrink-0 px-4 pb-4 pt-2 border-t border-white/5">
        <div className="flex items-end gap-2 bg-white/5 border border-white/10 rounded-2xl px-4 py-2 focus-within:border-indigo-500/50 transition-colors">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isStreaming ? '生成中...' : 'メッセージを入力（Shift+Enterで改行）'}
            disabled={isStreaming}
            rows={1}
            className="flex-1 bg-transparent text-sm text-gray-200 placeholder-gray-600 outline-none resize-none leading-relaxed py-1 max-h-[120px] overflow-y-auto no-scrollbar disabled:opacity-50"
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim() || isStreaming}
            className={`flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-all mb-0.5 ${
              input.trim() && !isStreaming
                ? `bg-gradient-to-br ${style.color} shadow-lg hover:scale-105 active:scale-95`
                : 'bg-white/5 text-gray-600 cursor-not-allowed'
            }`}
          >
            {isStreaming
              ? <Loader2 className="w-4 h-4 text-white animate-spin" />
              : <Send className="w-4 h-4 text-white" />
            }
          </button>
        </div>
        <p className="text-center text-[10px] text-gray-600 mt-2">
          AIの回答は参考情報です。重要な判断は必ずご自身でご確認ください。
        </p>
      </div>
    </div>
  )
}
