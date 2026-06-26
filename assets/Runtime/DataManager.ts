/**
 * @module DataManager
 * @description 全局数据管理器 - 游戏状态的核心数据中心
 * 
 * 设计模式：单例模式
 * 作用：存储和管理整个游戏的全局状态数据
 * 
 * 管理的数据类型：
 * 1. 地图数据：mapInfo（关卡原始数据）、tileInfo（实例化的瓦片管理器）
 * 2. 实体引用：玩家、敌人、陷阱、门、烟雾等
 * 3. 关卡信息：当前关卡索引、地图行列数
 * 4. 撤回数据：records（记录每一步的状态用于撤回）
 * 
 * 使用场景：
 * - BattleManager 加载关卡时读取数据
 * - 敌人 AI 查找玩家位置
 * - 碰撞检测查询实体位置
 * - 撤回功能恢复历史状态
 */

import Singleton from '../Base/Singleton'
import { ILevel, ITile } from '../Levels'
import { PlayerManager } from '../Scripts/Player/PlayerManager'
import { TileManager } from '../Scripts/TIle/TileManager'
import { DoorManager } from '../Scripts/Door/DoorManager'
import { EnemyManager } from '../Base/EnemyManager'
import { BurstManager } from '../Scripts/Burst/BurstManager'
import SpikesManager from '../Scripts/Spikes/SpikesManager'
import { SmokeManager } from '../Scripts/Smoke/SmokeManager'

/**
 * 撤回记录类型（排除 mapInfo 的关卡数据）
 * 用于保存每一步的状态，实现撤回功能
 */
export type IRecord = Omit<ILevel, 'mapInfo'>

/**
 * 全局数据管理器
 */
export default class DataManager extends Singleton {
  // 获取单例实例的静态方法
  static get Instance() {
    return super.GetInstance<DataManager>()
  }

  // ========== 活动实体引用 ==========
  player: PlayerManager           // 玩家管理器
  enemies: EnemyManager[]         // 敌人管理器数组
  spikes: SpikesManager[]         // 地刺陷阱数组
  bursts: BurstManager[]          // 地裂陷阱数组
  door: DoorManager               // 门管理器
  smokes: SmokeManager[]          // 烟雾效果数组
  
  // ========== 地图信息 ==========
  mapRowCount: number             // 地图行数
  mapColumnCount: number          // 地图列数
  levelIndex: number = 1          // 当前关卡索引（从 1 开始）
  mapInfo: Array<Array<ITile>> = []        // 关卡的描述数据（原始配置）
  tileInfo: Array<Array<TileManager>> = [] // 实例化出来的 tileManager 实例（运行时对象）
  //TileManager[][] = Array<Array<TileManager>>
  // ========== 游戏历史 ==========
  records: IRecord[]  // 撤回数据栈（保存每一步的状态）

  /**
   * 私有构造函数（单例模式）
   * 防止外部直接 new，只能通过 Instance 访问
   */
  private constructor() {
    super()
    this.reset()  // 初始化时清空所有数据
  }

  /**
   * 重置所有数据
   * 调用时机：
   * - 游戏初始化
   * - 切换关卡
   * - 重新开始关卡
   */
  reset() {
    // 清空地图信息
    this.mapInfo = []
    this.tileInfo = []
    this.mapRowCount = 0
    this.mapColumnCount = 0

    // 清空活动元素信息
    this.player = null
    this.enemies = []
    this.spikes = []
    this.bursts = []
    this.door = null
    this.smokes = []

    // 清空撤回记录
    this.records = []
  }
}
