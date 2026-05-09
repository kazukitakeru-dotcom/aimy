'use client'

import { useState } from 'react'
import { useStore } from '@/store/useStore'
import {
  Wallet, Target, TrendingUp, TrendingDown, Plus, X, Check,
  ArrowUpCircle, ArrowDownCircle, Edit3
} from 'lucide-react'

type Account = { id: string; name: string; balance: number }

// 円グラフ（SVG）
function CircleProgress({ percent, size = 120 }: { percent: number; size?: number }) {
  const radius = (size - 12) / 2
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (percent / 100) * circumference

  return (
    <svg width={size} height={size} className="rotate-[-90deg]">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke="rgba(255,255,255,0.06)"
        strokeWidth="10"
        fill="none"
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke="url(#progressGrad)"
        strokeWidth="10"
        fill="none"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={strokeDashoffset}
        className="transition-all duration-1000 ease-out"
      />
      <defs>
        <linearGradient id="progressGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#8b5cf6" />
        </linearGradient>
      </defs>
    </svg>
  )
}

// 残高編集モーダル
function EditBalanceModal({
  account,
  onClose,
}: {
  account: Account
  onClose: () => void
}) {
  const { updateAccountBalance } = useStore()
  const [value, setValue] = useState(String(account.balance))

  const handleSave = () => {
    const num = parseInt(value.replace(/,/g, ''), 10)
    if (!isNaN(num) && num >= 0) {
      updateAccountBalance(account.id, num)
      onClose()
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div
        className="w-full max-w-md bg-[#1a1a2e] border border-white/10 rounded-t-3xl p-6 pb-10 shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <h3 className="text-sm font-bold text-white mb-1">{account.name} の残高を更新</h3>
        <p className="text-xs text-gray-500 mb-4">現在: ¥{account.balance.toLocaleString()}</p>
        <div className="relative mb-4">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">¥</span>
          <input
            autoFocus
            type="number"
            value={value}
            onChange={e => setValue(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSave()}
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-8 pr-4 py-3 text-sm text-white outline-none focus:border-indigo-500 transition-colors"
          />
        </div>
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-3 rounded-xl bg-white/5 text-gray-400 text-sm font-semibold hover:bg-white/10 transition-colors">
            キャンセル
          </button>
          <button onClick={handleSave} className="flex-1 py-3 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-500 transition-colors">
            保存
          </button>
        </div>
      </div>
    </div>
  )
}

// 取引追加モーダル
function AddTransactionModal({ onClose }: { onClose: () => void }) {
  const { financeData, addTransaction, updateAccountBalance } = useStore()
  const [type, setType] = useState<'income' | 'expense'>('expense')
  const [amount, setAmount] = useState('')
  const [desc, setDesc] = useState('')
  const [accountId, setAccountId] = useState(financeData.accounts[0]?.id ?? '')

  const handleSave = () => {
    const num = parseInt(amount.replace(/,/g, ''), 10)
    if (isNaN(num) || num <= 0 || !desc.trim()) return

    const today = new Date().toISOString().slice(0, 10)
    addTransaction({ date: today, amount: num, type, description: desc.trim() })

    // 口座残高の反映
    const acc = financeData.accounts.find(a => a.id === accountId)
    if (acc) {
      const newBalance = type === 'income' ? acc.balance + num : Math.max(0, acc.balance - num)
      updateAccountBalance(accountId, newBalance)
    }
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div
        className="w-full max-w-md bg-[#1a1a2e] border border-white/10 rounded-t-3xl p-6 pb-10 shadow-2xl space-y-4"
        onClick={e => e.stopPropagation()}
      >
        <h3 className="text-sm font-bold text-white">取引を追加</h3>

        {/* 収入/支出 */}
        <div className="flex gap-2">
          {(['expense', 'income'] as const).map(t => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                type === t
                  ? t === 'expense'
                    ? 'bg-red-500/30 text-red-400 border border-red-500/40'
                    : 'bg-emerald-500/30 text-emerald-400 border border-emerald-500/40'
                  : 'bg-white/5 text-gray-500 hover:bg-white/10'
              }`}
            >
              {t === 'expense' ? <ArrowDownCircle className="w-4 h-4" /> : <ArrowUpCircle className="w-4 h-4" />}
              {t === 'expense' ? '支出' : '収入'}
            </button>
          ))}
        </div>

        {/* 金額 */}
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">¥</span>
          <input
            autoFocus
            type="number"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            placeholder="0"
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-8 pr-4 py-3 text-sm text-white placeholder-gray-600 outline-none focus:border-indigo-500 transition-colors"
          />
        </div>

        {/* 説明 */}
        <input
          type="text"
          value={desc}
          onChange={e => setDesc(e.target.value)}
          placeholder="メモ（例: コンビニ、給料など）"
          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 outline-none focus:border-indigo-500 transition-colors"
        />

        {/* 口座選択 */}
        <select
          value={accountId}
          onChange={e => setAccountId(e.target.value)}
          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-gray-300 outline-none focus:border-indigo-500 transition-colors"
        >
          {financeData.accounts.map(acc => (
            <option key={acc.id} value={acc.id} className="bg-[#1a1a2e] text-white">
              {acc.name} (¥{acc.balance.toLocaleString()})
            </option>
          ))}
        </select>

        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-3 rounded-xl bg-white/5 text-gray-400 text-sm font-semibold hover:bg-white/10 transition-colors">
            キャンセル
          </button>
          <button
            onClick={handleSave}
            disabled={!amount || !desc.trim()}
            className="flex-1 py-3 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-500 transition-colors disabled:opacity-40"
          >
            記録する
          </button>
        </div>
      </div>
    </div>
  )
}

export default function FinanceDashboard() {
  const { financeData } = useStore()
  const [editingAccount, setEditingAccount] = useState<Account | null>(null)
  const [showAddTx, setShowAddTx] = useState(false)

  const totalBalance = financeData.accounts.reduce((sum, acc) => sum + acc.balance, 0)
  const progressPercent = Math.min(100, Math.round((totalBalance / financeData.targetAmount) * 100))
  const remaining = Math.max(0, financeData.targetAmount - totalBalance)

  // 目標日は2026年9月30日
  const targetDate = new Date('2026-09-30')
  const today = new Date()
  const daysLeft = Math.ceil((targetDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))

  return (
    <div className="flex flex-col h-full bg-[#0d0d1a] overflow-y-auto">
      {editingAccount && (
        <EditBalanceModal account={editingAccount} onClose={() => setEditingAccount(null)} />
      )}
      {showAddTx && <AddTransactionModal onClose={() => setShowAddTx(false)} />}

      <div className="p-4 space-y-4">
        {/* 目標カード */}
        <div className="relative bg-gradient-to-br from-indigo-600/20 to-purple-600/10 border border-indigo-500/30 rounded-2xl p-5 overflow-hidden">
          <div className="absolute -right-8 -top-8 w-36 h-36 bg-indigo-500/10 rounded-full blur-2xl" />
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <Target className="w-4 h-4 text-indigo-400" />
                <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">9月末目標</span>
              </div>
              <p className="text-2xl font-black text-white">¥{financeData.targetAmount.toLocaleString()}</p>
              <div className="mt-3 flex items-center gap-4 text-xs text-gray-400">
                <span>残り <span className="text-white font-bold">¥{remaining.toLocaleString()}</span></span>
                <span>あと <span className="text-yellow-400 font-bold">{daysLeft}日</span></span>
              </div>
            </div>
            <div className="relative flex items-center justify-center">
              <CircleProgress percent={progressPercent} size={100} />
              <div className="absolute flex flex-col items-center">
                <span className="text-xl font-black text-white">{progressPercent}%</span>
                <span className="text-[10px] text-gray-400">達成</span>
              </div>
            </div>
          </div>

          {/* プログレスバー */}
          <div className="mt-4">
            <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
              <div
                className="h-2 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-1000"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="flex justify-between mt-1 text-[11px] text-gray-500">
              <span>¥{totalBalance.toLocaleString()}</span>
              <span>¥{financeData.targetAmount.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* 口座一覧 */}
        <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Wallet className="w-4 h-4 text-emerald-400" />
              <span className="text-sm font-bold text-white">資産内訳</span>
            </div>
          </div>
          <div className="divide-y divide-white/5">
            {financeData.accounts.map(acc => (
              <div
                key={acc.id}
                className="flex items-center justify-between px-4 py-3 hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 text-xs font-bold">
                    {acc.name.slice(0, 2)}
                  </div>
                  <span className="text-sm text-gray-300 font-medium">{acc.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-white">¥{acc.balance.toLocaleString()}</span>
                  <button
                    onClick={() => setEditingAccount(acc)}
                    className="p-1.5 hover:bg-white/10 rounded-lg text-gray-500 hover:text-indigo-400 transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
            <div className="flex items-center justify-between px-4 py-3 bg-white/5">
              <span className="text-sm font-bold text-gray-400">合計</span>
              <span className="text-lg font-black text-emerald-400">¥{totalBalance.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* 収支ログ */}
        <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-orange-400" />
              <span className="text-sm font-bold text-white">収支ログ</span>
            </div>
            <button
              onClick={() => setShowAddTx(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs font-bold text-white transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> 追加
            </button>
          </div>

          <div className="divide-y divide-white/5 max-h-64 overflow-y-auto">
            {financeData.transactions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-gray-600">
                <TrendingDown className="w-8 h-8 mb-2 opacity-40" />
                <p className="text-sm">記録がありません</p>
                <p className="text-xs mt-1">「追加」ボタンから収支を記録しましょう</p>
              </div>
            ) : (
              financeData.transactions.map(tx => (
                <div key={tx.id} className="flex items-center justify-between px-4 py-3 hover:bg-white/5 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                      tx.type === 'income' ? 'bg-emerald-500/10' : 'bg-red-500/10'
                    }`}>
                      {tx.type === 'income'
                        ? <ArrowUpCircle className="w-4 h-4 text-emerald-400" />
                        : <ArrowDownCircle className="w-4 h-4 text-red-400" />}
                    </div>
                    <div>
                      <p className="text-sm text-gray-200">{tx.description}</p>
                      <p className="text-[11px] text-gray-500">{tx.date}</p>
                    </div>
                  </div>
                  <span className={`text-sm font-bold ${tx.type === 'income' ? 'text-emerald-400' : 'text-red-400'}`}>
                    {tx.type === 'income' ? '+' : '-'}¥{tx.amount.toLocaleString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
