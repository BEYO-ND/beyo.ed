'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, Play, RotateCcw } from 'lucide-react'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import { Rabbit, Turtle, Trophy } from '@/components/illustrations/Characters'
import GeneratedArt from '@/components/illustrations/GeneratedArt'

const TOTAL_DISTANCE = 100
const TURTLE_SPEED = 1 // meters per second
const RABBIT_INITIAL_DISTANCE = 50
const RABBIT_INITIAL_TIME = 10

export default function RacePage() {
  const [isRunning, setIsRunning] = useState(false)
  const [isFinished, setIsFinished] = useState(false)
  const [rabbitPosition, setRabbitPosition] = useState(0)
  const [turtlePosition, setTurtlePosition] = useState(0)
  const [timeElapsed, setTimeElapsed] = useState(0)
  const [winner, setWinner] = useState<'rabbit' | 'turtle' | null>(null)
  const [phase, setPhase] = useState(0) // 0: initial, 1: first burst, 2: waiting, 3: second burst, etc.

  useEffect(() => {
    if (!isRunning || isFinished) return

    const interval = setInterval(() => {
      setTimeElapsed((prev) => prev + 0.1)

      // Turtle moves constantly
      setTurtlePosition((prev) => Math.min(prev + TURTLE_SPEED * 0.1, TOTAL_DISTANCE))

      // Rabbit movement logic
      let newRabbitPos = rabbitPosition

      if (timeElapsed < RABBIT_INITIAL_TIME) {
        // First burst: run 50m in 10 seconds
        newRabbitPos = (timeElapsed / RABBIT_INITIAL_TIME) * RABBIT_INITIAL_DISTANCE
      } else if (timeElapsed < RABBIT_INITIAL_TIME + 10) {
        // Wait for 10 seconds
        newRabbitPos = RABBIT_INITIAL_DISTANCE
      } else if (timeElapsed < RABBIT_INITIAL_TIME + 20) {
        // Run half of remaining (25m) in 10 seconds
        const elapsedInPhase = timeElapsed - (RABBIT_INITIAL_TIME + 10)
        newRabbitPos = RABBIT_INITIAL_DISTANCE + (elapsedInPhase / 10) * 25
      } else if (timeElapsed < RABBIT_INITIAL_TIME + 30) {
        // Wait for 10 seconds
        newRabbitPos = RABBIT_INITIAL_DISTANCE + 25
      } else if (timeElapsed < RABBIT_INITIAL_TIME + 40) {
        // Run half of remaining (12.5m) in 10 seconds
        const elapsedInPhase = timeElapsed - (RABBIT_INITIAL_TIME + 30)
        newRabbitPos = RABBIT_INITIAL_DISTANCE + 25 + (elapsedInPhase / 10) * 12.5
      } else if (timeElapsed < RABBIT_INITIAL_TIME + 50) {
        // Wait for 10 seconds
        newRabbitPos = RABBIT_INITIAL_DISTANCE + 25 + 12.5
      } else {
        // Run remaining distance
        const elapsedInPhase = timeElapsed - (RABBIT_INITIAL_TIME + 50)
        const remaining = TOTAL_DISTANCE - (RABBIT_INITIAL_DISTANCE + 25 + 12.5)
        newRabbitPos = RABBIT_INITIAL_DISTANCE + 25 + 12.5 + (elapsedInPhase / 10) * remaining
      }

      setRabbitPosition(Math.min(newRabbitPos, TOTAL_DISTANCE))

      // Check for winner
      if (turtlePosition >= TOTAL_DISTANCE && !winner) {
        setWinner('turtle')
        setIsFinished(true)
        setIsRunning(false)
      } else if (rabbitPosition >= TOTAL_DISTANCE && !winner) {
        setWinner('rabbit')
        setIsFinished(true)
        setIsRunning(false)
      }
    }, 100)

    return () => clearInterval(interval)
  }, [isRunning, isFinished, rabbitPosition, turtlePosition, timeElapsed, winner])

  const startRace = () => {
    setIsRunning(true)
    setIsFinished(false)
    setRabbitPosition(0)
    setTurtlePosition(0)
    setTimeElapsed(0)
    setWinner(null)
    setPhase(0)
  }

  const reset = () => {
    setIsRunning(false)
    setIsFinished(false)
    setRabbitPosition(0)
    setTurtlePosition(0)
    setTimeElapsed(0)
    setWinner(null)
    setPhase(0)
  }

  const getRabbitStatus = () => {
    if (timeElapsed < RABBIT_INITIAL_TIME) return 'Running fast!'
    if (timeElapsed < RABBIT_INITIAL_TIME + 10) return 'Resting...'
    if (timeElapsed < RABBIT_INITIAL_TIME + 20) return 'Running again!'
    if (timeElapsed < RABBIT_INITIAL_TIME + 30) return 'Resting...'
    if (timeElapsed < RABBIT_INITIAL_TIME + 40) return 'Running again!'
    if (timeElapsed < RABBIT_INITIAL_TIME + 50) return 'Resting...'
    return 'Final sprint!'
  }

  return (
    <div className="min-h-screen bg-white">
      <nav className="container mx-auto px-6 py-4 border-b-2 border-black">
        <Button variant="black" size="sm" href="/">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
      </nav>

      <main className="container mx-auto px-6 py-12">
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-center mb-12"
        >
          <div className="flex justify-center gap-8 mb-6">
            <Rabbit size={80} />
            <Turtle size={80} />
          </div>
          <h1 className="text-5xl font-display font-bold mb-4 text-black">
            Rabbit vs Turtle Race
          </h1>
          <p className="text-2xl text-gray-800">
            හාවායි ඉබ්බායි තරගය | Who will win?
          </p>
        </motion.div>

        <div className="max-w-5xl mx-auto">
          <Card variant="elevated" className="mb-6">
            <div className="flex justify-between items-center mb-6">
              <Badge variant="green" className="text-lg px-4 py-2">
                Distance: {TOTAL_DISTANCE}m
              </Badge>
              <Badge variant="red" className="text-lg px-4 py-2">
                Time: {timeElapsed.toFixed(1)}s
              </Badge>
            </div>

            <div className="space-y-8 mb-8">
              {/* Rabbit Track */}
              <div className="relative">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Rabbit size={40} />
                    <span className="font-bold text-lg">Rabbit</span>
                  </div>
                  <Badge variant="red">{getRabbitStatus()}</Badge>
                </div>
                <div className="h-16 bg-gray-100 border-2 border-black rounded-xl relative overflow-hidden">
                  <GeneratedArt className="absolute inset-0 w-full h-full" />
                  <motion.div
                    className="absolute top-1/2 -translate-y-1/2 z-10"
                    initial={{ left: '0%' }}
                    animate={{ left: `${(rabbitPosition / TOTAL_DISTANCE) * 100}%` }}
                    transition={{ duration: 0.1 }}
                  >
                    <Rabbit size={40} />
                  </motion.div>
                  <div className="absolute bottom-2 right-2 text-sm font-bold text-black">
                    {rabbitPosition.toFixed(1)}m
                  </div>
                </div>
              </div>

              {/* Turtle Track */}
              <div className="relative">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Turtle size={40} />
                    <span className="font-bold text-lg">Turtle</span>
                  </div>
                  <Badge variant="green">Steady pace</Badge>
                </div>
                <div className="h-16 bg-gray-100 border-2 border-black rounded-xl relative overflow-hidden">
                  <GeneratedArt className="absolute inset-0 w-full h-full" />
                  <motion.div
                    className="absolute top-1/2 -translate-y-1/2 z-10"
                    initial={{ left: '0%' }}
                    animate={{ left: `${(turtlePosition / TOTAL_DISTANCE) * 100}%` }}
                    transition={{ duration: 0.1 }}
                  >
                    <Turtle size={40} />
                  </motion.div>
                  <div className="absolute bottom-2 right-2 text-sm font-bold text-black">
                    {turtlePosition.toFixed(1)}m
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              {!isRunning && !isFinished ? (
                <Button variant="green" size="lg" onClick={startRace} className="flex-1">
                  <Play className="w-5 h-5 mr-2" />
                  Start Race
                </Button>
              ) : isRunning ? (
                <Button variant="black" size="lg" onClick={reset} className="flex-1">
                  <RotateCcw className="w-5 h-5 mr-2" />
                  Reset
                </Button>
              ) : (
                <Button variant="red" size="lg" onClick={startRace} className="flex-1">
                  <Play className="w-5 h-5 mr-2" />
                  Race Again
                </Button>
              )}
            </div>
          </Card>

          <AnimatePresence>
            {isFinished && winner && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <Card variant="elevated" className="text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="mb-4 flex justify-center"
                  >
                    {winner === 'rabbit' ? <Rabbit size={120} /> : <Turtle size={120} />}
                  </motion.div>
                  <h2 className="text-4xl font-display font-bold mb-4">
                    {winner === 'rabbit' ? 'Rabbit Wins!' : 'Turtle Wins!'}
                  </h2>
                  <p className="text-xl text-gray-800 mb-6">
                    {winner === 'rabbit'
                      ? 'Even with all the resting, the rabbit finished first!'
                      : 'Slow and steady wins the race! The turtle kept going without stopping.'}
                  </p>
                  <div className="bg-gray-100 border-2 border-black rounded-xl p-6 mb-6">
                    <h3 className="font-bold mb-3">Race Summary</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-sm text-gray-800">Total Time</div>
                        <div className="text-2xl font-bold">{timeElapsed.toFixed(1)}s</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-800">Winner</div>
                        <div className="text-2xl font-bold">
                          {winner === 'rabbit' ? '🐇 Rabbit' : '🐢 Turtle'}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="bg-gray-100 border-2 border-black rounded-xl p-6">
                    <h3 className="font-bold mb-3">Moral of the Story</h3>
                    <p className="text-gray-800 mb-2">
                      Consistency and perseverance often beat talent that doesn&apos;t stay focused.
                      The turtle kept moving steadily while the rabbit got distracted by overconfidence.
                    </p>
                    <p className="text-gray-600 text-sm">
                      ස්ථිරභාවය සහ නොපැකිලි උත්සාහය බොහෝ විට නොසැලකිලි දක්වන දක්ෂතාවයක් පරාද කරයි.
                      හාවා අධික ආත්මවිශ්වාසයෙන් අවධානය යොමු නොකළ අතර, ඉබ්බා නිරන්තර ඉදිරියට ගියේය.
                    </p>
                  </div>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          <Card variant="bordered" className="mt-6">
            <h3 className="text-xl font-display font-bold mb-4">Race Rules</h3>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Turtle size={48} />
                <div>
                  <div className="font-semibold">Turtle</div>
                  <div className="text-gray-800">
                    Walks steadily at 1 meter per second without stopping
                  </div>
                  <div className="text-sm text-gray-600">
                    තත්පරයකට මීටර් 1ක් බැගින් නිරන්තරයෙන් ඉදිරියට යයි
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Rabbit size={48} />
                <div>
                  <div className="font-semibold">Rabbit</div>
                  <div className="text-gray-800">
                    Runs 50m in 10s, then rests 10s. Repeats: runs half remaining, rests 10s.
                  </div>
                  <div className="text-sm text-gray-600">
                    මීටර් 50ක් තත්පර 10කින් දිවයයි, ඉන්පසු තත්පර 10ක් විවේක ගනී. ඉතිරි දුරෙන් අඩක් දී තත්පර 10ක් විවේක ගනී.
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </main>
    </div>
  )
}
