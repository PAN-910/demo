/**
 * @module ResourceManager
 * @description 资源加载管理器 - 统一管理游戏资源加载
 * 
 * 设计模式：单例模式
 * 作用：封装 Cocos Creator 的资源加载 API，提供 Promise 化的异步加载接口
 * 
 * 核心功能：
 * 1. loadRes - 加载单个资源
 * 2. loadDir - 加载整个目录的资源
 * 
 * 资源路径约定：
 * - 所有可动态加载的资源必须放在 assets/resources/ 目录下
 * - 路径不需要写扩展名
 * - 例如：'texture/player/idle/top' 对应 assets/resources/texture/player/idle/top.png
 * 
 * 使用示例：
 * // 加载单个资源
 * const spriteFrame = await ResourceManager.Instance.loadRes('texture/player/idle/top')
 * 
 * // 加载整个目录
 * const spriteFrames = await ResourceManager.Instance.loadDir('texture/player/idle/top')
 */

import { _decorator, resources, SpriteFrame } from 'cc'
import Singleton from '../Base/Singleton'
const { ccclass } = _decorator

/**
 * 资源管理器
 */
@ccclass('ResourceManager')
export class ResourceManager extends Singleton {
  // 获取单例实例
  static get Instance() {
    return super.GetInstance<ResourceManager>()
  }

  /**
   * 加载单个资源
   * @param path - 资源路径（相对于 assets/resources/）
   * @param type - 资源类型（默认：SpriteFrame）
   * @returns Promise<SpriteFrame> 加载的资源对象
   * 
   * 示例：
   * const frame = await ResourceManager.Instance.loadRes('texture/tile/tile/tile (1)')
   */
  loadRes(path: string, type: typeof SpriteFrame = SpriteFrame) {
    return new Promise<SpriteFrame>((resolve, reject) => {
      resources.load<SpriteFrame>(path, type, (err, res) => {
        if (err) {
          reject(err)  // 加载失败
          return
        }
        resolve(res)   // 加载成功
      })
    })
  }

  /**
   * 加载目录下的所有资源
   * @param path - 目录路径（相对于 assets/resources/）
   * @param type - 资源类型（默认：SpriteFrame）
   * @returns Promise<SpriteFrame[]> 加载的资源数组
   * 
   * 示例：
   * const frames = await ResourceManager.Instance.loadDir('texture/player/idle/top')
   * // 返回该目录下所有的 SpriteFrame
   */
  loadDir(path: string, type: typeof SpriteFrame = SpriteFrame) {
    return new Promise<SpriteFrame[]>((resolve, reject) => {
      resources.loadDir<SpriteFrame>(path, type, (err, res) => {
        if (err) {
          reject(err)  // 加载失败
          return
        }
        resolve(res)   // 加载成功，返回资源数组
      })
    })
  }
}
