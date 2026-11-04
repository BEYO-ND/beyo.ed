'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, Plus, Minus, TrendingUp, RefreshCw } from 'lucide-react'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import { Triangle, Square, Pentagon, Hexagon } from '@/components/illustrations/Shapes'
import GeneratedArt from '@/components/illustrations/GeneratedArt'

interface PolygonData {
  sides: number
  name: string
  sinhalaName: string
  perimeter: number
  radius: number
  ratio: number
}

const polygonNames: Record<number, { name: string; sinhalaName: string }> = {
  3: { name: 'Equilateral Triangle', sinhalaName: 'සමපාද ත්රිකෝණය' },
  4: { name: 'Square', sinhalaName: 'සමචතුරස්රය' },
  5: { name: 'Regular Pentagon', sinhalaName: 'සවිධි පංචාස්රය' },
  6: { name: 'Regular Hexagon', sinhalaName: 'සවිධි ෂඩස්රය' },
  8: { name: 'Regular Octagon', sinhalaName: 'සවිධි අෂ්ටාස්රය' },
  10: { name: 'Regular Decagon', sinhalaName: 'සවිධි දශාස්රය' },
  12: { name: 'Regular Dodecagon', sinhalaName: 'සවිධි ද්වාදශාස්රය' },
}

const calculatePolygon = (sides: number, radius: number = 1): PolygonData => {
  const sideLength = 2 * radius * Math.tan(Math.PI / sides)
  const perimeter = sides * sideLength
  const ratio = perimeter / radius

  return {
    sides,
    name: polygonNames[sides]?.name || `Regular ${sides}-gon`,
    sinhalaName: polygonNames[sides]?.sinhalaName || `සවිධි ${sides}-අස්රය`,
    perimeter,
    radius,
    ratio,
  }
}

