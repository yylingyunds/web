import { useEffect, useRef } from 'react'
import { Spin, message } from 'antd'
import { mapService } from '../services/mapService'
import { getApiConfig } from '../config/api'
import type { ItineraryItem } from '../types'

interface MapComponentProps {
  itineraries: ItineraryItem[]
}

const MapComponent: React.FC<MapComponentProps> = ({ itineraries }) => {
  const mapContainer = useRef<HTMLDivElement>(null)
  const mapInitialized = useRef(false)
  const mapContainerId = useRef(`map-container-${Date.now()}`)

  useEffect(() => {
    if (!mapContainer.current) return

    const config = getApiConfig()
    if (!config.amapApiKey) {
      message.warning('未配置高德地图API Key，请在设置页面配置')
      return
    }

    // 设置容器ID
    if (mapContainer.current) {
      mapContainer.current.id = mapContainerId.current
    }

    // 初始化地图
    const initMap = async () => {
      try {
        // 如果地图已初始化，清除旧的标记
        if (mapInitialized.current) {
          mapService.clearMarkers()
        }

        // 设置地图中心为第一个行程项的位置，如果没有则使用默认位置
        const center: [number, number] = itineraries.length > 0
          ? [itineraries[0].location.lng, itineraries[0].location.lat]
          : [116.397428, 39.90923]

        // 如果地图未初始化，创建新地图
        if (!mapInitialized.current) {
          await mapService.initMap(mapContainerId.current, center)
          mapInitialized.current = true
        } else {
          // 如果地图已初始化，更新中心点
          mapService.setCenter(center[0], center[1])
        }

        // 添加标记点
        itineraries.forEach(item => {
          if (item.location.lat && item.location.lng) {
            mapService.addMarker(
              item.location.lng,
              item.location.lat,
              item.name,
              undefined
            )
          }
        })
      } catch (error: any) {
        message.error(error.message || '地图初始化失败')
      }
    }

    // 检查高德地图API是否已加载
    if (window.AMap) {
      initMap()
    } else {
      // 等待API加载
      const checkInterval = setInterval(() => {
        if (window.AMap) {
          clearInterval(checkInterval)
          initMap()
        }
      }, 100)

      // 超时处理
      setTimeout(() => {
        clearInterval(checkInterval)
        if (!window.AMap) {
          message.error('高德地图API加载超时，请检查网络连接')
        }
      }, 5000)
    }

    return () => {
      // 不清除地图，只清除标记
      if (mapInitialized.current) {
        mapService.clearMarkers()
      }
    }
  }, [itineraries])

  if (itineraries.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <p>还没有行程安排，无法显示地图</p>
      </div>
    )
  }

  return (
    <div>
      <div
        ref={mapContainer}
        style={{ width: '100%', height: '600px', border: '1px solid #d9d9d9' }}
      />
    </div>
  )
}

export default MapComponent

