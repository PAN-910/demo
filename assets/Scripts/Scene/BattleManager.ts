/**
 * @module BattleManager
 * @description 战斗场景管理器 - 游戏核心玩法场景
 * 
 * 职责：
 * 1. 管理战斗场景的整个生命周期
 * 2. 加载关卡配置并创建所有游戏对象
 * 3. 处理关卡切换、重新开始
 * 4. 管理玩家、敌人、陷阱、门等所有实体
 * 5. 监听全局事件（玩家移动结束、显示烟雾等）
 * 
 * 游戏流程：
 * 菜单 → Loading → Start(点击开始) → Battle(战斗)
 * 
 * 使用方式：
 * 作为 Component 添加到 Battle 场景的 Canvas 节点上
 */

import { _decorator, Component, Node, director } from 'cc'
import DataManager, { IRecord } from '../../Runtime/DataManager'
import Levels, { ILevel } from '../../Levels'
import { DIRECTION_ENUM, ENTITY_STATE_ENUM, ENTITY_TYPE_ENUM, EVENT_ENUM, SCENE_ENUM } from '../../Enum'
import { WoodenSkeletonManager } from '../WoodenSkeleton/WoodenSkeletonManager'
import { createUINode } from '../../Utils'
import { TILE_HEIGHT, TILE_WIDTH } from '../TIle/TileManager'
import { PlayerManager } from '../Player/PlayerManager'
import { TileMapManager } from '../TIle/TileMapManager'
import { DoorManager } from '../Door/DoorManager'
import EventManager from '../../Runtime/EventManager'
import { BurstManager } from '../Burst/BurstManager'
import SpikesManager from '../Spikes/SpikesManager'
import { IronSkeletonManager } from '../IronSkeleton/IronSkeletonManager'
import FaderManager from '../../Runtime/FaderManager'
import { SmokeManager } from '../Smoke/SmokeManager'
import { ShakeManager } from '../Shake/ShakeManager'

const { ccclass } = _decorator

// @ts-ignore
window?.vConsole && (window.vConsole.$dom.style.display = 'none')  // 隐藏 vConsole（调试工具）

/**
 * 战斗场景管理器类
 * 继承自 Cocos Component，使用 @ccclass 装饰器
 */
@ccclass('BattleManager')
export class BattleManager extends Component {
  private level: ILevel  // 当前关卡配置数据
  private stage: Node = null  // 游戏舞台节点（所有游戏对象的父节点）
  private smokeLayer: Node = null  // 烟雾效果层（单独一层用于显示烟雾）
  private hasInited = false  // 是否已初始化过（第一次入场 fade 效果不同）

  /**
   * onLoad - 组件加载时调用
   * 职责：
   * 1. 预加载开始场景（用于返回菜单）
   * 2. 初始化关卡索引为 1
   * 3. 注册所有需要监听的事件
   */
  onLoad() {
    director.preloadScene(SCENE_ENUM.Start)  // 预加载开始场景
    DataManager.Instance.levelIndex = 1  // 从第 1 关开始

    // 注册事件监听
    EventManager.Instance.on(EVENT_ENUM.RESTART_LEVEL, this.initLevel, this)  // 重新开始关卡
    EventManager.Instance.on(EVENT_ENUM.NEXT_LEVEL, this.nextLevel, this)  // 进入下一关
    EventManager.Instance.on(EVENT_ENUM.PLAYER_MOVE_END, this.checkArrived, this)  // 玩家移动结束
    EventManager.Instance.on(EVENT_ENUM.SHOW_SMOKE, this.generateSmoke, this)  // 显示烟雾效果
    EventManager.Instance.on(EVENT_ENUM.RECORD_STEP, this.record, this)  // 记录步骤（用于撤回）
    EventManager.Instance.on(EVENT_ENUM.REVOKE_STEP, this.revoke, this)  // 撤回步骤
    EventManager.Instance.on(EVENT_ENUM.QUIT_BATTLE, this.quitBattle, this)  // 退出战斗
  }

  /**
   * onDestroy - 组件销毁时调用
   * 职责：
   * 1. 注销所有事件监听（避免内存泄漏）
   * 2. 清空事件管理器
   */
  onDestroy() {
    // 注销事件监听
    EventManager.Instance.off(EVENT_ENUM.RESTART_LEVEL, this.initLevel)
    EventManager.Instance.off(EVENT_ENUM.NEXT_LEVEL, this.nextLevel)
    EventManager.Instance.off(EVENT_ENUM.PLAYER_MOVE_END, this.checkArrived)
    EventManager.Instance.off(EVENT_ENUM.SHOW_SMOKE, this.generateSmoke)
    EventManager.Instance.off(EVENT_ENUM.RECORD_STEP, this.record)
    EventManager.Instance.off(EVENT_ENUM.REVOKE_STEP, this.revoke)
    EventManager.Instance.off(EVENT_ENUM.QUIT_BATTLE, this.quitBattle)

    EventManager.Instance.clear()  // 清空所有事件
  }

