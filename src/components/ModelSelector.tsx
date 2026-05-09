'use client'

import { useStore, ModelType } from '@/store/useStore'
import { Cpu } from 'lucide-react'

const models: ModelType[] = [
  'Gemini 3.1 Pro (High)',
  'Gemini 3.1 Pro (Low)',
  'Gemini 3 Flash',
  'Claude Sonnet 4.6 (Thinking)',
  'Claude Opus 4.6 (Thinking)',
  'GPT-OSS 120B'
]

export default function ModelSelector() {
  const { currentModel, setCurrentModel } = useStore()

  return (
    <div className="flex items-center gap-2 p-3 bg-white/80 dark:bg-black/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 sticky top-0 z-50">
      <Cpu className="w-5 h-5 text-blue-500" />
      <div className="relative w-full">
        <select
          value={currentModel}
          onChange={(e) => setCurrentModel(e.target.value as ModelType)}
          className="w-full appearance-none bg-transparent text-sm font-semibold text-gray-800 dark:text-gray-200 py-1 pr-8 outline-none focus:ring-0 cursor-pointer"
        >
          {models.map(model => (
            <option key={model} value={model} className="text-black dark:text-white">
              {model}
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
          <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
            <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
          </svg>
        </div>
      </div>
    </div>
  )
}
