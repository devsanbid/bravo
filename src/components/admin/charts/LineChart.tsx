'use client'

import { useMemo } from 'react'

interface DataPoint {
  label: string
  value: number
}

interface LineChartProps {
  data: DataPoint[]
  height?: number
  color?: string
  strokeWidth?: number
  showDots?: boolean
  showGrid?: boolean
}

export default function LineChart({
  data,
  height = 200,
  color = '#3B82F6',
  strokeWidth = 2,
  showDots = true,
  showGrid = true
}: LineChartProps) {
  const { path, dots, maxValue, minValue } = useMemo(() => {
    if (data.length === 0) return { path: '', dots: [], maxValue: 0, minValue: 0 }

    const values = data.map(d => d.value)
    const maxValue = Math.max(...values)
    const minValue = Math.min(...values)
    const range = maxValue - minValue || 1

    const width = 400
    const padding = 20
    const chartWidth = width - padding * 2
    const chartHeight = height - padding * 2

    const points = data.map((point, index) => {
      const x = padding + (index / (data.length - 1)) * chartWidth
      const y = padding + chartHeight - ((point.value - minValue) / range) * chartHeight
      return { x, y, value: point.value, label: point.label }
    })

    const path = points.reduce((acc, point, index) => {
      const command = index === 0 ? 'M' : 'L'
      return `${acc} ${command} ${point.x} ${point.y}`
    }, '')

    return { path, dots: points, maxValue, minValue }
  }, [data, height])

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center" style={{ height }}>
        <p className="text-gray-500 dark:text-gray-400">No data available</p>
      </div>
    )
  }

  return (
    <div className="relative">
      <svg width="100%" height={height} viewBox="0 0 400 200" className="overflow-visible">
        {showGrid && (
          <g className="opacity-20">
            {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => {
              const y = 20 + (height - 40) * ratio
              return (
                <line
                  key={index}
                  x1="20"
                  y1={y}
                  x2="380"
                  y2={y}
                  stroke="currentColor"
                  strokeWidth="1"
                  className="text-gray-300 dark:text-gray-600"
                />
              )
            })}
          </g>
        )}
        
        <path
          d={path}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        
        {showDots && dots.map((dot, index) => (
          <circle
            key={index}
            cx={dot.x}
            cy={dot.y}
            r="4"
            fill={color}
            className="hover:r-6 transition-all cursor-pointer"
          >
            <title>{`${dot.label}: ${dot.value}`}</title>
          </circle>
        ))}
      </svg>
      
      <div className="flex justify-between mt-2 px-5 text-xs text-gray-500 dark:text-gray-400">
        {data.map((point, index) => (
          <span key={index} className="text-center">
            {point.label}
          </span>
        ))}
      </div>
    </div>
  )
}