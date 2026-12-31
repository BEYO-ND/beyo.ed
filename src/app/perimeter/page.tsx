'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, RotateCcw } from 'lucide-react'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import {
  Rectangle,
  Square,
  Circle,
  Semicircle,
  Pentagon,
  Hexagon,
} from '@/components/illustrations/Shapes'
import GeneratedArt from '@/components/illustrations/GeneratedArt'

type ShapeType = 'rectangle' | 'square' | 'circle' | 'semicircle' | 'pentagon' | 'hexagon'

interface Shape {
  type: ShapeType
  name: string
  sinhalaName: string
  icon: React.ReactNode
  color: string
  inputs: { label: string; sinhalaLabel: string; key: string; unit: string }[]
  calculate: (values: Record<string, number>) => number
  description: string
  sinhalaDescription: string
}

const shapes: Shape[] = [
  {
    type: 'rectangle',
    name: 'Rectangle',
    sinhalaName: 'සෘජුකෝණාස්රය',
    icon: <Rectangle size={64} color="#00A859" />,
    color: '#00A859',
    inputs: [
      { label: 'Length', sinhalaLabel: 'දිග', key: 'length', unit: 'cm' },
      { label: 'Width', sinhalaLabel: 'පළල', key: 'width', unit: 'cm' },
    ],
    calculate: (v) => 2 * (v.length + v.width),
    description: 'Perimeter = 2 × (length + width)',
    sinhalaDescription: 'පරිමිතිය = 2 × (දිග + පළල)',
  },
  {
    type: 'square',
    name: 'Square',
    sinhalaName: 'සමචතුරස්රය',
    icon: <Square size={64} color="#E4002B" />,
    color: '#E4002B',
    inputs: [{ label: 'Side', sinhalaLabel: 'පැත්ත', key: 'side', unit: 'cm' }],
    calculate: (v) => 4 * v.side,
    description: 'Perimeter = 4 × side',
    sinhalaDescription: 'පරිමිතිය = 4 × පැත්ත',
  },
  {
    type: 'circle',
    name: 'Circle',
    sinhalaName: 'වෘත්තය',
    icon: <Circle size={64} color="#000000" />,
    color: '#000000',
    inputs: [{ label: 'Radius', sinhalaLabel: 'අරය', key: 'radius', unit: 'cm' }],
    calculate: (v) => 2 * Math.PI * v.radius,
    description: 'Circumference = 2πr',
    sinhalaDescription: 'පරිධිය = 2πr',
  },
  {
    type: 'semicircle',
    name: 'Semicircle',
    sinhalaName: 'අර්ධ වෘත්තය',
    icon: <Semicircle size={64} color="#00A859" />,
    color: '#00A859',
    inputs: [{ label: 'Radius', sinhalaLabel: 'අරය', key: 'radius', unit: 'cm' }],
    calculate: (v) => Math.PI * v.radius + 2 * v.radius,
    description: 'Perimeter = πr + 2r (including diameter)',
    sinhalaDescription: 'පරිමිතිය = πr + 2r (විෂ්කම්භය ඇතුළත්ව)',
  },
  {
    type: 'pentagon',
    name: 'Regular Pentagon',
    sinhalaName: 'සවිධි පංචාස්රය',
    icon: <Pentagon size={64} color="#E4002B" />,
    color: '#E4002B',
    inputs: [{ label: 'Side', sinhalaLabel: 'පැත්ත', key: 'side', unit: 'cm' }],
    calculate: (v) => 5 * v.side,
    description: 'Perimeter = 5 × side',
    sinhalaDescription: 'පරිමිතිය = 5 × පැත්ත',
  },
  {
    type: 'hexagon',
    name: 'Regular Hexagon',
    sinhalaName: 'සවිධි ෂඩස්රය',
    icon: <Hexagon size={64} color="#000000" />,
    color: '#000000',
    inputs: [{ label: 'Side', sinhalaLabel: 'පැත්ත', key: 'side', unit: 'cm' }],
    calculate: (v) => 6 * v.side,
    description: 'Perimeter = 6 × side',
    sinhalaDescription: 'පරිමිතිය = 6 × පැත්ත',
  },
]

