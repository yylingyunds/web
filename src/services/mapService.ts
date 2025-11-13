import { getApiConfig } from '../config/api'

// 高德地图服务
export class MapService {
  private map: any = null
  private markers: any[] = []
  private apiKey: string = ''

  constructor() {
    const config = getApiConfig()
    this.apiKey = config.amapApiKey || ''
  }

  // 初始化地图
  initMap(containerId: string, center: [number, number] = [116.397428, 39.90923]): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!window.AMap) {
        reject(new Error('高德地图API未加载，请检查API Key配置'))
        return
      }

      try {
        this.map = new window.AMap.Map(containerId, {
          zoom: 13,
          center: center,
          viewMode: '3D',
        })

        this.map.on('complete', () => {
          resolve()
        })
      } catch (error) {
        reject(error)
      }
    })
  }

  // 添加标记点
  addMarker(lng: number, lat: number, title: string, icon?: string): any {
    if (!this.map) return null

    const marker = new window.AMap.Marker({
      position: [lng, lat],
      title: title,
      icon: icon,
    })

    marker.setMap(this.map)
    this.markers.push(marker)
    return marker
  }

  // 清除所有标记
  clearMarkers(): void {
    this.markers.forEach(marker => {
      marker.setMap(null)
    })
    this.markers = []
  }

  // 设置地图中心
  setCenter(lng: number, lat: number): void {
    if (this.map) {
      this.map.setCenter([lng, lat])
    }
  }

  // 地理编码（地址转坐标）
  async geocode(address: string): Promise<{ lng: number; lat: number } | null> {
    return new Promise((resolve, reject) => {
      if (!window.AMap) {
        reject(new Error('高德地图API未加载'))
        return
      }

      const geocoder = new window.AMap.Geocoder({
        city: '全国',
      })

      geocoder.getLocation(address, (status: string, result: any) => {
        if (status === 'complete' && result.geocodes.length > 0) {
          const location = result.geocodes[0].location
          resolve({ lng: location.lng, lat: location.lat })
        } else {
          reject(new Error('地理编码失败'))
        }
      })
    })
  }

  // 逆地理编码（坐标转地址）
  async reverseGeocode(lng: number, lat: number): Promise<string> {
    return new Promise((resolve, reject) => {
      if (!window.AMap) {
        reject(new Error('高德地图API未加载'))
        return
      }

      const geocoder = new window.AMap.Geocoder()

      geocoder.getAddress([lng, lat], (status: string, result: any) => {
        if (status === 'complete' && result.regeocode) {
          resolve(result.regeocode.formattedAddress)
        } else {
          reject(new Error('逆地理编码失败'))
        }
      })
    })
  }

  // 路线规划
  async planRoute(
    start: [number, number],
    end: [number, number],
    waypoints?: [number, number][]
  ): Promise<any> {
    return new Promise((resolve, reject) => {
      if (!window.AMap) {
        reject(new Error('高德地图API未加载'))
        return
      }

      const driving = new window.AMap.Driving({
        map: this.map,
        panel: 'route-panel',
      })

      driving.search(
        new window.AMap.LngLat(start[0], start[1]),
        new window.AMap.LngLat(end[0], end[1]),
        (status: string, result: any) => {
          if (status === 'complete' && result.routes && result.routes.length > 0) {
            resolve(result)
          } else {
            reject(new Error('路线规划失败'))
          }
        }
      )
    })
  }

  // 销毁地图
  destroy(): void {
    if (this.map) {
      this.map.destroy()
      this.map = null
    }
    this.clearMarkers()
  }
}

// 扩展Window类型
declare global {
  interface Window {
    AMap: any
  }
}

export const mapService = new MapService()

