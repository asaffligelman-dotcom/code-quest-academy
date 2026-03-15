import { useState, useEffect, useCallback, useRef } from 'react'

// ─── Storage helpers ───────────────────────────────────────────────────────────
const storage = {
  get: (key) => {
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : null
    } catch { return null }
  },
  set: (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)) } catch {}
  },
}

// ─── Game Data ─────────────────────────────────────────────────────────────────
const WORLDS = [
  {
    id: 'sequences',
    name: 'Sequence Swamp',
    emoji: '🌿',
    color: 'from-green-900 to-emerald-800',
    accent: '#00d4aa',
    description: 'Learn to give instructions in order!',
    unlocked: true,
    levels: [
      {
        id: 1,
        title: 'Wake Up, Robot!',
        story: 'Byte the robot is sleepy! Help him get ready for school by putting the steps in the right order.',
        goal: 'Get Byte ready for school',
        goalEmoji: '🎒',
        availableBlocks: [
          { id: 'a', text: '😴 Wake up', color: 'bg-blue-500' },
          { id: 'b', text: '🪥 Brush teeth', color: 'bg-cyan-500' },
          { id: 'c', text: '👕 Get dressed', color: 'bg-purple-500' },
          { id: 'd', text: '🥣 Eat breakfast', color: 'bg-orange-500' },
          { id: 'e', text: '🎒 Pack bag', color: 'bg-green-500' },
        ],
        solution: ['a', 'b', 'c', 'd', 'e'],
        hint: 'Think about what you do first thing in the morning!',
        maxBlocks: 5,
      },
      {
        id: 2,
        title: 'Plant a Seed',
        story: 'Help Byte grow a flower by doing each step at the right time.',
        goal: 'Grow a beautiful flower',
        goalEmoji: '🌸',
        availableBlocks: [
          { id: 'a', text: '🕳️ Dig hole', color: 'bg-amber-700' },
          { id: 'b', text: '🌱 Plant seed', color: 'bg-green-600' },
          { id: 'c', text: '🌍 Cover with soil', color: 'bg-amber-600' },
          { id: 'd', text: '💧 Water plant', color: 'bg-blue-500' },
          { id: 'e', text: '☀️ Give sunlight', color: 'bg-yellow-500' },
          { id: 'f', text: '🌸 Watch it bloom', color: 'bg-pink-500' },
        ],
        solution: ['a', 'b', 'c', 'd', 'e', 'f'],
        hint: 'You need to dig before you can plant!',
        maxBlocks: 6,
      },
      {
        id: 3,
        title: 'Bake a Cake',
        story: "Byte's friend has a birthday! Help bake the perfect cake.",
        goal: 'Bake a birthday cake',
        goalEmoji: '🎂',
        availableBlocks: [
          { id: 'a', text: '📋 Get recipe', color: 'bg-yellow-600' },
          { id: 'b', text: '🥚 Get ingredients', color: 'bg-orange-400' },
          { id: 'c', text: '🥣 Mix batter', color: 'bg-amber-500' },
          { id: 'd', text: '🫙 Pour in pan', color: 'bg-gray-500' },
          { id: 'e', text: '🔥 Bake in oven', color: 'bg-red-500' },
          { id: 'f', text: '❄️ Let it cool', color: 'bg-blue-400' },
          { id: 'g', text: '🍰 Add frosting', color: 'bg-pink-400' },
        ],
        solution: ['a', 'b', 'c', 'd', 'e', 'f', 'g'],
        hint: 'Always read the recipe before you start!',
        maxBlocks: 7,
      },
    ],
  },
  {
    id: 'loops',
    name: 'Loop Lagoon',
    emoji: '🌊',
    color: 'from-blue-900 to-cyan-800',
    accent: '#00b4d8',
    description: 'Repeat actions to save time!',
    unlocked: false,
    levels: [
      {
        id: 4,
        title: 'Counting Stars',
        story: 'Byte needs to count stars! Instead of writing "count star" 5 times, use a loop!',
        goal: 'Count 5 stars with a loop',
        goalEmoji: '⭐',
        availableBlocks: [
          { id: 'a', text: '🔁 REPEAT 5 times:', color: 'bg-indigo-500', isLoop: true },
          { id: 'b', text: '  ⭐ Count a star', color: 'bg-yellow-500', indent: true },
          { id: 'c', text: '🔚 END REPEAT', color: 'bg-indigo-700' },
          { id: 'd', text: '⭐ Count a star', color: 'bg-yellow-500' },
          { id: 'e', text: '🔁 REPEAT 3 times:', color: 'bg-indigo-500', isLoop: true },
        ],
        solution: ['a', 'b', 'c'],
        hint: 'A loop does the same thing many times. Find REPEAT 5 times!',
        maxBlocks: 3,
      },
      {
        id: 5,
        title: 'Jumping Robot',
        story: 'Byte loves to jump! He wants to jump 4 times in a row.',
        goal: 'Make Byte jump 4 times',
        goalEmoji: '🦘',
        availableBlocks: [
          { id: 'a', text: '🔁 REPEAT 4 times:', color: 'bg-indigo-500', isLoop: true },
          { id: 'b', text: '  🦘 Jump!', color: 'bg-green-500', indent: true },
          { id: 'c', text: '🔚 END REPEAT', color: 'bg-indigo-700' },
          { id: 'd', text: '🔁 REPEAT 2 times:', color: 'bg-indigo-500', isLoop: true },
          { id: 'e', text: '  🏃 Run!', color: 'bg-orange-500', indent: true },
        ],
        solution: ['a', 'b', 'c'],
        hint: 'Pick the loop that repeats 4 times, then the jump action!',
        maxBlocks: 3,
      },
      {
        id: 6,
        title: 'Paint the Fence',
        story: 'Byte needs to paint 6 fence panels. Each panel needs two coats!',
        goal: 'Paint 6 fence panels (2 coats each)',
        goalEmoji: '🎨',
        availableBlocks: [
          { id: 'a', text: '🔁 REPEAT 6 times:', color: 'bg-indigo-500', isLoop: true },
          { id: 'b', text: '  🖌️ First coat', color: 'bg-yellow-400', indent: true },
          { id: 'c', text: '  🎨 Second coat', color: 'bg-orange-400', indent: true },
          { id: 'd', text: '🔚 END REPEAT', color: 'bg-indigo-700' },
          { id: 'e', text: '🔁 REPEAT 2 times:', color: 'bg-indigo-500', isLoop: true },
          { id: 'f', text: '  🏠 Paint house', color: 'bg-red-500', indent: true },
        ],
        solution: ['a', 'b', 'c', 'd'],
        hint: 'The loop should run 6 times, and inside do both coats!',
        maxBlocks: 4,
      },
    ],
  },
  {
    id: 'conditionals',
    name: 'IF Island',
    emoji: '🏝️',
    color: 'from-orange-900 to-amber-800',
    accent: '#ffd700',
    description: 'Make decisions with IF statements!',
    unlocked: false,
    levels: [
      {
        id: 7,
        title: 'Rainy Day Robot',
        story: "Byte needs to know what to wear! IF it's raining, bring an umbrella.",
        goal: 'Help Byte decide what to wear',
        goalEmoji: '☂️',
        availableBlocks: [
          { id: 'a', text: '🌧️ IF it is raining:', color: 'bg-blue-600', isIf: true },
          { id: 'b', text: '  ☂️ Take umbrella', color: 'bg-cyan-500', indent: true },
          { id: 'c', text: '🔆 ELSE:', color: 'bg-orange-500' },
          { id: 'd', text: '  😎 Wear sunglasses', color: 'bg-yellow-500', indent: true },
          { id: 'e', text: '🔚 END IF', color: 'bg-blue-800' },
          { id: 'f', text: '  🎩 Wear a hat', color: 'bg-purple-500', indent: true },
        ],
        solution: ['a', 'b', 'c', 'd', 'e'],
        hint: 'IF rain → umbrella, ELSE → sunglasses. Then END IF!',
        maxBlocks: 5,
      },
      {
        id: 8,
        title: 'Hungry or Full?',
        story: "Byte has a tummy sensor! IF he's hungry, eat a snack. Otherwise, play!",
        goal: 'Program Byte\'s lunch break',
        goalEmoji: '🍎',
        availableBlocks: [
          { id: 'a', text: '🤔 IF hungry:', color: 'bg-green-600', isIf: true },
          { id: 'b', text: '  🍎 Eat a snack', color: 'bg-red-400', indent: true },
          { id: 'c', text: '🔆 ELSE:', color: 'bg-orange-500' },
          { id: 'd', text: '  🎮 Play a game', color: 'bg-purple-500', indent: true },
          { id: 'e', text: '🔚 END IF', color: 'bg-green-800' },
          { id: 'f', text: '  💤 Take a nap', color: 'bg-blue-400', indent: true },
        ],
        solution: ['a', 'b', 'c', 'd', 'e'],
        hint: 'IF hungry → eat, ELSE → play!',
        maxBlocks: 5,
      },
      {
        id: 9,
        title: 'Treasure Hunt',
        story: "Byte finds a treasure chest! IF it's unlocked, open it. IF it's locked, find the key first!",
        goal: 'Open the treasure chest',
        goalEmoji: '💰',
        availableBlocks: [
          { id: 'a', text: '🔓 IF chest unlocked:', color: 'bg-yellow-600', isIf: true },
          { id: 'b', text: '  💰 Open chest', color: 'bg-yellow-400', indent: true },
          { id: 'c', text: '🔆 ELSE:', color: 'bg-orange-500' },
          { id: 'd', text: '  🗝️ Find the key', color: 'bg-gray-400', indent: true },
          { id: 'e', text: '  🔑 Unlock chest', color: 'bg-amber-500', indent: true },
          { id: 'f', text: '  💰 Open chest', color: 'bg-yellow-400', indent: true },
          { id: 'g', text: '🔚 END IF', color: 'bg-yellow-800' },
        ],
        solution: ['a', 'b', 'c', 'd', 'e', 'f', 'g'],
        hint: 'You need to handle both cases: unlocked AND locked!',
        maxBlocks: 7,
      },
    ],
  },
  {
    id: 'functions',
    name: 'Function Forest',
    emoji: '🌲',
    color: 'from-purple-900 to-violet-800',
    accent: '#c77dff',
    description: 'Create your own reusable commands!',
    unlocked: false,
    levels: [
      {
        id: 10,
        title: 'Make a Dance Move',
        story: 'Byte loves dancing! Create a FUNCTION called "dance_move" so he can use it anytime!',
        goal: 'Define and use a dance function',
        goalEmoji: '💃',
        availableBlocks: [
          { id: 'a', text: '📦 DEFINE dance_move:', color: 'bg-purple-600', isFunc: true },
          { id: 'b', text: '  👐 Wave arms', color: 'bg-pink-500', indent: true },
          { id: 'c', text: '  🦵 Kick legs', color: 'bg-pink-400', indent: true },
          { id: 'd', text: '  🌀 Spin around', color: 'bg-pink-600', indent: true },
          { id: 'e', text: '🔚 END DEFINE', color: 'bg-purple-800' },
          { id: 'f', text: '▶️ CALL dance_move', color: 'bg-green-500' },
          { id: 'g', text: '▶️ CALL dance_move', color: 'bg-green-500' },
          { id: 'h', text: '  🎵 Sing a song', color: 'bg-blue-400', indent: true },
        ],
        solution: ['a', 'b', 'c', 'd', 'e', 'f', 'g'],
        hint: 'First DEFINE the function, then CALL it twice!',
        maxBlocks: 7,
      },
      {
        id: 11,
        title: 'Greet Everyone',
        story: 'Byte meets 3 friends. Create a "greet" function to say hello to each one!',
        goal: 'Greet all 3 friends',
        goalEmoji: '👋',
        availableBlocks: [
          { id: 'a', text: '📦 DEFINE greet:', color: 'bg-purple-600', isFunc: true },
          { id: 'b', text: '  😊 Smile', color: 'bg-yellow-400', indent: true },
          { id: 'c', text: '  👋 Wave hello', color: 'bg-orange-400', indent: true },
          { id: 'd', text: '  💬 Say hi!', color: 'bg-green-400', indent: true },
          { id: 'e', text: '🔚 END DEFINE', color: 'bg-purple-800' },
          { id: 'f', text: '▶️ CALL greet', color: 'bg-green-500' },
          { id: 'g', text: '▶️ CALL greet', color: 'bg-green-500' },
          { id: 'i', text: '▶️ CALL greet', color: 'bg-green-500' },
          { id: 'h', text: '  🤸 Do a backflip', color: 'bg-red-400', indent: true },
        ],
        solution: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'i'],
        hint: 'Define the function once, then call it 3 times — one for each friend!',
        maxBlocks: 8,
      },
      {
        id: 12,
        title: 'Morning Routine',
        story: "Create two functions: 'wake_up' and 'get_ready'. Then call them both to start Byte's day!",
        goal: 'Create and use 2 functions',
        goalEmoji: '🌅',
        availableBlocks: [
          { id: 'a', text: '📦 DEFINE wake_up:', color: 'bg-purple-600', isFunc: true },
          { id: 'b', text: '  ⏰ Turn off alarm', color: 'bg-red-400', indent: true },
          { id: 'c', text: '  🧸 Put down teddy', color: 'bg-amber-400', indent: true },
          { id: 'd', text: '🔚 END DEFINE', color: 'bg-purple-800' },
          { id: 'e', text: '📦 DEFINE get_ready:', color: 'bg-violet-600', isFunc: true },
          { id: 'f', text: '  🪥 Brush teeth', color: 'bg-cyan-400', indent: true },
          { id: 'g', text: '  👕 Get dressed', color: 'bg-blue-400', indent: true },
          { id: 'h', text: '🔚 END DEFINE', color: 'bg-violet-800' },
          { id: 'i', text: '▶️ CALL wake_up', color: 'bg-green-500' },
          { id: 'j', text: '▶️ CALL get_ready', color: 'bg-emerald-500' },
        ],
        solution: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'],
        hint: 'Define BOTH functions first, then call them in order!',
        maxBlocks: 10,
      },
    ],
  },
]

