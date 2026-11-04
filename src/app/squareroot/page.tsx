'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, Lightbulb, CheckCircle, XCircle, Play } from 'lucide-react'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import { Calculator } from '@/components/illustrations/Characters'
import GeneratedArt from '@/components/illustrations/GeneratedArt'

type ProblemType = 'identify' | 'estimate' | 'division' | 'decimal'

interface Problem {
  id: number
  type: ProblemType
  question: string
  sinhalaQuestion: string
  hint?: string
  answer: number
  options?: number[]
  explanation: string
  sinhalaExplanation: string
}

const problems: Problem[] = [
  {
    id: 1,
    type: 'identify',
    question: 'Which of these are perfect squares?',
    sinhalaQuestion: 'මෙයින් කවුද පූර්ණ වර්ග සංඛ්යා?',
    hint: 'Perfect squares are numbers like 1, 4, 9, 16, 25...',
    answer: 0,
    options: [36, 64, 72, 100, 121, 150],
    explanation: '36, 64, 100, and 121 are perfect squares because √36=6, √64=8, √100=10, √121=11',
    sinhalaExplanation: '36, 64, 100, සහ 121 පූර්ණ වර්ග සංඛ්යා වේ මන්ද √36=6, √64=8, √100=10, √121=11',
  },
  {
    id: 2,
    type: 'estimate',
    question: 'Estimate √18 to the nearest whole number',
    sinhalaQuestion: '√18 අගය ආසන්න පූර්ණ සංඛ්යාවකට තක්සේරු කරන්න',
    hint: 'Find two perfect squares that 18 is between',
    answer: 4,
    explanation: '√16=4 and √25=5. Since 18 is closer to 16, √18≈4',
    sinhalaExplanation: '√16=4 සහ √25=5. 18 වැඩියෙන් 16ට ළඟා නිසා, √18≈4',
  },
  {
    id: 3,
    type: 'estimate',
    question: 'Estimate √52 to one decimal place',
    sinhalaQuestion: '√52 අගය දශම ස්ථානයකට තක්සේරු කරන්න',
    hint: '√49=7 and √64=8. 52 is closer to 49',
    answer: 7.2,
    explanation: '√49=7 and √64=8. 52 is 3 away from 49 and 12 away from 64. The exact value is about 7.2',
    sinhalaExplanation: '√49=7 සහ √64=8. 52 වේ 49ට සිට 3ක් දුරින් සහ 64ට සිට 12ක් දුරින්. නිවැරදි අගය ආසන්න වශයෙන් 7.2',
  },
  {
    id: 4,
    type: 'division',
    question: 'Calculate √1764 using division method',
    sinhalaQuestion: 'බෙදීමේ ක්රමය භාවිතයෙන් √1764 සොයන්න',
    hint: 'Pair digits from right: 17|64',
    answer: 42,
    explanation: '√1764 = 42. 42 × 42 = 1764',
    sinhalaExplanation: '√1764 = 42. 42 × 42 = 1764',
  },
  {
    id: 5,
    type: 'decimal',
    question: 'Calculate √0.7 to two decimal places',
    sinhalaQuestion: '√0.7 අගය දශම ස්ථාන දෙකකට සොයන්න',
    hint: '0.7 = 70/100, so √0.7 = √70/10',
    answer: 0.84,
    explanation: '√0.7 ≈ 0.84. 0.84 × 0.84 ≈ 0.7056',
    sinhalaExplanation: '√0.7 ≈ 0.84. 0.84 × 0.84 ≈ 0.7056',
  },
]

