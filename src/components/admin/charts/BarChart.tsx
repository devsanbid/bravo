'use client'

import { useMemo } from 'react'

interface DataPoint {
  label: string
  value: number
  color?: string
}

interface BarChartProps {
  data: DataPoint[]
  height?: number
  showValues?: boolean
  showGrid?: boolean
}

export default function BarChart({
  data,
  height = 200,
  showValues = true,
  showGrid = true
}: BarChartProps) {
  const { bars, maxValue } = useMemo(() => {
    if (data.length === 0) return { bars: [], maxValue: 0 }

    const values = data.map(d => d.value)
    const maxValue = Math.max(...values)

    const width = 400
    const padding = 20
    const chartWidth = width - padding * 2
    const chartHeight = height - padding * 2
    const barWidth = chartWidth / data.length * 0.8
    const barSpacing = chartWidth / data.length * 0.2

    const bars = data.map((point, index) => {
      const barHeight = maxValue > 0 ? (point.value / maxValue) * chartHeight : 0
      const x = padding + index * (barWidth + barSpacing) + barSpacing / 2
      const y = padding + chartHeight - barHeight
      
      return {
        x,
        y,
        width: barWidth,
        height: barHeight,
        value: point.value,
        label: point.label,
        color: point.color || '#3B82F6'
      }
    })

    return { bars, maxValue }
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
        
        {bars.map((bar, index) => (
          <g key={index}>
            <rect
              x={bar.x}
              y={bar.y}
              width={bar.width}
              height={bar.height}
              fill={bar.color}
              className="hover:opacity-80 transition-opacity cursor-pointer"
              rx="2"
            >
              <title>{`${bar.label}: ${bar.value}`}</title>
            </rect>
            
            {showValues && bar.height > 20 && (
              <text
                x={bar.x + bar.width / 2}
                y={bar.y + bar.height / 2}
                textAnchor="middle"
                dominantBaseline="middle"
                className="text-xs fill-white font-medium"
              >
                {bar.value}
              </text>
            )}
          </g>
        ))}
      </svg>
      
      <div className="flex justify-between mt-2 px-5 text-xs text-gray-500 dark:text-gray-400">
        {data.map((point, index) => (
          <span key={index} className="text-center max-w-16 truncate">
            {point.label}
          </span>
        ))}
      </div>
    </div>
  )
}