export default function PerimeterPage() {
  const [selectedShape, setSelectedShape] = useState<ShapeType | null>(null)
  const [values, setValues] = useState<Record<string, number>>({})
  const [result, setResult] = useState<number | null>(null)
  const [showFormula, setShowFormula] = useState(false)

  const handleInputChange = (key: string, value: string) => {
    const numValue = parseFloat(value) || 0
    setValues((prev) => ({ ...prev, [key]: numValue }))
    setResult(null)
    setShowFormula(false)
  }

  const calculatePerimeter = () => {
    if (!selectedShape) return
    const shape = shapes.find((s) => s.type === selectedShape)!
    const perimeter = shape.calculate(values)
    setResult(perimeter)
    setShowFormula(true)
  }

  const reset = () => {
    setValues({})
    setResult(null)
    setShowFormula(false)
  }

  const currentShape = shapes.find((s) => s.type === selectedShape)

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
          <h1 className="text-5xl font-display font-bold mb-4 text-black">Perimeter Calculator</h1>
          <p className="text-2xl text-gray-800">හැඩතලවල පරිමිතිය සොයන්න | Calculate Perimeters</p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8">
          <motion.div
            initial={{ x: -50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <Card variant="elevated" className="mb-6">
              <h2 className="text-2xl font-display font-bold mb-4">Choose a Shape</h2>
              <div className="grid grid-cols-2 gap-4">
                {shapes.map((shape) => (
                  <motion.button
                    key={shape.type}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      setSelectedShape(shape.type)
                      setValues({})
                      setResult(null)
                      setShowFormula(false)
                    }}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      selectedShape === shape.type
                        ? 'border-black bg-gray-100'
                        : 'border-gray-200 hover:border-black bg-white'
                    }`}
                  >
                    <div className="flex flex-col items-center gap-2">
                      <div>{shape.icon}</div>
                      <div className="font-bold text-black">{shape.name}</div>
                      <div className="text-sm text-gray-800">{shape.sinhalaName}</div>
                    </div>
                  </motion.button>
                ))}
              </div>
            </Card>

            <AnimatePresence>
              {currentShape && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <Card variant="elevated">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-2xl font-display font-bold">{currentShape.name}</h2>
                      <Badge variant="green">{currentShape.sinhalaName}</Badge>
                    </div>

                    <div className="space-y-4 mb-6">
                      {currentShape.inputs.map((input) => (
                        <div key={input.key}>
                          <label className="block font-semibold mb-2">
                            {input.label} / {input.sinhalaLabel}
                          </label>
                          <input
                            type="number"
                            placeholder={`Enter ${input.label.toLowerCase()} in ${input.unit}`}
                            value={values[input.key] || ''}
                            onChange={(e) => handleInputChange(input.key, e.target.value)}
                            className="w-full px-4 py-3 rounded-lg border-2 border-black focus:border-green focus:outline-none text-lg"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-4">
                      <Button
                        variant="green"
                        size="lg"
                        onClick={calculatePerimeter}
                        className="flex-1"
                      >
                        Calculate
                      </Button>
                      <Button variant="black" size="lg" onClick={reset}>
                        <RotateCcw className="w-5 h-5" />
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          <motion.div
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <Card variant="elevated" className="sticky top-8">
              <h2 className="text-2xl font-display font-bold mb-6">Visualization</h2>

              <div className="relative bg-gray-100 border-2 border-black rounded-xl p-8 mb-6 min-h-[300px] flex items-center justify-center overflow-hidden">
                <GeneratedArt className="absolute inset-0 w-full h-full" />
                <div className="relative z-10">
                  <AnimatePresence mode="wait">
                    {selectedShape ? (
                      <motion.div
                        key={selectedShape}
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        exit={{ scale: 0, rotate: 180 }}
                        transition={{ type: 'spring', duration: 0.6 }}
                        className="text-center"
                      >
                        <div className="mb-4 flex justify-center">
                          {React.cloneElement(
                            currentShape!.icon as React.ReactElement<{
                              size?: number
                              color?: string
                            }>,
                            { size: 150, color: currentShape!.color }
                          )}
                        </div>
                        <div className="text-lg font-semibold text-gray-800">
                          {currentShape?.name}
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center text-gray-800"
                      >
                        <div className="flex justify-center mb-4">
                          <Rectangle size={100} color="#00A859" />
                        </div>
                        <p>Select a shape to begin</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <AnimatePresence>
                {result !== null && currentShape && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                  >
                    <div className="bg-gray-100 border-2 border-black rounded-xl p-6 text-center">
                      <div className="text-lg text-gray-800 mb-2">Perimeter / පරිමිතිය</div>
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="text-5xl font-display font-bold text-green"
                      >
                        {result.toFixed(2)}
                      </motion.div>
                      <div className="text-sm text-gray-800 mt-2">
                        {currentShape.inputs[0].unit}
                      </div>
                    </div>

                    {showFormula && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="bg-gray-100 border-2 border-black rounded-xl p-6"
                      >
                        <div className="font-semibold mb-2">Formula / සූත්රය:</div>
                        <div className="text-lg font-mono bg-white rounded-lg p-3 mb-2 border-2 border-black">
                          {currentShape.description}
                        </div>
                        <div className="text-lg font-mono bg-white rounded-lg p-3 border-2 border-black">
                          {currentShape.sinhalaDescription}
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          </motion.div>
        </div>
      </main>
    </div>
  )
}
