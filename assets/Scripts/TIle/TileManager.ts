/**
 * @module TileManager
 * @description 地图瓦片管理器 - 管理单个瓦片的显示和属性
 * 
 * 职责：
 * 1. 初始化瓦片的外观（贴图、尺寸）
 * 2. 设置瓦片的类型属性（可移动、可转身）
 * 3. 计算瓦片在屏幕上的位置
 * 
 * 瓦片类型：
 * - 墙壁类：不可移动、不可转身
 * - 悬崖类：不可移动、可以转身
 * - 地板类：可以移动、可以转身
 */

import { _decorator, Component, Sprite, UITransform, SpriteFrame } from 'cc'
import { TILE_TYPE_ENUM } from '../../Enum'
const { ccclass } = _decorator

/**
 * 瓦片宽度常量（像素）
 * 用于计算瓦片在屏幕上的位置
 */
export const TILE_WIDTH = 55
/**
 * 瓦片高度常量（像素）
 * 用于计算瓦片在屏幕上的位置
 */
export const TILE_HEIGHT = 55

/**
 * 地图瓦片管理器
 * 每个瓦片都有自己的类型和属性
 */
@ccclass('TileManager')
export class TileManager extends Component {
  type: TILE_TYPE_ENUM  // 瓦片类型（墙、地板、悬崖等）
  moveable: boolean  // 是否可以移动到该瓦片
  turnable: boolean  // 是否可以在该瓦片上转身

  /**
   * init - 初始化瓦片
   * @param type - 瓦片类型
   * @param spriteFrame - 瓦片贴图
   * @param i - 瓦片列索引（X）
   * @param j - 瓦片行索引（Y）
   * 
   * 流程：
   * 1. 设置瓦片类型
   * 2. 根据类型设置可移动性和可转身性
   * 3. 设置贴图和尺寸
   * 4. 计算并设置瓦片位置
   */
  async init(type: TILE_TYPE_ENUM, spriteFrame: SpriteFrame, i: number, j: number) {
    this.type = type  // 保存瓦片类型
    
    // 根据瓦片类型设置移动和转身属性
    if (
      this.type === TILE_TYPE_ENUM.WALL_LEFT_TOP ||   // 左上角墙
      this.type === TILE_TYPE_ENUM.WALL_ROW ||        // 横向墙
      this.type === TILE_TYPE_ENUM.WALL_RIGHT_TOP ||   // 右上角墙
      this.type === TILE_TYPE_ENUM.WALL_LEFT_BOTTOM || // 左下角墙
      this.type === TILE_TYPE_ENUM.WALL_RIGHT_BOTTOM || // 右下角墙
      this.type === TILE_TYPE_ENUM.WALL_COLUMN         // 纵向墙
    ) {
      // 墙壁：不可移动、不可转身
      this.moveable = false
      this.turnable = false
    } else if (
      this.type === TILE_TYPE_ENUM.CLIFF_LEFT ||     // 悬崖左端
      this.type === TILE_TYPE_ENUM.CLIFF_CENTER ||   // 悬崖中间
      this.type === TILE_TYPE_ENUM.CLIFF_RIGHT       // 悬崖右端
    ) {
      // 悬崖：不可移动、可以转身（用于转身绕路）
      this.moveable = false
      this.turnable = true
    } else if (this.type === TILE_TYPE_ENUM.FLOOR) {
      // 地板：可以移动、可以转身
      this.moveable = true
      this.turnable = true
    }

    // 设置瓦片外观
    const uiTransform = this.getComponent(UITransform)  // 获取变换组件
    const sprite = this.node.addComponent(Sprite)  // 添加精灵组件
    sprite.spriteFrame = spriteFrame  // 设置贴图
    uiTransform.setContentSize(TILE_WIDTH, TILE_HEIGHT)  // 设置尺寸
    
    // 设置瓦片位置（屏幕坐标）
    // i * TILE_WIDTH：列索引 × 瓦片宽度 = X 坐标
    // -j * TILE_HEIGHT：行索引 × 瓦片高度（负数因为屏幕 Y 轴向上）
    this.node.setPosition(i * TILE_WIDTH, -j * TILE_HEIGHT)
  }
}
