import DirectionSubStateMachine from '../../Base/DirectionSubStateMachine'
import StateMachine from '../../Base/StateMachine'
import { DIRECTION_ENUM } from '../../Enum'
import State from '../../Base/State'

/**
 * 空中死亡动画资源的基础路径
 * 所有方向的空中死亡动画都在 texture/player/airdeath 目录下
 */
const BASE_URL = 'texture/player/airdeath'

/**
 * @module AirDeathSubStateMachine
 * @description 玩家空中死亡子状态机 - 管理玩家空中死亡（被刺死）时的动画
 *
 * 职责：
 * 1. 为四个方向分别创建空中死亡的动画状态
 * 2. 当玩家踩到尖刺陷阱时播放此动画
 *
 * 动画特点：
 * - 单次播放（Normal模式）- 死亡是一次性动作
 * - 四个方向都有独立动画 - 角色面向不同方向时，空中死亡姿势不同
 * - 播放后不回归 IDLE - 死亡后保持在死亡状态
 *
 * 与其他模块的关系：
 * - 继承 DirectionSubStateMachine，获得按方向管理动画的能力
 * - 被 PlayerStateMachine 在 initStateMachines() 中创建并注册
 *
 * 使用场景：
 * 当玩家移动到尖刺陷阱（Spikes）位置时触发
 * SpikesManager 检测到玩家踩入后会发出事件通知玩家死亡
 *
 * 与 DeathSubStateMachine 的区别：
 * - DeathSubStateMachine: 正常死亡（被敌人攻击致死）
 * - AirDeathSubStateMachine: 空中死亡（踩到尖刺陷阱）
 * - 两种死亡可能有不同的视觉效果和动画表现
 *
 * 触发方式：
 * SpikesManager 检测到玩家位置与陷阱重叠
 * → 发出事件通知玩家
 * → PlayerManager 设置 state = ENTITY_STATE_ENUM.AIRDEATH
 * → PlayerStateMachine.run() 检测到 AIRDEATH 触发器为 true
 * → 切换到 AirDeathSubStateMachine
 *
 * 注意事项：
 * - 此状态是"最终状态"，进入后不会自动切换回其他状态
 * - 只有重新加载游戏才能退出此状态
 * - 不在 initAnimationEvent 的白名单中，所以不会自动回归 IDLE
 *
 * 资源路径示例：
 * - 朝上时空中死亡: texture/player/airdeath/top
 * - 朝下时空中死亡: texture/player/airdeath/bottom
 * - 朝左时空中死亡: texture/player/airdeath/left
 * - 朝右时空中死亡: texture/player/airdeath/right
 */
export default class AirDeathSubStateMachine extends DirectionSubStateMachine {
  /**
   * constructor - 构造函数，初始化所有方向的空中死亡动画状态
   * @param fsm - 所属的状态机实例（PlayerStateMachine）
   */
  constructor(fsm: StateMachine) {
    super(fsm)

    // 创建朝上时的空中死亡状态
    this.stateMachines.set(DIRECTION_ENUM.TOP, new State(fsm, `${BASE_URL}/top`))

    // 创建朝下时的空中死亡状态
    this.stateMachines.set(DIRECTION_ENUM.BOTTOM, new State(fsm, `${BASE_URL}/bottom`))

    // 创建朝左时的空中死亡状态
    this.stateMachines.set(DIRECTION_ENUM.LEFT, new State(fsm, `${BASE_URL}/left`))

    // 创建朝右时的空中死亡状态
    this.stateMachines.set(DIRECTION_ENUM.RIGHT, new State(fsm, `${BASE_URL}/right`))
  }
}