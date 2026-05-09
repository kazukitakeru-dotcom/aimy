'use client'

import { useState } from 'react'
import { useStore, ScriptNode } from '@/store/useStore'
import {
  ChevronRight, ChevronDown, Folder, FolderOpen, FileText,
  Copy, ClipboardPaste, Lock, Unlock, Plus, FolderPlus, Trash2, X, Check,
  MapPin, StickyNote
} from 'lucide-react'

// Roblox配置場所のプリセット
const PLACEMENT_PRESETS = [
  'ServerScriptService',
  'ReplicatedStorage',
  'StarterPlayerScripts',
  'StarterGui',
  'StarterPack',
  'Workspace',
  'ServerStorage',
  'ReplicatedFirst',
  'SoundService',
]

// 新規ノード作成ダイアログ
function NewNodeDialog({
  parentId,
  onClose,
}: {
  parentId: string | null
  onClose: () => void
}) {
  const { addNode } = useStore()
  const [name, setName] = useState('')
  const [type, setType] = useState<'file' | 'folder'>('file')
  const [placement, setPlacement] = useState('')
  const [memo, setMemo] = useState('')

  const handleCreate = () => {
    const trimmed = name.trim()
    if (!trimmed) return
    const newNode: ScriptNode = {
      id: Math.random().toString(36).substr(2, 9),
      name: trimmed,
      type,
      ...(type === 'folder' ? { children: [] } : {
        content: '',
        placement: placement.trim() || undefined,
        memo: memo.trim() || undefined,
      }),
    }
    addNode(parentId, newNode)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div
        className="w-full max-w-md bg-[#1a1a2e] border border-white/10 rounded-t-3xl p-6 pb-10 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-sm font-bold text-white">新規アイテムを追加</h3>
        <div className="flex gap-2">
          {(['file', 'folder'] as const).map(t => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-all ${
                type === t
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                  : 'bg-white/5 text-gray-400 hover:bg-white/10'
              }`}
            >
              {t === 'file' ? 'スクリプト' : 'フォルダ'}
            </button>
          ))}
        </div>
        <input
          autoFocus
          value={name}
          onChange={e => setName(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleCreate()}
          placeholder={type === 'file' ? 'MyScript.server.lua' : 'FolderName'}
          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 outline-none focus:border-indigo-500 transition-colors"
        />
        {type === 'file' && (
          <>
            {/* 配置場所 */}
            <div>
              <label className="text-[11px] text-gray-500 font-semibold uppercase tracking-wider mb-1 block flex items-center gap-1">
                <MapPin className="w-3 h-3" /> 配置場所
              </label>
              <input
                value={placement}
                onChange={e => setPlacement(e.target.value)}
                placeholder="例: ServerScriptService"
                list="placement-list"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 outline-none focus:border-indigo-500 transition-colors"
              />
              <datalist id="placement-list">
                {PLACEMENT_PRESETS.map(p => <option key={p} value={p} />)}
              </datalist>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {PLACEMENT_PRESETS.slice(0, 5).map(p => (
                  <button
                    key={p}
                    onClick={() => setPlacement(p)}
                    className="text-[10px] px-2 py-1 rounded-lg bg-white/5 hover:bg-indigo-500/20 text-gray-400 hover:text-indigo-400 border border-white/10 transition-colors"
                  >{p}</button>
                ))}
              </div>
            </div>
            {/* メモ */}
            <div>
              <label className="text-[11px] text-gray-500 font-semibold uppercase tracking-wider mb-1 block flex items-center gap-1">
                <StickyNote className="w-3 h-3" /> メモ
              </label>
              <input
                value={memo}
                onChange={e => setMemo(e.target.value)}
                placeholder="このスクリプトの説明..."
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
          </>
        )}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl bg-white/5 text-gray-400 text-sm font-semibold hover:bg-white/10 transition-colors"
          >
            キャンセル
          </button>
          <button
            onClick={handleCreate}
            disabled={!name.trim()}
            className="flex-1 py-3 rounded-xl bg-indigo-600 text-white text-sm font-semibold disabled:opacity-40 hover:bg-indigo-500 transition-colors"
          >
            作成
          </button>
        </div>
      </div>
    </div>
  )
}

// ファイル内容ビューア/エディタ
function ContentViewer({
  node,
  onClose,
}: {
  node: ScriptNode
  onClose: () => void
}) {
  const { isEditingLocked, setScriptTree, scriptTree } = useStore()
  const [value, setValue] = useState(node.content ?? '')
  const [placement, setPlacement] = useState(node.placement ?? '')
  const [memo, setMemo] = useState(node.memo ?? '')
  const [saved, setSaved] = useState(false)

  const updateNode = (nodes: ScriptNode[]): ScriptNode[] =>
    nodes.map(n => {
      if (n.id === node.id) return {
        ...n, content: value,
        placement: placement.trim() || undefined,
        memo: memo.trim() || undefined,
      }
      if (n.children) return { ...n, children: updateNode(n.children) }
      return n
    })

  const handleSave = () => {
    setScriptTree(updateNode(scriptTree))
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#0d0d1a]/98 backdrop-blur-md">
      {/* ヘッダ */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 flex-shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <FileText className="w-4 h-4 text-indigo-400 flex-shrink-0" />
          <span className="text-sm font-bold text-white truncate">{node.name}</span>
          {isEditingLocked && (
            <span className="text-[10px] bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full border border-red-500/30 flex items-center gap-1 flex-shrink-0">
              <Lock className="w-2.5 h-2.5" /> 読み取り専用
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {!isEditingLocked && (
            <button
              onClick={handleSave}
              className={`flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all ${
                saved ? 'bg-emerald-600 text-white' : 'bg-indigo-600 hover:bg-indigo-500 text-white'
              }`}
            >
              {saved ? <><Check className="w-3 h-3" /> 保存済</> : <>保存</>}
            </button>
          )}
          <button onClick={onClose} className="p-1.5 hover:bg-white/10 rounded-lg text-gray-400 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 配置場所・メモ */}
      <div className="flex-shrink-0 px-4 py-3 border-b border-white/8 space-y-2 bg-white/2">
        <div className="flex items-center gap-2">
          <MapPin className="w-3.5 h-3.5 text-yellow-400 flex-shrink-0" />
          {isEditingLocked ? (
            <span className="text-sm text-yellow-300 font-medium">
              {placement || <span className="text-gray-600 italic">配置場所 未設定</span>}
            </span>
          ) : (
            <input
              value={placement}
              onChange={e => setPlacement(e.target.value)}
              placeholder="配置場所を入力（例: ServerScriptService）"
              list="placement-list-viewer"
              className="flex-1 bg-transparent text-sm text-yellow-300 placeholder-gray-600 outline-none border-b border-white/10 focus:border-yellow-500 transition-colors py-0.5"
            />
          )}
          <datalist id="placement-list-viewer">
            {PLACEMENT_PRESETS.map(p => <option key={p} value={p} />)}
          </datalist>
        </div>
        <div className="flex items-start gap-2">
          <StickyNote className="w-3.5 h-3.5 text-sky-400 flex-shrink-0 mt-0.5" />
          {isEditingLocked ? (
            <span className="text-sm text-gray-400">
              {memo || <span className="text-gray-600 italic">メモ なし</span>}
            </span>
          ) : (
            <input
              value={memo}
              onChange={e => setMemo(e.target.value)}
              placeholder="メモ・説明..."
              className="flex-1 bg-transparent text-sm text-gray-300 placeholder-gray-600 outline-none border-b border-white/10 focus:border-sky-500 transition-colors py-0.5"
            />
          )}
        </div>
      </div>

      {/* エディタ */}
      <textarea
        value={value}
        onChange={e => setValue(e.target.value)}
        readOnly={isEditingLocked}
        className="flex-1 bg-transparent text-sm text-gray-200 p-4 font-mono resize-none outline-none"
        placeholder="-- ここにコードを入力..."
      />
    </div>
  )
}

// ツリーノード
function TreeNode({
  node,
  depth = 0,
}: {
  node: ScriptNode
  depth?: number
}) {
  const [isOpen, setIsOpen] = useState(depth === 0)
  const [showNewDialog, setShowNewDialog] = useState(false)
  const [selectedFile, setSelectedFile] = useState<ScriptNode | null>(null)
  const { isEditingLocked, clipboardNode, setClipboardNode, addNode, deleteNode } = useStore()

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation()
    setClipboardNode(node)
    if (node.content) navigator.clipboard.writeText(node.content).catch(() => {})
  }

  const handlePaste = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!clipboardNode || isEditingLocked) return
    const cloned: ScriptNode = {
      ...clipboardNode,
      id: Math.random().toString(36).substr(2, 9),
      name: clipboardNode.name + '_copy',
    }
    addNode(node.id, cloned)
  }

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (isEditingLocked) return
    if (confirm(`「${node.name}」を削除しますか？`)) deleteNode(node.id)
  }

  const handleClick = () => {
    if (node.type === 'folder') {
      setIsOpen(o => !o)
    } else {
      setSelectedFile(node)
    }
  }

  const isFolder = node.type === 'folder'
  const indent = depth * 16

  return (
    <>
      {selectedFile && <ContentViewer node={selectedFile} onClose={() => setSelectedFile(null)} />}
      {showNewDialog && !isEditingLocked && (
        <NewNodeDialog parentId={node.id} onClose={() => setShowNewDialog(false)} />
      )}

      <div className="select-none">
        <div
          className="group flex items-center gap-1 py-2 cursor-pointer hover:bg-white/5 rounded-lg transition-colors relative"
          style={{ paddingLeft: `${indent + 8}px` }}
          onClick={handleClick}
        >
          {/* 開閉矢印 */}
          {isFolder ? (
            <span className="w-4 h-4 flex items-center justify-center text-gray-500 flex-shrink-0">
              {isOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </span>
          ) : (
            <span className="w-4 h-4 flex-shrink-0" />
          )}

          {/* アイコン */}
          {isFolder ? (
            isOpen
              ? <FolderOpen className="w-4 h-4 text-yellow-400 flex-shrink-0" />
              : <Folder className="w-4 h-4 text-yellow-400/80 flex-shrink-0" />
          ) : (
            <FileText className="w-4 h-4 text-sky-400 flex-shrink-0" />
          )}

          {/* 名前 + 配置バッジ */}
          <div className="flex-1 min-w-0 ml-1">
            <span className="text-sm text-gray-200 truncate block">{node.name}</span>
            {!isFolder && node.placement && (
              <span className="text-[10px] text-yellow-500/70 flex items-center gap-0.5 truncate">
                <MapPin className="w-2.5 h-2.5 flex-shrink-0" />
                {node.placement}
              </span>
            )}
            {!isFolder && node.memo && (
              <span className="text-[10px] text-gray-500 truncate block">{node.memo}</span>
            )}
          </div>

          {/* アクションボタン */}
          <div className="hidden group-hover:flex items-center gap-1 pr-2" onClick={e => e.stopPropagation()}>
            <button
              title="コピー"
              onClick={handleCopy}
              className="p-1.5 hover:bg-indigo-500/20 rounded-md text-gray-400 hover:text-indigo-400 transition-colors"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
            {!isEditingLocked && isFolder && (
              <>
                <button
                  title="ペースト"
                  onClick={handlePaste}
                  disabled={!clipboardNode}
                  className="p-1.5 hover:bg-emerald-500/20 rounded-md text-gray-400 hover:text-emerald-400 transition-colors disabled:opacity-30"
                >
                  <ClipboardPaste className="w-3.5 h-3.5" />
                </button>
                <button
                  title="追加"
                  onClick={(e) => { e.stopPropagation(); setShowNewDialog(true) }}
                  className="p-1.5 hover:bg-blue-500/20 rounded-md text-gray-400 hover:text-blue-400 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </>
            )}
            {!isEditingLocked && depth > 0 && (
              <button
                title="削除"
                onClick={handleDelete}
                className="p-1.5 hover:bg-red-500/20 rounded-md text-gray-400 hover:text-red-400 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* 子ノード */}
        {isOpen && isFolder && node.children && (
          <div className="relative">
            <div
              className="absolute top-0 bottom-0 w-px bg-white/10"
              style={{ left: `${indent + 19}px` }}
            />
            {node.children.map(child => (
              <TreeNode key={child.id} node={child} depth={depth + 1} />
            ))}
          </div>
        )}
      </div>
    </>
  )
}

export default function ScriptTree() {
  const { scriptTree, isEditingLocked, setEditingLocked, clipboardNode, addNode } = useStore()
  const [showRootDialog, setShowRootDialog] = useState(false)

  return (
    <div className="flex flex-col h-full bg-[#0d0d1a]">
      {/* ヘッダ */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Script Explorer</h2>
        </div>
        <div className="flex items-center gap-2">
          {!isEditingLocked && (
            <>
              {clipboardNode && (
                <button
                  title="ルートにペースト"
                  onClick={() => addNode(null, {
                    ...clipboardNode,
                    id: Math.random().toString(36).substr(2, 9),
                    name: clipboardNode.name + '_copy',
                  })}
                  className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-emerald-400 transition-colors"
                >
                  <ClipboardPaste className="w-4 h-4" />
                </button>
              )}
              <button
                title="新規フォルダ"
                onClick={() => setShowRootDialog(true)}
                className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-blue-400 transition-colors"
              >
                <FolderPlus className="w-4 h-4" />
              </button>
            </>
          )}
          <button
            onClick={() => setEditingLocked(!isEditingLocked)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              isEditingLocked
                ? 'bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30'
                : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30'
            }`}
          >
            {isEditingLocked ? <><Lock className="w-3 h-3" /> ロック中</> : <><Unlock className="w-3 h-3" /> 変更中</>}
          </button>
        </div>
      </div>

      {!isEditingLocked && (
        <div className="px-4 py-2 bg-emerald-500/10 border-b border-emerald-500/20">
          <p className="text-[11px] text-emerald-400 font-medium">✏️ 編集モード — スクリプトをタップして配置場所・メモ・コードを編集</p>
        </div>
      )}

      {/* ツリー本体 */}
      <div className="flex-1 overflow-y-auto p-2">
        {scriptTree.map(node => (
          <TreeNode key={node.id} node={node} />
        ))}
      </div>

      {showRootDialog && (
        <NewNodeDialog parentId={null} onClose={() => setShowRootDialog(false)} />
      )}
    </div>
  )
}