// ─── Confetti Component ────────────────────────────────────────────────────────
function Confetti({ active }) {
  const [pieces, setPieces] = useState([])

  useEffect(() => {
    if (!active) return
    const colors = ['#ffd700', '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#ff9ff3', '#54a0ff']
    const newPieces = Array.from({ length: 30 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      color: colors[Math.floor(Math.random() * colors.length)],
      delay: Math.random() * 0.5,
      size: 8 + Math.random() * 12,
      rotate: Math.random() > 0.5 ? 'rotate-45' : 'rounded-full',
    }))
    setPieces(newPieces)
    const timer = setTimeout(() => setPieces([]), 2500)
    return () => clearTimeout(timer)
  }, [active])

  return (
    <>
      {pieces.map(p => (
        <div
          key={p.id}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${1.2 + Math.random() * 0.8}s`,
            borderRadius: Math.random() > 0.5 ? '50%' : '2px',
          }}
        />
      ))}
    </>
  )
}

// ─── Star Rating Component ─────────────────────────────────────────────────────
function StarRating({ stars, size = 'md' }) {
  const sizeClass = size === 'lg' ? 'text-4xl' : size === 'sm' ? 'text-xl' : 'text-2xl'
  return (
    <div className="flex gap-1">
      {[1, 2, 3].map(i => (
        <span
          key={i}
          className={`${sizeClass} ${i <= stars ? 'star-animate' : 'opacity-20'}`}
          style={{ animationDelay: `${(i - 1) * 0.15}s` }}
        >
          ⭐
        </span>
      ))}
    </div>
  )
}

// ─── Robot Component ───────────────────────────────────────────────────────────
function Robot({ mood = 'idle', size = 'md' }) {
  const sizeClass = size === 'lg' ? 'text-8xl' : size === 'sm' ? 'text-4xl' : 'text-6xl'
  const moodClass = mood === 'happy' ? 'robot-happy' : mood === 'sad' ? 'robot-sad' : 'robot-idle'
  const emojis = { idle: '🤖', happy: '🎉', sad: '😢', thinking: '🤔' }
  return (
    <div className={`${sizeClass} ${moodClass} select-none`}>
      {emojis[mood] || '🤖'}
    </div>
  )
}

// ─── Code Block Component ──────────────────────────────────────────────────────
function CodeBlock({ block, onClick, index, isPlaced = false, onRemove }) {
  return (
    <div
      className={`code-block ${isPlaced ? 'placed' : ''} ${block.indent ? 'ml-6' : ''} flex items-center gap-2 px-4 py-3 rounded-xl text-white font-body font-bold text-sm tap-target cursor-pointer select-none ${block.color} ${isPlaced ? 'glow-blue opacity-90' : 'hover:opacity-90 active:scale-95'}`}
      style={{ minHeight: 48 }}
      onClick={() => isPlaced ? onRemove(index) : onClick(block)}
    >
      <span className="flex-1">{block.text}</span>
      {isPlaced && (
        <span className="text-white/60 text-xs ml-1">✕</span>
      )}
    </div>
  )
}

// ─── Level Screen ──────────────────────────────────────────────────────────────
function LevelScreen({ level, world, onComplete, onBack }) {
  const [placedBlocks, setPlacedBlocks] = useState([])
  const [robotMood, setRobotMood] = useState('thinking')
  const [result, setResult] = useState(null) // null | 'success' | 'error'
  const [showHint, setShowHint] = useState(false)
  const [hintsUsed, setHintsUsed] = useState(0)
  const [shake, setShake] = useState(false)
  const [confetti, setConfetti] = useState(false)

  const addBlock = useCallback((block) => {
    if (placedBlocks.length >= level.maxBlocks) return
    setPlacedBlocks(prev => [...prev, block])
    setResult(null)
  }, [placedBlocks.length, level.maxBlocks])

  const removeBlock = useCallback((index) => {
    setPlacedBlocks(prev => prev.filter((_, i) => i !== index))
    setResult(null)
  }, [])

  const checkSolution = useCallback(() => {
    const placed = placedBlocks.map(b => b.id)
    const isCorrect = placed.length === level.solution.length &&
      placed.every((id, i) => id === level.solution[i])

    if (isCorrect) {
      setResult('success')
      setRobotMood('happy')
      setConfetti(true)
      setTimeout(() => setConfetti(false), 3000)
    } else {
      setResult('error')
      setRobotMood('sad')
      setShake(true)
      setTimeout(() => { setShake(false); setRobotMood('thinking') }, 600)
    }
  }, [placedBlocks, level.solution])

  const clearBlocks = () => {
    setPlacedBlocks([])
    setResult(null)
    setRobotMood('thinking')
  }

  const getHint = () => {
    setShowHint(true)
    setHintsUsed(h => h + 1)
  }

  const stars = result === 'success'
    ? hintsUsed === 0 ? 3 : hintsUsed === 1 ? 2 : 1
    : 0

  const availableBlocks = level.availableBlocks.filter(b =>
    !placedBlocks.some(p => p.id === b.id) || ['f', 'g', 'i'].includes(b.id) && level.solution.filter(s => s === b.id).length > placedBlocks.filter(p => p.id === b.id).length
  )

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)' }}>
      <Confetti active={confetti} />

      {/* Header */}
      <div className="flex items-center justify-between p-4 safe-top">
        <button
          onClick={onBack}
          className="tap-target flex items-center gap-2 text-white/70 hover:text-white font-body font-bold text-sm px-3 py-2 rounded-xl bg-white/10 active:bg-white/20 transition-all"
        >
          ← Back
        </button>
        <div className="text-center">
          <div className="text-white/60 font-body text-xs">{world.emoji} {world.name}</div>
          <div className="text-white font-game text-lg">{level.title}</div>
        </div>
        <button
          onClick={getHint}
          className="tap-target flex items-center gap-1 text-yellow-400 font-body font-bold text-sm px-3 py-2 rounded-xl bg-yellow-400/10 active:bg-yellow-400/20 transition-all"
        >
          💡 Hint
        </button>
      </div>

      {/* Story & Robot */}
      <div className="flex items-center gap-4 px-4 pb-2">
        <div className={`${shake ? 'animate-shake' : ''} flex-shrink-0`}>
          <Robot mood={robotMood} size="md" />
        </div>
        <div className="card-glass rounded-2xl p-3 flex-1">
          <p className="text-white/90 font-body text-sm leading-relaxed">{level.story}</p>
          {showHint && (
            <div className="mt-2 pt-2 border-t border-white/10">
              <p className="text-yellow-400 font-body text-xs">💡 {level.hint}</p>
            </div>
          )}
        </div>
      </div>

      {/* Goal */}
      <div className="px-4 pb-2">
        <div className="flex items-center gap-2 text-sm font-body text-white/60">
          <span>Goal: {level.goalEmoji} {level.goal}</span>
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row gap-3 px-4 pb-4 min-h-0">
        {/* Available Blocks */}
        <div className="flex-1 flex flex-col min-h-0">
          <div className="text-white/60 font-body text-xs uppercase tracking-wide mb-2">📦 Code Blocks — tap to add</div>
          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {availableBlocks.map(block => (
              <CodeBlock key={block.id} block={block} onClick={addBlock} />
            ))}
            {availableBlocks.length === 0 && (
              <div className="text-white/30 font-body text-sm text-center py-4">All blocks used!</div>
            )}
          </div>
        </div>

        {/* Program / Solution area */}
        <div className="flex-1 flex flex-col min-h-0">
          <div className="text-white/60 font-body text-xs uppercase tracking-wide mb-2">
            💻 Your Program ({placedBlocks.length}/{level.maxBlocks})
          </div>
          <div className="flex-1 overflow-y-auto space-y-2 pr-1 min-h-24 card-glass rounded-2xl p-3">
            {placedBlocks.length === 0 && (
              <div className="text-white/20 font-body text-sm text-center py-6">
                Tap code blocks to add them here!
              </div>
            )}
            {placedBlocks.map((block, i) => (
              <CodeBlock key={`${block.id}-${i}`} block={block} isPlaced onRemove={removeBlock} index={i} />
            ))}
          </div>

          {/* Result message */}
          {result === 'success' && (
            <div className="mt-2 p-3 bg-green-500/20 border border-green-500/40 rounded-xl">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🎉</span>
                <div>
                  <div className="text-green-400 font-game text-lg">Amazing!</div>
                  <StarRating stars={stars} size="sm" />
                </div>
              </div>
            </div>
          )}
          {result === 'error' && (
            <div className="mt-2 p-3 bg-red-500/20 border border-red-500/40 rounded-xl">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🤔</span>
                <div className="text-red-300 font-body text-sm">Not quite right! Check the order and try again.</div>
              </div>
            </div>
          )}

          {/* Buttons */}
          <div className="flex gap-2 mt-3">
            <button
              onClick={clearBlocks}
              className="flex-1 tap-target py-3 rounded-xl font-body font-bold text-sm bg-white/10 text-white/70 hover:bg-white/15 active:bg-white/20 transition-all btn-press"
            >
              🗑️ Clear
            </button>
            {result === 'success' ? (
              <button
                onClick={() => onComplete(stars)}
                className="flex-2 flex-grow tap-target py-3 rounded-xl font-game text-base bg-gradient-to-r from-green-500 to-emerald-400 text-white glow-green active:scale-95 transition-all btn-press"
              >
                Next Level! →
              </button>
            ) : (
              <button
                onClick={checkSolution}
                className="flex-2 flex-grow tap-target py-3 rounded-xl font-game text-base bg-gradient-to-r from-blue-500 to-cyan-400 text-white glow-blue active:scale-95 transition-all btn-press"
                disabled={placedBlocks.length === 0}
              >
                ▶️ Run Code!
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── World Map Screen ──────────────────────────────────────────────────────────
function WorldMapScreen({ world, progress, onSelectLevel, onBack }) {
  return (
    <div className={`min-h-screen flex flex-col bg-gradient-to-br ${world.color}`}>
      <div className="stars-bg absolute inset-0 pointer-events-none opacity-30" />

      {/* Header */}
      <div className="relative flex items-center gap-3 p-4 safe-top">
        <button
          onClick={onBack}
          className="tap-target flex items-center gap-2 text-white/70 hover:text-white font-body font-bold text-sm px-3 py-2 rounded-xl bg-white/10 active:bg-white/20"
        >
          ← Back
        </button>
        <div>
          <div className="text-4xl">{world.emoji}</div>
        </div>
        <div>
          <div className="text-white font-game text-2xl">{world.name}</div>
          <div className="text-white/60 font-body text-sm">{world.description}</div>
        </div>
      </div>

      {/* Levels */}
      <div className="relative flex-1 p-4 space-y-4">
        {world.levels.map((level, i) => {
          const levelProgress = progress[level.id] || { stars: 0, completed: false }
          const isLocked = i > 0 && !(progress[world.levels[i - 1].id]?.completed)
          return (
            <button
              key={level.id}
              onClick={() => !isLocked && onSelectLevel(level)}
              disabled={isLocked}
              className={`w-full tap-target p-4 rounded-2xl text-left transition-all btn-press ${isLocked
                ? 'bg-white/5 border border-white/10 opacity-50 cursor-not-allowed'
                : 'card-glass hover:bg-white/10 active:scale-98 border border-white/20'}`}
            >
              <div className="flex items-center gap-3">
                <div className="text-3xl">{isLocked ? '🔒' : level.goalEmoji}</div>
                <div className="flex-1">
                  <div className="text-white font-game text-lg">
                    Level {i + 1}: {level.title}
                  </div>
                  {!isLocked && (
                    <div className="text-white/60 font-body text-xs mt-0.5 line-clamp-1">{level.story}</div>
                  )}
                </div>
                {levelProgress.completed && (
                  <StarRating stars={levelProgress.stars} size="sm" />
                )}
                {!isLocked && !levelProgress.completed && (
                  <span className="text-white/40 text-xl">→</span>
                )}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

// ─── Home Screen ───────────────────────────────────────────────────────────────
function HomeScreen({ progress, onSelectWorld, onReset }) {
  const totalStars = Object.values(progress).reduce((acc, p) => acc + (p.stars || 0), 0)
  const totalLevels = WORLDS.reduce((acc, w) => acc + w.levels.length, 0)
  const completedLevels = Object.values(progress).filter(p => p.completed).length

  const unlockedWorlds = WORLDS.map((world, i) => {
    if (i === 0) return { ...world, unlocked: true }
    const prevWorld = WORLDS[i - 1]
    const prevWorldDone = prevWorld.levels.every(l => progress[l.id]?.completed)
    return { ...world, unlocked: prevWorldDone }
  })

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 60%, #0f3460 100%)' }}>
      <div className="stars-bg absolute inset-0 pointer-events-none" />

      {/* Header */}
      <div className="relative text-center pt-8 pb-4 px-4 safe-top">
        <div className="robot-idle inline-block text-7xl mb-2">🤖</div>
        <h1 className="text-white font-game text-4xl text-glow" style={{ color: '#ffd700' }}>
          Code Quest
        </h1>
        <h2 className="text-white/60 font-game text-xl">Academy</h2>

        {/* Progress stats */}
        <div className="flex justify-center gap-6 mt-4">
          <div className="text-center">
            <div className="text-yellow-400 font-game text-2xl">⭐ {totalStars}</div>
            <div className="text-white/40 font-body text-xs">Stars</div>
          </div>
          <div className="text-center">
            <div className="text-cyan-400 font-game text-2xl">🏆 {completedLevels}</div>
            <div className="text-white/40 font-body text-xs">Levels Done</div>
          </div>
          <div className="text-center">
            <div className="text-green-400 font-game text-2xl">📚 {totalLevels}</div>
            <div className="text-white/40 font-body text-xs">Total Levels</div>
          </div>
        </div>
      </div>

      {/* World Cards */}
      <div className="relative flex-1 px-4 pb-6 space-y-3 overflow-y-auto">
        <h3 className="text-white/50 font-body text-xs uppercase tracking-widest text-center mb-4">Choose a World</h3>

        {unlockedWorlds.map((world) => {
          const worldProgress = world.levels.filter(l => progress[l.id]?.completed).length
          const worldStars = world.levels.reduce((acc, l) => acc + (progress[l.id]?.stars || 0), 0)
          const maxStars = world.levels.length * 3

          return (
            <button
              key={world.id}
              onClick={() => world.unlocked && onSelectWorld(world)}
              disabled={!world.unlocked}
              className={`w-full tap-target rounded-2xl overflow-hidden transition-all btn-press ${world.unlocked
                ? 'active:scale-98 hover:brightness-110'
                : 'opacity-40 cursor-not-allowed'}`}
            >
              <div className={`bg-gradient-to-r ${world.color} p-4 border border-white/10`}>
                <div className="flex items-center gap-4">
                  <div className="text-5xl">{world.unlocked ? world.emoji : '🔒'}</div>
                  <div className="flex-1 text-left">
                    <div className="text-white font-game text-xl">{world.name}</div>
                    <div className="text-white/70 font-body text-sm">{world.description}</div>
                    {world.unlocked && (
                      <div className="flex items-center gap-2 mt-1">
                        <div className="h-2 flex-1 bg-black/30 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${(worldProgress / world.levels.length) * 100}%`,
                              background: world.accent,
                            }}
                          />
                        </div>
                        <span className="text-white/50 font-body text-xs">{worldProgress}/{world.levels.length}</span>
                        <span className="text-yellow-400 font-body text-xs">⭐{worldStars}/{maxStars}</span>
                      </div>
                    )}
                    {!world.unlocked && (
                      <div className="text-white/40 font-body text-xs mt-1">Complete the previous world to unlock!</div>
                    )}
                  </div>
                  {world.unlocked && <span className="text-white/40 text-2xl">→</span>}
                </div>
              </div>
            </button>
          )
        })}

        {/* Fun facts section */}
        <div className="mt-4 card-glass rounded-2xl p-4">
          <div className="text-white/50 font-body text-xs uppercase tracking-wide mb-2">🧠 Did you know?</div>
          <p className="text-white/70 font-body text-sm">
            Real programmers use sequences, loops, if-statements and functions every single day!
            You're learning the same skills used to make video games, apps and websites! 🚀
          </p>
        </div>

        {completedLevels > 0 && (
          <button
            onClick={() => {
              if (window.confirm('Reset all progress? This cannot be undone!')) onReset()
            }}
            className="w-full tap-target py-2 rounded-xl font-body text-xs text-white/20 hover:text-white/40 transition-all"
          >
            Reset Progress
          </button>
        )}
      </div>
    </div>
  )
}