  /**
   * start - 组件启动时调用
   * 职责：
   * 1. 创建游戏舞台
   * 2. 初始化关卡
   */
  start() {
    this.generateStage()  // 创建舞台节点
    this.initLevel()  // 初始化关卡
  }

  /**
   * initLevel - 初始化关卡（可重复调用用于切换关卡）
   * 流程：
   * 1. 读取关卡配置
   * 2. 淡入效果（第一次用 mask，之后用 fadeIn）
   * 3. 清空上一关数据
   * 4. 并行创建所有游戏对象（地图、敌人、陷阱等）
   * 5. 创建玩家
   * 6. 淡出效果
   */
  async initLevel() {
    const level = Levels['level' + DataManager.Instance.levelIndex]  // 读取关卡配置
    if (level) {
      // 根据是否第一次初始化选择 fade 效果
      if (this.hasInited) {
        await FaderManager.Instance.fadeIn()  // 非第一次：淡入
      } else {
        await FaderManager.Instance.mask()  // 第一次：黑屏遮罩
      }

      this.clearLevel()  // 清空上一关数据
      // 保存新关卡数据
      this.level = level
      // 地图信息存入 DataManager（供其他系统使用）
      DataManager.Instance.mapInfo = this.level.mapInfo
      DataManager.Instance.mapRowCount = this.level.mapInfo.length || 0  // 地图行数
      DataManager.Instance.mapColumnCount = this.level.mapInfo[0]?.length || 0  // 地图列数
      
      // 并行创建所有游戏对象（提高加载速度）
      await Promise.all([
        this.generateTileMap(),      // 创建地图瓦片
        this.generateBursts(),       // 创建地裂
        this.generateSpikes(),       // 创建尖刺
        this.generateSmokeLayer(),   // 创建烟雾层
        this.generateDoor(),         // 创建门
        this.generateEnemies(),      // 创建敌人
      ])
      await this.generatePlayer()  // 创建玩家
      await FaderManager.Instance.fadeOut()  // 淡出黑屏
      this.hasInited = true  // 标记已初始化
    } else {
      // 关卡配置不存在，返回菜单
      this.quitBattle()
    }
  }

  /**
   * quitBattle - 退出战斗场景
   * 流程：
   * 1. 销毁当前节点
   * 2. 加载开始菜单场景
   */
  quitBattle() {
    this.node.destroy()  // 销毁战斗场景节点
    director.loadScene(SCENE_ENUM.Start)  // 加载开始场景
  }

  /**
   * clearLevel - 清空当前关卡数据
   * 流程：
   * 1. 销毁舞台下所有子节点（玩家、敌人、瓦片等）
   * 2. 重置 DataManager 数据
   */
  clearLevel() {
    this.stage.destroyAllChildren()  // 销毁所有游戏对象
    DataManager.Instance.reset()  // 重置数据中心
  }

  /**
   * generateStage - 创建游戏舞台
   * 舞台是所有游戏对象的父节点，用于统一管理
   * 添加 ShakeManager 组件实现屏幕震动效果
   */
  generateStage() {
    this.stage = createUINode()  // 创建 UI 节点
    this.stage.setParent(this.node)  // 设为当前节点的子节点
    this.stage.setSiblingIndex(2)  // 设置层级顺序
    this.stage.addComponent(ShakeManager)  // 添加屏幕震动组件
  }

  /**
   * generateTileMap - 创建地图瓦片
   * 流程：
   * 1. 创建瓦片容器节点
   * 2. 添加 TileMapManager 组件
   * 3. 初始化瓦片（根据 mapInfo 创建所有瓦片）
   * 4. 调整地图位置（居中显示）
   */
  async generateTileMap() {
    const node = createUINode()
    node.setParent(this.stage)
    const tileMapManager = node.addComponent(TileMapManager)
    await tileMapManager.init()  // 创建所有瓦片
    this.adaptMapPos()  // 调整地图位置
  }

