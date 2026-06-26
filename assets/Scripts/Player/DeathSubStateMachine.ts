import DirectionSubStateMachine from '../../Base/DirectionSubStateMachine'
import StateMachine from '../../Base/StateMachine'
import { DIRECTION_ENUM } from '../../Enum'
import State from '../../Base/State'

/**
 * 死亡动画资源的基础路径
 * 所有方向的死亡动画都在 texture/player/death 目录下
 */
const BASE_URL = 'texture/player/death'

/**
 * @module DeathSubStateMachine
 * @description 玩家死亡子状态机 - 管理玩家正常死亡时的动画
 *
 * 职责：
 * 1. 为四个方向分别创建死亡的动画状态
 * 2. 当玩家受到致命伤害时播放此动画
 *
 * 动画特点：
 * - 单次播放（Normal模式）- 死亡是一次性动作
 * - 四个方向都有独立动画 - 角色面向不同方向时，死亡姿势不同
 * - 播放后不回归 IDLE - 死亡后保持在死亡状态
 *
 * 与其他模块的关系：
 * - 继承 DirectionSubStateMachine，获得按方向管理动画的能力
 * - 被 PlayerStateMachine 在 initStateMachines() 中创建并注册
 *
 * 使用场景：
 * 当敌人攻击玩家导致玩家死亡时，PlayerManager 设置 state = DEATH 触发此状态机
 *
 * 触发方式：
 * EventManager.Instance.emit(EVENT_ENUM.ATTACK_PLAYER)
 * → PlayerManager.onDead()
 * → this.state = ENTITY_STATE_ENUM.DEATH
 * → PlayerStateMachine.run() 检测到 DEATH 触发器为 true
 * → 切换到 DeathSubStateMachine
 *
 * 注意事项：
 * - 此状态是"最终状态"，进入后不会自动切换回其他状态
 * - 只有重新加载游戏才能退出此状态
 * - 不在 initAnimationEvent 的白名单中（block/turn/attack），所以不会自动回归 IDLE
 *
 * 资源路径示例：
 * - 朝上时死亡: texture/player/death/top
 * - 朝下时死亡: texture/player/death/bottom
 * - 朝左时死亡: texture/player/death/left
 * - 朝右时死亡: texture/player/death/right
 */
export default class DeathSubStateMachine extends DirectionSubStateMachine {
  /**
   * constructor - 构造函数，初始化所有方向的死亡动画状态
   * @param fsm - 所属的状态机实例（PlayerStateMachine）
   */
  constructor(fsm: StateMachine) {
    super(fsm)

    // 创建朝上时的死亡状态
    this.stateMachines.set(DIRECTION_ENUM.TOP, new State(fsm, `${BASE_URL}/top`))

    // 创建朝下时的死亡状态
    this.stateMachines.set(DIRECTION_ENUM.BOTTOM, new State(fsm, `${BASE_URL}/bottom`))

    // 创建朝左时的死亡状态
    this.stateMachines.set(DIRECTION_ENUM.LEFT, new State(fsm, `${BASE_URL}/left`))

    // 创建朝右时的死亡状态
    this.stateMachines.set(DIRECTION_ENUM.RIGHT, new State(fsm, `${BASE_URL}/right`))
  }
}