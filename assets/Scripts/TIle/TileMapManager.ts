/**
 * @module TileMapManager
 * @description 地图瓦片管理器 - 管理整个地图的瓦片创建
 * 
 * 职责：
 * 1. 从 DataManager 读取地图配置
 * 2. 加载瓦片贴图资源
 * 3. 遍历地图配置创建所有瓦片
 * 4. 处理瓦片贴图的随机变化（美化地图）
 * 
 * 地图结构：
 * - mapInfo: 二维数组，包含每个格子的类型和贴图编号
 * - tileInfo: 存储创建好的 TileManager 实例（用于碰撞检测）
 */

import { _decorator, Component } from 'cc'
import DataManager from '../../Runtime/DataManager'
import { ResourceManager } from '../../Runtime/ResourceManager'
import { createUINode, randomByRange } from '../../Utils'
import { TileManager } from './TileManager'
const { ccclass } = _decorator

/**
 * 地图瓦片管理器
 * 负责创建整个关卡的地图
 */
@ccclass('TileMapManager')
export class TileMapManager extends Component {
  /**
   * init - 初始化地图
   * 流程：
   * 1. 获取地图配置
   * 2. 加载瓦片贴图资源
   * 3. 遍历地图配置创建瓦片
   * 4. 处理贴图随机变化
   * 5. 保存瓦片引用到 DataManager
   */
  async init() {
    const { mapInfo } = DataManager.Instance  // 获取地图配置
    DataManager.Instance.tileInfo = []  // 初始化瓦片信息数组
    
    // 加载瓦片贴图资源（异步）
    const spriteFrames = await ResourceManager.Instance.loadDir('texture/tile/tile/')
    
    // 遍历地图的每一行
    for (let i = 0; i < mapInfo.length; i++) {
      const column = mapInfo[i]  // 获取第 i 行的数据
      DataManager.Instance.tileInfo[i] = []  // 初始化该行的瓦片数组
      
      // 遍历该行的每一列
      for (let j = 0; j < column.length; j++) {
        const item = column[j]  // 获取该格子的配置
        
        // 跳过空白格子（不创建瓦片）
        if (item.src === null || item.type === null) {
          continue
        }

        // 计算贴图编号（处理随机变化）
        // number 为 1、5、9 的 tile 有多种图片，随机挑一张
        // i%2 和 j%2 仅仅是为了让随机的个数少一点，
        // 这样就保留更多的纯色砖块，地面看起来不会太突兀
        let number = item.src  // 基础贴图编号
        if (number === 1 && i % 2 === 0 && j % 2 === 1) {
          // 地板：偶行奇列时随机变化
          number += randomByRange(0, 4)  // 0-3 的随机数
        } else if (number === 5 && i % 2 === 0 && j % 2 === 1) {
          // 纵向墙：偶行奇列时随机变化
          number += randomByRange(0, 4)
        } else if (number === 9 && i % 2 === 0 && j % 2 === 1) {
          // 横向墙：偶行奇列时随机变化
          number += randomByRange(0, 4)
        }

        // 查找对应的贴图资源
        const imgSrc = `tile (${number})`  // 构造资源名称
        const spriteFrame = spriteFrames.find(item => item.name === imgSrc) || spriteFrames[0]
        //从已加载的图片数组中，找到"名字匹配"的那张图片，如果没有找到，默认使用第一张图片
        const type = item.type  // 获取瓦片类型
        
        // 创建瓦片节点
        const tile = createUINode()  // 创建 UI 节点
        const tileManager = tile.addComponent(TileManager)  // 添加瓦片管理器
        tileManager.init(type, spriteFrame, i, j)  // 初始化瓦片
        tile.setParent(this.node)  // 设为当前节点的子节点
        
        // 保存瓦片引用到 DataManager（供碰撞检测使用）
        DataManager.Instance.tileInfo[i][j] = tileManager
      }
    }
  }
}