  /**
   * adaptMapPos - 调整地图位置到屏幕中央
   * 计算方式：
   * - X 偏移：地图宽度 / 2
   * - Y 偏移：地图高度 / 2 + 80（额外偏移）
   */
  adaptMapPos() {
    const { mapRowCount, mapColumnCount } = DataManager.Instance
    const disX = (TILE_WIDTH * mapRowCount) / 2  // X 方向偏移
    const disY = (TILE_HEIGHT * mapColumnCount) / 2 + 80  // Y 方向偏移
    this.stage.getComponent(ShakeManager).stop()  // 停止震动
    this.stage.setPosition(-disX, disY)  // 设置位置
  }

  /**
   * generatePlayer - 创建玩家
   * 流程：
   * 1. 创建玩家节点
   * 2. 添加 PlayerManager 组件
   * 3. 初始化玩家数据
   * 4. 存入 DataManager（供敌人 AI 等使用）
   * 5. 触发玩家出生事件
   */
  async generatePlayer() {
    const node = createUINode()
    node.setParent(this.stage)
    const playerManager = node.addComponent(PlayerManager)

    await playerManager.init(this.level.player)  // 初始化玩家
    DataManager.Instance.player = playerManager  // 保存玩家引用
    EventManager.Instance.emit(EVENT_ENUM.PLAYER_BORN, true)  // 触发玩家出生事件
  }

  /**
   * generateEnemies - 创建所有敌人
   * 流程：
   * 1. 清空敌人数组
   * 2. 遍历关卡配置的敌人列表
   * 3. 根据敌人类型创建对应的 Manager（木骷髅/铁骷髅）
   * 4. 并行初始化所有敌人
   * 5. 存入 DataManager（供玩家攻击等使用）
   */
  async generateEnemies() {
    DataManager.Instance.enemies = []  // 清空敌人数组
    const promises = []  // 存储所有初始化 Promise
    
    for (let i = 0; i < this.level.enemies.length; i++) {
      const enemy = this.level.enemies[i]
      const node = createUINode()
      node.setParent(this.stage)
      // 根据类型选择 Manager 类
      const Manager = enemy.type === ENTITY_TYPE_ENUM.SKELETON_WOODEN ? WoodenSkeletonManager : IronSkeletonManager
      const manager = node.addComponent(Manager)
      promises.push(manager.init(enemy))  // 初始化敌人
      DataManager.Instance.enemies.push(manager)  // 保存敌人引用
    }

    await Promise.all(promises)  // 并行等待所有敌人初始化完成
  }

  /**
   * generateBursts - 创建所有地裂
   * 流程类似 generateEnemies
   */
  async generateBursts() {
    const promises = []
    for (let i = 0; i < this.level.bursts.length; i++) {
      const burst = this.level.bursts[i]
      const node = createUINode()
      node.setParent(this.stage)
      const burstManager = node.addComponent(BurstManager)
      promises.push(burstManager.init(burst))
      DataManager.Instance.bursts.push(burstManager)
    }
    await Promise.all(promises)
  }

  /**
   * generateSpikes - 创建所有尖刺
   * 流程类似 generateEnemies
   */
  async generateSpikes() {
    const promises = []
    for (let i = 0; i < this.level.spikes.length; i++) {
      const spikes = this.level.spikes[i]
      const node = createUINode()
      node.setParent(this.stage)
      const spikesManager = node.addComponent(SpikesManager)
      promises.push(spikesManager.init(spikes))
      DataManager.Instance.spikes.push(spikesManager)
    }
    await Promise.all(promises)
  }

  /**
   * generateDoor - 创建出口门
   * 流程：
   * 1. 创建门节点
   * 2. 添加 DoorManager 组件
   * 3. 初始化门数据
   * 4. 存入 DataManager
   */
  async generateDoor() {
    const node = createUINode()
    node.setParent(this.stage)
    const doorManager = node.addComponent(DoorManager)
    await doorManager.init(this.level.door)
    DataManager.Instance.door = doorManager
  }