// ─── Level Complete Screen ─────────────────────────────────────────────────────
function LevelCompleteScreen({ level, world, stars, nextLevel, onContinue, onRetry }) {
  const [confetti, setConfetti] = useState(true)
  useEffect(() => {
    const t = setTimeout(() => setConfetti(false), 3000)
    return () => clearTimeout(t)
  }, [])

  const messages = {
    3: ["🌟 Perfect! You're a coding genius!", "🏆 Flawless victory! Amazing!", "⚡ Three stars! You're unstoppable!"],
    2: ["🎉 Great job! Two stars!", "👏 Excellent work, coder!", "💪 Two stars — keep it up!"],
    1: ["✅ You did it! One star!", "🎯 Level cleared! Keep going!", "👍 Good effort! You completed it!"],
  }
  const msg = messages[stars][Math.floor(Math.random() * 3)]

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6"
      style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)' }}>
      <Confetti active={confetti} />

      <div className="text-center max-w-sm w-full">
        <div className="text-8xl mb-4 robot-happy">🤖</div>
        <h2 className="text-white font-game text-3xl mb-2">Level Complete!</h2>
        <p className="text-white/70 font-body text-lg mb-6">{msg}</p>

        <div className="flex justify-center gap-3 mb-8">
          {[1, 2, 3].map(i => (
            <div key={i} className={`text-5xl transition-all ${i <= stars ? 'star-animate' : 'opacity-20'}`}
              style={{ animationDelay: `${(i - 1) * 0.2}s` }}>
              ⭐
            </div>
          ))}
        </div>

        <div className="card-glass rounded-2xl p-4 mb-6">
          <div className="text-white/60 font-body text-sm">
            {stars === 3 && '💡 Tip: No hints needed — you\'re a natural!'}
            {stars === 2 && '💡 Tip: Try again without hints to earn 3 stars!'}
            {stars === 1 && '💡 Tip: Practice makes perfect — try again for more stars!'}
          </div>
        </div>

        <div className="space-y-3">
          {nextLevel && (
            <button
              onClick={onContinue}
              className="w-full tap-target py-4 rounded-2xl font-game text-xl bg-gradient-to-r from-green-500 to-emerald-400 text-white glow-green active:scale-95 transition-all btn-press"
            >
              Next Level → {nextLevel.goalEmoji}
            </button>
          )}
          <button
            onClick={onRetry}
            className="w-full tap-target py-3 rounded-2xl font-game text-lg card-glass text-white border border-white/20 active:scale-95 transition-all btn-press"
          >
            {nextLevel ? 'Play Again 🔄' : '🏠 World Map'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Main App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState('home') // home | worldmap | level | complete
  const [selectedWorld, setSelectedWorld] = useState(null)
  const [selectedLevel, setSelectedLevel] = useState(null)
  const [lastStars, setLastStars] = useState(0)
  const [progress, setProgress] = useState(() => storage.get('cqa_progress') || {})

  const saveProgress = (levelId, stars) => {
    setProgress(prev => {
      const existing = prev[levelId] || { stars: 0, completed: false }
      const updated = {
        ...prev,
        [levelId]: {
          completed: true,
          stars: Math.max(existing.stars, stars),
        },
      }
      storage.set('cqa_progress', updated)
      return updated
    })
  }

  const handleSelectWorld = (world) => {
    setSelectedWorld(world)
    setScreen('worldmap')
  }

  const handleSelectLevel = (level) => {
    setSelectedLevel(level)
    setScreen('level')
  }

  const handleLevelComplete = (stars) => {
    saveProgress(selectedLevel.id, stars)
    setLastStars(stars)
    setScreen('complete')
  }

  const getNextLevel = () => {
    if (!selectedWorld || !selectedLevel) return null
    const allLevels = WORLDS.flatMap(w => w.levels)
    const currentIdx = allLevels.findIndex(l => l.id === selectedLevel.id)
    return allLevels[currentIdx + 1] || null
  }

  const handleContinue = () => {
    const next = getNextLevel()
    if (!next) { setScreen('home'); return }
    // Find the world for the next level
    const nextWorld = WORLDS.find(w => w.levels.some(l => l.id === next.id))
    if (nextWorld && nextWorld.id !== selectedWorld.id) {
      setSelectedWorld(nextWorld)
    }
    setSelectedLevel(next)
    setScreen('level')
  }

  const handleRetry = () => {
    setScreen('level')
  }

  const handleReset = () => {
    storage.set('cqa_progress', {})
    setProgress({})
  }

  return (
    <div className="relative">
      {screen === 'home' && (
        <HomeScreen
          progress={progress}
          onSelectWorld={handleSelectWorld}
          onReset={handleReset}
        />
      )}
      {screen === 'worldmap' && selectedWorld && (
        <WorldMapScreen
          world={selectedWorld}
          progress={progress}
          onSelectLevel={handleSelectLevel}
          onBack={() => setScreen('home')}
        />
      )}
      {screen === 'level' && selectedLevel && selectedWorld && (
        <LevelScreen
          level={selectedLevel}
          world={selectedWorld}
          onComplete={handleLevelComplete}
          onBack={() => setScreen('worldmap')}
        />
      )}
      {screen === 'complete' && selectedLevel && selectedWorld && (
        <LevelCompleteScreen
          level={selectedLevel}
          world={selectedWorld}
          stars={lastStars}
          nextLevel={getNextLevel()}
          onContinue={handleContinue}
          onRetry={handleRetry}
        />
      )}
    </div>
  )
}