export default function SquareRootPage() {
  const [currentProblem, setCurrentProblem] = useState(0)
  const [userAnswer, setUserAnswer] = useState('')
  const [showResult, setShowResult] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const [score, setScore] = useState(0)

  const currentProblemData = problems[currentProblem]

  const checkAnswer = () => {
    const numAnswer = parseFloat(userAnswer)
    const tolerance = currentProblemData.type === 'decimal' ? 0.02 : 0.1
    const correct = Math.abs(numAnswer - currentProblemData.answer) < tolerance

    setIsCorrect(correct)
    setShowResult(true)
    if (correct) setScore((prev) => prev + 1)
  }

  const nextProblem = () => {
    if (currentProblem < problems.length - 1) {
      setCurrentProblem((prev) => prev + 1)
      setUserAnswer('')
      setShowResult(false)
      setShowHint(false)
    }
  }

  const reset = () => {
    setCurrentProblem(0)
    setUserAnswer('')
    setShowResult(false)
    setShowHint(false)
    setScore(0)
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
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="inline-block mb-6"
          >
            <Calculator size={80} />
          </motion.div>
          <h1 className="text-5xl font-display font-bold mb-4 text-black">
            Square Roots
          </h1>
          <p className="text-2xl text-gray-800">
            වර්ගමූල | Learn with Fun
          </p>
        </motion.div>

        <div className="max-w-4xl mx-auto">
          <GeneratedArt className="w-full h-64 mb-6" />
          <div className="flex justify-between items-center mb-6">
            <Badge variant="red">
              Problem {currentProblem + 1} of {problems.length}
            </Badge>
            <Badge variant="green">
              Score: {score}/{problems.length}
            </Badge>
          </div>

          <Card variant="elevated" className="mb-6">
            <div className="flex items-start justify-between mb-6">
              <div className="flex-1">
                <h2 className="text-2xl font-display font-bold mb-2">
                  {currentProblemData.question}
                </h2>
                <p className="text-lg text-gray-800">
                  {currentProblemData.sinhalaQuestion}
                </p>
              </div>
              <Badge variant="black">{currentProblemData.type}</Badge>
            </div>

            <AnimatePresence>
              {showHint && currentProblemData.hint && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-gray-100 border-2 border-black rounded-xl p-4 mb-6"
                >
                  <div className="flex items-start gap-3">
                    <Lightbulb className="w-6 h-6 text-black flex-shrink-0 mt-1" />
                    <div>
                      <div className="font-semibold text-black mb-1">Hint</div>
                      <div className="text-gray-800">{currentProblemData.hint}</div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {!showResult ? (
              <div className="space-y-4">
                <input
                  type="number"
                  step="any"
                  placeholder="Enter your answer"
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  className="w-full px-6 py-4 rounded-lg border-2 border-black focus:border-green focus:outline-none text-xl"
                />

                <div className="flex gap-4">
                  <Button
                    variant="green"
                    size="lg"
                    onClick={checkAnswer}
                    disabled={!userAnswer}
                    className="flex-1"
                  >
                    <CheckCircle className="w-5 h-5 mr-2" />
                    Check Answer
                  </Button>
                  <Button variant="black" size="lg" onClick={() => setShowHint(!showHint)}>
                    <Lightbulb className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                <div
                  className={`rounded-xl p-6 text-center border-2 ${
                    isCorrect
                      ? 'bg-gray-100 border-green'
                      : 'bg-gray-100 border-red'
                  }`}
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className={`text-6xl mb-4 ${isCorrect ? 'text-green' : 'text-red'}`}
                  >
                    {isCorrect ? <CheckCircle /> : <XCircle />}
                  </motion.div>
                  <div className="text-2xl font-bold mb-2">
                    {isCorrect ? 'Correct! 🎉' : 'Not quite...'}
                  </div>
                  <div className="text-lg text-gray-800">
                    Correct answer: {currentProblemData.answer}
                  </div>
                </div>

                <div className="bg-gray-100 border-2 border-black rounded-xl p-6">
                  <div className="font-semibold mb-2">Explanation:</div>
                  <div className="text-gray-800 mb-2">
                    {currentProblemData.explanation}
                  </div>
                  <div className="text-gray-600 text-sm">
                    {currentProblemData.sinhalaExplanation}
                  </div>
                </div>

                <div className="flex gap-4">
                  {currentProblem < problems.length - 1 ? (
                    <Button variant="green" size="lg" onClick={nextProblem} className="flex-1">
                      <Play className="w-5 h-5 mr-2" />
                      Next Problem
                    </Button>
                  ) : (
                    <Button variant="red" size="lg" onClick={reset} className="flex-1">
                      <Calculator className="w-5 h-5 mr-2" />
                      Try Again
                    </Button>
                  )}
                </div>
              </motion.div>
            )}
          </Card>

          <Card variant="bordered">
            <h3 className="text-xl font-display font-bold mb-4">Progress</h3>
            <div className="space-y-2">
              {problems.map((problem, index) => (
                <div
                  key={problem.id}
                  className={`flex items-center gap-3 p-3 rounded-lg border-2 ${
                    index === currentProblem
                      ? 'bg-gray-100 border-black'
                      : index < currentProblem
                      ? 'bg-gray-100 border-green'
                      : 'bg-white border-gray-200'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      index < currentProblem ? 'bg-green text-white' : 'bg-gray-200'
                    }`}
                  >
                    {index < currentProblem ? <CheckCircle className="w-5 h-5" /> : index + 1}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold">{problem.question}</div>
                    <div className="text-sm text-gray-800">{problem.sinhalaQuestion}</div>
                  </div>
                  <Badge variant={index === currentProblem ? 'black' : 'green'}>
                    {problem.type}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </main>
    </div>
  )
}