export default function PolygonsPage() {
  const [sides, setSides] = useState(3)
  const [radius, setRadius] = useState(1)
  const [data, setData] = useState<PolygonData[]>([])
  const [isAnimating, setIsAnimating] = useState(false)

  const currentPolygon = calculatePolygon(sides, radius)

  const addPolygon = () => {
    if (sides < 12) {
      const newSides = sides + 1
      setSides(newSides)
      setData((prev) => [...prev, calculatePolygon(newSides, radius)])
      setIsAnimating(true)
      setTimeout(() => setIsAnimating(false), 500)
    }
  }

  const removePolygon = () => {
    if (sides > 3) {
      setSides((prev) => prev - 1)
      setData((prev) => prev.slice(0, -1))
      setIsAnimating(true)
      setTimeout(() => setIsAnimating(false), 500)
    }
  }

  const reset = () => {
    setSides(3)
    setRadius(1)
    setData([])
    setIsAnimating(true)
    setTimeout(() => setIsAnimating(false), 500)
  }

  const generateSequence = () => {
    const sequence: PolygonData[] = []
    for (let s = 3; s <= 12; s++) {
      sequence.push(calculatePolygon(s, radius))
    }
    setData(sequence)
    setSides(12)
    setIsAnimating(true)
    setTimeout(() => setIsAnimating(false), 500)
  }

  const renderPolygon = (sides: number, size: number = 150) => {
    const points = []
    for (let i = 0; i < sides; i++) {
      const angle = (i * 2 * Math.PI) / sides - Math.PI / 2
      const x = size + size * Math.cos(angle)
      const y = size + size * Math.sin(angle)
      points.push(`${x},${y}`)
    }

    return (
      <svg width={size * 2} height={size * 2} viewBox={`0 0 ${size * 2} ${size * 2}`}>
        <motion.polygon
          points={points.join(' ')}
          fill="none"
          stroke="#000000"
          strokeWidth="3"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
        />
      </svg>
    )
  }

  const getPolygonComponent = (sides: number) => {
    switch (sides) {
      case 3: return <Triangle size={150} color="#00A859" />
      case 4: return <Square size={150} color="#E4002B" />
      case 5: return <Pentagon size={150} color="#000000" />
      case 6: return <Hexagon size={150} color="#00A859" />
      default: return renderPolygon(sides)
    }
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
          <h1 className="text-5xl font-display font-bold mb-4 text-black">
            Regular Polygons
          </h1>
          <p className="text-2xl text-gray-800">
            සවිධි බහුඅස්ර | Explore Patterns
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8">
          <motion.div
            initial={{ x: -50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <Card variant="elevated" className="mb-6">
              <h2 className="text-2xl font-display font-bold mb-6">Interactive Explorer</h2>

              <div className="relative bg-gray-100 border-2 border-black rounded-xl p-8 mb-6 flex items-center justify-center min-h-[350px] overflow-hidden">
                <GeneratedArt className="absolute inset-0 w-full h-full" />
                <div className="relative z-10">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={sides}
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ scale: 0, rotate: 180 }}
                    transition={{ type: 'spring', duration: 0.6 }}
                  >
                    {getPolygonComponent(sides)}
                  </motion.div>
                </AnimatePresence>
                </div>
              </div>

              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  <Badge variant="green" className="text-lg px-4 py-2">
                    {sides} sides
                  </Badge>
                  <div className="text-gray-800">
                    {polygonNames[sides]?.name}
                  </div>
                </div>
                <div className="text-sm text-gray-600">
                  {polygonNames[sides]?.sinhalaName}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-white rounded-lg p-4 border-2 border-black">
                  <div className="text-sm text-gray-800 mb-1">Perimeter</div>
                  <div className="text-2xl font-bold text-green">
                    {currentPolygon.perimeter.toFixed(4)} m
                  </div>
                </div>
                <div className="bg-white rounded-lg p-4 border-2 border-black">
                  <div className="text-sm text-gray-800 mb-1">Perimeter/Radius</div>
                  <div className="text-2xl font-bold text-red">
                    {currentPolygon.ratio.toFixed(4)}
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <Button variant="black" size="lg" onClick={removePolygon} disabled={sides <= 3}>
                  <Minus className="w-5 h-5 mr-2" />
                  Decrease
                </Button>
                <Button variant="green" size="lg" onClick={addPolygon} disabled={sides >= 12}>
                  <Plus className="w-5 h-5 mr-2" />
                  Increase
                </Button>
              </div>
            </Card>

            <Card variant="elevated">
              <h3 className="text-xl font-display font-bold mb-4">Quick Actions</h3>
              <div className="flex gap-4">
                <Button variant="red" size="lg" onClick={generateSequence} className="flex-1">
                  <TrendingUp className="w-5 h-5 mr-2" />
                  Generate All
                </Button>
                <Button variant="black" size="lg" onClick={reset}>
                  <RefreshCw className="w-5 h-5" />
                </Button>
              </div>
            </Card>
          </motion.div>

          <motion.div
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <Card variant="elevated" className="sticky top-8">
              <h2 className="text-2xl font-display font-bold mb-6">Data Table</h2>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b-2 border-black">
                      <th className="text-left py-3 px-4 font-semibold">Sides</th>
                      <th className="text-left py-3 px-4 font-semibold">Name</th>
                      <th className="text-right py-3 px-4 font-semibold">Radius (m)</th>
                      <th className="text-right py-3 px-4 font-semibold">Perimeter (m)</th>
                      <th className="text-right py-3 px-4 font-semibold">P/R Ratio</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...data, currentPolygon].map((poly, index) => (
                      <motion.tr
                        key={`${poly.sides}-${index}`}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="border-b border-gray-200 hover:bg-gray-100"
                      >
                        <td className="py-3 px-4">
                          <Badge variant="green">{poly.sides}</Badge>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold">{poly.name}</div>
                          <div className="text-sm text-gray-800">{poly.sinhalaName}</div>
                        </td>
                        <td className="py-3 px-4 text-right">{poly.radius.toFixed(2)}</td>
                        <td className="py-3 px-4 text-right font-semibold text-green">
                          {poly.perimeter.toFixed(4)}
                        </td>
                        <td className="py-3 px-4 text-right font-semibold text-red">
                          {poly.ratio.toFixed(4)}
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {data.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 bg-gray-100 border-2 border-black rounded-xl p-6"
                >
                  <h3 className="font-bold mb-3">Observation</h3>
                  <p className="text-gray-800 mb-2">
                    As the number of sides increases, the perimeter/radius ratio approaches 2π
                    (approximately 6.2832), which is the circumference of a circle!
                  </p>
                  <p className="text-gray-600 text-sm">
                    පාද ගණන වැඩි වන විට, පරිමිතිය/අරය අනුපාතය 2π (ආසන්න වශයෙන් 6.2832) වෙත ළඟා වේ,
                    එය වෘත්තයක පරිධියයි!
                  </p>
                </motion.div>
              )}
            </Card>
          </motion.div>
        </div>
      </main>
    </div>
  )
}
