'use client'

import { useMemo } from 'react'

interface DataPoint {
  label: string
  value: number
  color: string
}

interface DonutChartProps {
  data: DataPoint[]
  size?: number
  innerRadius?: number
  showLabels?: boolean
  showPercentages?: boolean
}

export default function DonutChart({
  data,
  size = 200,
  innerRadius = 60,
  showLabels = true,
  showPercentages = true
}: DonutChartProps) {
  const { segments, total, center } = useMemo(() => {
    if (data.length === 0) return { segments: [], total: 0, center: size / 2 }

    const total = data.reduce((sum, item) => sum + item.value, 0)
    const center = size / 2
    const radius = (size - 20) / 2
    
    let currentAngle = -90
    
    const segments = data.map((item) => {
      const percentage = (item.value / total) * 100
      const angle = (item.value / total) * 360
      
      const startAngle = currentAngle
      const endAngle = currentAngle + angle
      
      const startAngleRad = (startAngle * Math.PI) / 180
      const endAngleRad = (endAngle * Math.PI) / 180
      
      const x1 = center + radius * Math.cos(startAngleRad)
      const y1 = center + radius * Math.sin(startAngleRad)
      const x2 = center + radius * Math.cos(endAngleRad)
      const y2 = center + radius * Math.sin(endAngleRad)
      
      const largeArcFlag = angle > 180 ? 1 : 0
      
      const pathData = [
        `M ${center} ${center}`,
        `L ${x1} ${y1}`,
        `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
        'Z'
      ].join(' ')
      
      const innerPathData = [
        `M ${center + innerRadius * Math.cos(startAngleRad)} ${center + innerRadius * Math.sin(startAngleRad)}`,
        `A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 1 ${center + innerRadius * Math.cos(endAngleRad)} ${center + innerRadius * Math.sin(endAngleRad)}`,
        `L ${x2} ${y2}`,
        `A ${radius} ${radius} 0 ${largeArcFlag} 0 ${x1} ${y1}`,
        'Z'
      ].join(' ')
      
      currentAngle += angle
      
      return {
        ...item,
        percentage,
        pathData: innerPathData,
        angle: startAngle + angle / 2
      }
    })
    
    return { segments, total, center }
  }, [data, size, innerRadius])

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center" style={{ width: size, height: size }}>
        <p className="text-gray-500 dark:text-gray-400">No data available</p>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-6">
      <div className="relative">
        <svg width={size} height={size} className="transform -rotate-90">
          {segments.map((segment, index) => (
            <path
              key={index}
              d={segment.pathData}
              fill={segment.color}
              className="hover:opacity-80 transition-opacity cursor-pointer"
            >
              <title>{`${segment.label}: ${segment.value} (${segment.percentage.toFixed(1)}%)`}</title>
            </path>
          ))}
        </svg>
        
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">{total}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Total</div>
          </div>
        </div>
      </div>
      
      {showLabels && (
        <div className="space-y-2">
          {segments.map((segment, index) => (
            <div key={index} className="flex items-center gap-2">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: segment.color }}
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">
                {segment.label}
                {showPercentages && (
                  <span className="text-gray-500 dark:text-gray-400 ml-1">
                    ({segment.percentage.toFixed(1)}%)
                  </span>
                )}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}