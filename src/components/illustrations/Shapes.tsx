import React from 'react'
import { motion } from 'framer-motion'

interface ShapeProps {
  size?: number
  color?: string
  strokeWidth?: number
  animate?: boolean
}

export const Rectangle = ({
  size = 100,
  color = '#000000',
  strokeWidth = 3,
  animate = true,
}: ShapeProps) => (
  <motion.svg
    width={size}
    height={size * 0.75}
    viewBox={`0 0 ${size} ${size * 0.75}`}
    initial={animate ? { pathLength: 0 } : undefined}
    animate={animate ? { pathLength: 1 } : undefined}
    transition={{ duration: 1 }}
  >
    <rect
      x={strokeWidth}
      y={strokeWidth}
      width={size - strokeWidth * 2}
      height={size * 0.75 - strokeWidth * 2}
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </motion.svg>
)

export const Square = ({
  size = 100,
  color = '#000000',
  strokeWidth = 3,
  animate = true,
}: ShapeProps) => (
  <motion.svg
    width={size}
    height={size}
    viewBox={`0 0 ${size} ${size}`}
    initial={animate ? { pathLength: 0 } : undefined}
    animate={animate ? { pathLength: 1 } : undefined}
    transition={{ duration: 1 }}
  >
    <rect
      x={strokeWidth}
      y={strokeWidth}
      width={size - strokeWidth * 2}
      height={size - strokeWidth * 2}
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </motion.svg>
)

export const Circle = ({
  size = 100,
  color = '#000000',
  strokeWidth = 3,
  animate = true,
}: ShapeProps) => (
  <motion.svg
    width={size}
    height={size}
    viewBox={`0 0 ${size} ${size}`}
    initial={animate ? { pathLength: 0 } : undefined}
    animate={animate ? { pathLength: 1 } : undefined}
    transition={{ duration: 1 }}
  >
    <circle
      cx={size / 2}
      cy={size / 2}
      r={(size - strokeWidth * 2) / 2}
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
  </motion.svg>
)

export const Semicircle = ({
  size = 100,
  color = '#000000',
  strokeWidth = 3,
  animate = true,
}: ShapeProps) => (
  <motion.svg
    width={size}
    height={size / 2}
    viewBox={`0 0 ${size} ${size / 2}`}
    initial={animate ? { pathLength: 0 } : undefined}
    animate={animate ? { pathLength: 1 } : undefined}
    transition={{ duration: 1 }}
  >
    <path
      d={`M ${strokeWidth} ${size / 2 - strokeWidth} A ${(size - strokeWidth * 2) / 2} ${(size - strokeWidth * 2) / 2} 0 0 1 ${size - strokeWidth} ${size / 2 - strokeWidth}`}
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    <line
      x1={strokeWidth}
      y1={size / 2 - strokeWidth}
      x2={size - strokeWidth}
      y2={size / 2 - strokeWidth}
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
  </motion.svg>
)

export const Pentagon = ({
  size = 100,
  color = '#000000',
  strokeWidth = 3,
  animate = true,
}: ShapeProps) => {
  const points = []
  const centerX = size / 2
  const centerY = size / 2
  const radius = (size - strokeWidth * 2) / 2

  for (let i = 0; i < 5; i++) {
    const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2
    const x = centerX + radius * Math.cos(angle)
    const y = centerY + radius * Math.sin(angle)
    points.push(`${x},${y}`)
  }

  return (
    <motion.svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      initial={animate ? { pathLength: 0 } : undefined}
      animate={animate ? { pathLength: 1 } : undefined}
      transition={{ duration: 1 }}
    >
      <polygon
        points={points.join(' ')}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </motion.svg>
  )
}

export const Hexagon = ({
  size = 100,
  color = '#000000',
  strokeWidth = 3,
  animate = true,
}: ShapeProps) => {
  const points = []
  const centerX = size / 2
  const centerY = size / 2
  const radius = (size - strokeWidth * 2) / 2

  for (let i = 0; i < 6; i++) {
    const angle = (i * 2 * Math.PI) / 6 - Math.PI / 2
    const x = centerX + radius * Math.cos(angle)
    const y = centerY + radius * Math.sin(angle)
    points.push(`${x},${y}`)
  }

  return (
    <motion.svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      initial={animate ? { pathLength: 0 } : undefined}
      animate={animate ? { pathLength: 1 } : undefined}
      transition={{ duration: 1 }}
    >
      <polygon
        points={points.join(' ')}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </motion.svg>
  )
}

export const Triangle = ({
  size = 100,
  color = '#000000',
  strokeWidth = 3,
  animate = true,
}: ShapeProps) => {
  const points = []
  const centerX = size / 2
  const centerY = size / 2
  const radius = (size - strokeWidth * 2) / 2

  for (let i = 0; i < 3; i++) {
    const angle = (i * 2 * Math.PI) / 3 - Math.PI / 2
    const x = centerX + radius * Math.cos(angle)
    const y = centerY + radius * Math.sin(angle)
    points.push(`${x},${y}`)
  }

  return (
    <motion.svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      initial={animate ? { pathLength: 0 } : undefined}
      animate={animate ? { pathLength: 1 } : undefined}
      transition={{ duration: 1 }}
    >
      <polygon
        points={points.join(' ')}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </motion.svg>
  )
}
