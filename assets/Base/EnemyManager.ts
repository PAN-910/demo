/**
 * @module EnemyManager
 * @description 敌人基类 - 管理所有敌人的通用行为
 * 
 * 核心功能：
 * 1. 自动面向玩家（根据玩家所在象限调整朝向）
 * 2. 死亡状态管理
 * 3. 事件监听与清理
 * 
 * AI 逻辑：
 * - 监听玩家移动结束事件
 * - 计算玩家相对于敌人的位置
 * - 根据象限和距离决定朝向（水平优先 or 垂直优先）
 * 
 * 继承关系：
 * EntityManager → EnemyManager → WoodenSkeletonManager/IronSkeletonManager
 */

import { _decorator } from 'cc'
import { DIRECTION_ENUM, ENTITY_STATE_ENUM, EVENT_ENUM } from '../Enum'
import { IEntity } from '../Levels'
import DataManager from '../Runtime/DataManager'
import EventManager from '../Runtime/EventManager'
import { EntityManager } from './EntityManager'
const { ccclass } = _decorator

/**
 * 敌人管理器基类
 */
@ccclass('EnemyManager')
export class EnemyManager extends EntityManager {
  /**
   * 初始化敌人
   * @param params - 敌人初始化参数
   */
  init(params: IEntity) {
    // 调用父类初始化
    super.init(params)
    
    // 注册事件监听
    EventManager.Instance.on(EVENT_ENUM.PLAYER_BORN, this.onChangeDirection, this)      // 玩家出生时调整朝向
    EventManager.Instance.on(EVENT_ENUM.ATTACK_ENEMY, this.onDead, this)                // 被攻击时死亡
    EventManager.Instance.on(EVENT_ENUM.PLAYER_MOVE_END, this.onChangeDirection, this)  // 玩家移动后调整朝向

    // 初始化时立即调整一次朝向
    this.onChangeDirection(true)
  }

  /**
   * 组件销毁时清理事件监听
   * 防止内存泄漏
   */
  onDestroy() {
    super.onDestroy()
    EventManager.Instance.off(EVENT_ENUM.PLAYER_BORN, this.onChangeDirection)
    EventManager.Instance.off(EVENT_ENUM.ATTACK_ENEMY, this.onDead)
    EventManager.Instance.off(EVENT_ENUM.PLAYER_MOVE_END, this.onChangeDirection)
  }

  /**
   * 根据玩家位置调整敌人朝向
   * @param init - 是否为初始化调用（初始化时强制调整）
   * 
   * 象限判断逻辑：
   * 以敌人为原点建立坐标系：
   *        第二象限 | 第一象限
   *      (左上)    |   (右上)
   *    ------------+------------
   *      第三象限 | 第四象限
   *      (左下)    |   (右下)
   * 
   * 方向选择规则：
   * - 比较水平距离 (disX) 和垂直距离 (disY)
   * - 距离大的方向优先（更显眼的朝向）
   */
  onChangeDirection(init = false) {
    // 死亡状态或未找到玩家时不调整
    if (this.state === ENTITY_STATE_ENUM.DEATH || !DataManager.Instance.player) {
      return
    }
    
    const { x: playerX, y: playerY } = DataManager.Instance.player
    const disX = Math.abs(playerX - this.x)  // 水平距离
    const disY = Math.abs(playerY - this.y)  // 垂直距离

    // 确保敌人在初始化时调整一次 direction
    // 如果玩家在对角线上且不是初始化，则不调整（避免频繁切换方向）
    if (disX === disY && !init) {
      return
    }

    // 第一象限：玩家在右上方
    if (playerX >= this.x && playerY <= this.y) {
      this.direction = disX >= disY ? DIRECTION_ENUM.RIGHT : DIRECTION_ENUM.TOP

    // 第二象限：玩家在左上方
    } else if (playerX <= this.x && playerY <= this.y) {
      this.direction = disX >= disY ? DIRECTION_ENUM.LEFT : DIRECTION_ENUM.TOP

    // 第三象限：玩家在左下方
    } else if (playerX <= this.x && playerY >= this.y) {
      this.direction = disX >= disY ? DIRECTION_ENUM.LEFT : DIRECTION_ENUM.BOTTOM

    // 第四象限：玩家在右下方
    } else if (playerX >= this.x && playerY >= this.y) {
      this.direction = disX >= disY ? DIRECTION_ENUM.RIGHT : DIRECTION_ENUM.BOTTOM
    }
  }

  /**
   * 处理死亡事件
   * @param id - 攻击者的 ID（用于识别是否攻击了自己）
   */
  onDead(id: string) {
    // 已死亡则忽略
    if (this.state === ENTITY_STATE_ENUM.DEATH) {
      return
    }
    // ID 匹配才死亡（确保只响应攻击自己的事件）
    if (this.id === id) {
      this.state = ENTITY_STATE_ENUM.DEATH
    }
  }
}