  /**
   * generateSmoke - 在指定位置生成烟雾
   * @param x - X 坐标（网格坐标）
   * @param y - Y 坐标（网格坐标）
   * @param direction - 烟雾方向
   * 
   * 对象池思想：
   * - 优先复用已死亡的烟雾
   * - 没有可用烟雾时才创建新的
   * - 避免频繁创建销毁节点
   */
  async generateSmoke(x: number, y: number, direction: DIRECTION_ENUM) {
    // 尝试复用已死亡的烟雾（对象池）
    const item = DataManager.Instance.smokes.find((smoke: SmokeManager) => smoke.state === ENTITY_STATE_ENUM.DEATH)
    if (item) {
      // 复用现有烟雾
      item.x = x
      item.y = y
      item.node.setPosition(item.x * TILE_WIDTH - TILE_WIDTH * 1.5, -item.y * TILE_HEIGHT + TILE_HEIGHT * 1.5)
      item.direction = direction
      item.state = ENTITY_STATE_ENUM.IDLE
    } else {
      // 创建新烟雾
      const node = createUINode()
      node.setParent(this.smokeLayer)
      const smokeManager = node.addComponent(SmokeManager)
      await smokeManager.init({
        x,
        y,
        direction,
        state: ENTITY_STATE_ENUM.IDLE,
        type: ENTITY_TYPE_ENUM.SMOKE,
      })
      DataManager.Instance.smokes.push(smokeManager)
    }
  }

  async generateSmokeLayer() {
    this.smokeLayer = createUINode()
    this.smokeLayer.setParent(this.stage)
  }

  nextLevel() {
    DataManager.Instance.levelIndex++
    this.initLevel()
  }

  /***
   * 检查玩家是否到达门的位置
   */
  checkArrived() {
    const { x: doorX, y: doorY, state: doorState } = DataManager.Instance.door
    const { x: playerX, y: playerY } = DataManager.Instance.player
    if (doorX === playerX && doorY === playerY && doorState === ENTITY_STATE_ENUM.DEATH) {
      EventManager.Instance.emit(EVENT_ENUM.NEXT_LEVEL)
    }
  }

  record() {
    const item: IRecord = {
      player: {
        x: DataManager.Instance.player.targetX,
        y: DataManager.Instance.player.targetY,
        state:
          DataManager.Instance.player.state === ENTITY_STATE_ENUM.IDLE ||
          DataManager.Instance.player.state === ENTITY_STATE_ENUM.DEATH ||
          DataManager.Instance.player.state === ENTITY_STATE_ENUM.AIRDEATH
            ? DataManager.Instance.player.state
            : ENTITY_STATE_ENUM.IDLE,
        direction: DataManager.Instance.player.direction,
        type: DataManager.Instance.player.type,
      },
      door: {
        x: DataManager.Instance.door.x,
        y: DataManager.Instance.door.y,
        state: DataManager.Instance.door.state,
        direction: DataManager.Instance.door.direction,
        type: DataManager.Instance.door.type,
      },
      enemies: DataManager.Instance.enemies.map(({ x, y, state, direction, type }) => {
        return {
          x,
          y,
          state,
          direction,
          type,
        }
      }),
      spikes: DataManager.Instance.spikes.map(({ x, y, count, type }) => {
        return {
          x,
          y,
          count,
          type,
        }
      }),
      bursts: DataManager.Instance.bursts.map(({ x, y, state, direction, type }) => {
        return {
          x,
          y,
          state,
          direction,
          type,
        }
      }),
    }

    DataManager.Instance.records.push(item)
  }

  revoke() {
    const data = DataManager.Instance.records.pop()
    if (data) {
      DataManager.Instance.player.x = DataManager.Instance.player.targetX = data.player.x
      DataManager.Instance.player.y = DataManager.Instance.player.targetY = data.player.y
      DataManager.Instance.player.state = data.player.state
      DataManager.Instance.player.direction = data.player.direction

      for (let i = 0; i < data.enemies.length; i++) {
        const item = data.enemies[i]
        DataManager.Instance.enemies[i].x = item.x
        DataManager.Instance.enemies[i].y = item.y
        DataManager.Instance.enemies[i].state = item.state
        DataManager.Instance.enemies[i].direction = item.direction
      }

      for (let i = 0; i < data.spikes.length; i++) {
        const item = data.spikes[i]
        DataManager.Instance.spikes[i].x = item.x
        DataManager.Instance.spikes[i].y = item.y
        DataManager.Instance.spikes[i].count = item.count
      }

      for (let i = 0; i < data.bursts.length; i++) {
        const item = data.bursts[i]
        DataManager.Instance.bursts[i].x = item.x
        DataManager.Instance.bursts[i].y = item.y
        DataManager.Instance.bursts[i].state = item.state
      }

      DataManager.Instance.door.x = data.door.x
      DataManager.Instance.door.y = data.door.y
      DataManager.Instance.door.state = data.door.state
      DataManager.Instance.door.direction = data.door.direction
    } else {
      //TODO 播放游戏音频嘟嘟嘟
    }
  }
}
