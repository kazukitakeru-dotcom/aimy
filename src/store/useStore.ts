import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type ModelType = 'Gemini 3.1 Pro (High)' | 'Gemini 3.1 Pro (Low)' | 'Gemini 3 Flash' | 'Claude Sonnet 4.6 (Thinking)' | 'Claude Opus 4.6 (Thinking)' | 'GPT-OSS 120B'

export interface ScriptNode {
  id: string
  name: string
  type: 'folder' | 'file'
  content?: string
  placement?: string  // ゲーム内配置場所 (例: ServerScriptService)
  memo?: string       // メモ・説明
  children?: ScriptNode[]
}

export interface FinanceData {
  accounts: {
    id: string
    name: string
    balance: number
  }[]
  transactions: {
    id: string
    date: string
    amount: number
    type: 'income' | 'expense'
    description: string
  }[]
  targetAmount: number // 目標 55000
}

interface AppState {
  currentModel: ModelType
  setCurrentModel: (model: ModelType) => void
  
  // Script Tree
  scriptTree: ScriptNode[]
  setScriptTree: (tree: ScriptNode[]) => void
  isEditingLocked: boolean
  setEditingLocked: (locked: boolean) => void
  clipboardNode: ScriptNode | null
  setClipboardNode: (node: ScriptNode | null) => void
  addNode: (parentId: string | null, node: ScriptNode) => void
  deleteNode: (id: string) => void

  // Finance
  financeData: FinanceData
  updateAccountBalance: (id: string, amount: number) => void
  addTransaction: (transaction: Omit<FinanceData['transactions'][0], 'id'>) => void
}

const initialScriptTree: ScriptNode[] = [
  {
    id: 'root-server',
    name: 'ServerScriptService',
    type: 'folder',
    children: [
      {
        id: 'ss-1',
        name: 'MainHandler.server.lua',
        type: 'file',
        placement: 'ServerScriptService',
        memo: 'メインのサーバー処理',
        content: '-- MainHandler\nlocal Players = game:GetService("Players")\n\nPlayers.PlayerAdded:Connect(function(player)\n  print(player.Name .. " joined!")\nend)'
      },
      {
        id: 'ss-2',
        name: 'DataManager.server.lua',
        type: 'file',
        placement: 'ServerScriptService',
        memo: 'データ保存・読み込み',
        content: '-- DataManager\nlocal DataStoreService = game:GetService("DataStoreService")\nlocal playerData = DataStoreService:GetDataStore("PlayerData")'
      },
    ]
  },
  {
    id: 'root-replicated',
    name: 'ReplicatedStorage',
    type: 'folder',
    children: [
      {
        id: 'rs-1',
        name: 'RemoteEvents',
        type: 'folder',
        children: [
          { id: 'rs-1-1', name: 'OnDamage', type: 'file', placement: 'ReplicatedStorage > RemoteEvents', memo: 'ダメージ処理用RemoteEvent', content: '-- RemoteEvent: OnDamage' },
          { id: 'rs-1-2', name: 'OnLevelUp', type: 'file', placement: 'ReplicatedStorage > RemoteEvents', memo: 'レベルアップ通知', content: '-- RemoteEvent: OnLevelUp' },
        ]
      },
      {
        id: 'rs-2',
        name: 'SharedModule.lua',
        type: 'file',
        placement: 'ReplicatedStorage',
        memo: '共有ユーティリティ関数',
        content: '-- SharedModule\nlocal M = {}\n\nfunction M.round(n)\n  return math.floor(n + 0.5)\nend\n\nreturn M'
      },
    ]
  },
  {
    id: 'root-starter',
    name: 'StarterPlayerScripts',
    type: 'folder',
    children: [
      {
        id: 'sp-1',
        name: 'UIController.client.lua',
        type: 'file',
        placement: 'StarterPlayerScripts',
        memo: 'UI全般の制御',
        content: '-- UIController\nlocal Players = game:GetService("Players")\nlocal localPlayer = Players.LocalPlayer'
      },
    ]
  },
]

// ヘルパー：ツリーの再帰的更新
const updateTreeNodes = (nodes: ScriptNode[], parentId: string, newNode: ScriptNode): ScriptNode[] => {
  return nodes.map(node => {
    if (node.id === parentId && node.type === 'folder') {
      return { ...node, children: [...(node.children || []), newNode] }
    }
    if (node.children) {
      return { ...node, children: updateTreeNodes(node.children, parentId, newNode) }
    }
    return node
  })
}

const deleteTreeNode = (nodes: ScriptNode[], id: string): ScriptNode[] => {
  return nodes.filter(node => node.id !== id).map(node => {
    if (node.children) {
      return { ...node, children: deleteTreeNode(node.children, id) }
    }
    return node
  })
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      currentModel: 'Gemini 3.1 Pro (High)',
      setCurrentModel: (model) => set({ currentModel: model }),

      scriptTree: initialScriptTree,
      setScriptTree: (tree) => set({ scriptTree: tree }),
      isEditingLocked: true,
      setEditingLocked: (locked) => set({ isEditingLocked: locked }),
      clipboardNode: null,
      setClipboardNode: (node) => set({ clipboardNode: node }),
      
      addNode: (parentId, newNode) => set((state) => {
        if (!parentId) {
          return { scriptTree: [...state.scriptTree, newNode] }
        }
        return { scriptTree: updateTreeNodes(state.scriptTree, parentId, newNode) }
      }),
      deleteNode: (id) => set((state) => ({
        scriptTree: deleteTreeNode(state.scriptTree, id)
      })),

      financeData: {
        accounts: [
          { id: 'cash', name: '現金', balance: 10000 },
          { id: 'bankA', name: '口座A', balance: 25000 },
          { id: 'bankB', name: '口座B', balance: 5000 },
        ],
        transactions: [],
        targetAmount: 55000,
      },
      updateAccountBalance: (id, balance) => set((state) => ({
        financeData: {
          ...state.financeData,
          accounts: state.financeData.accounts.map(acc => 
            acc.id === id ? { ...acc, balance } : acc
          )
        }
      })),
      addTransaction: (transaction) => set((state) => ({
        financeData: {
          ...state.financeData,
          transactions: [
            { ...transaction, id: Math.random().toString(36).substr(2, 9) },
            ...state.financeData.transactions
          ]
        }
      }))
    }),
    {
      name: 'personal-ai-hub-storage',
    }
  )
)
