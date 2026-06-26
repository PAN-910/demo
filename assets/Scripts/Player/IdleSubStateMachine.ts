import DirectionSubStateMachine from '../../Base/DirectionSubStateMachine'
import StateMachine from '../../Base/StateMachine'
import { DIRECTION_ENUM } from '../../Enum'
import State from '../../Base/State'
import { AnimationClip } from 'cc'

/**
 * 待机动画资源的基础路径
 * 所有方向的待机动画都在 texture/player/idle 目录下
 * 子目录：top(上)、bottom(下)、left(左)、right(右)
 */
const BASE_URL = 'texture/player/idle'

/**
 * @module IdleSubStateMachine
 * @description 玩家待机子状态机 - 管理玩家待机时的动画
 *
 * 职责：
 * 1. 为四个方向分别创建待机动画状态
 * 2. 每个方向都有独立的待机动画（因为角色朝向不同时，待机姿势不同）
 *
 * 动画特点：
 * - 循环播放（Loop模式）- 待机是持续的动作
 * - 四个方向都有独立动画 - 角色面向不同方向时显示不同的待机姿势
 *
 * 与其他模块的关系：
 * - 继承 DirectionSubStateMachine，获得按方向管理动画的能力
 * - 被 PlayerStateMachine 在 initStateMachines() 中创建并注册
 *
 * 资源路径示例：
 * - 上方待机: texture/player/idle/top
 * - 下方待机: texture/player/idle/bottom
 * - 左方待机: texture/player/idle/left
 * - 右方待机: texture/player/idle/right
 */
export default class IdleSubStateMachine extends DirectionSubStateMachine {
  /**
   * constructor - 构造函数，初始化所有方向的待机动画状态
   * @param fsm - 所属的状态机实例（PlayerStateMachine）
   *
   * 初始化内容：
   * 创建四个方向的 State 对象，每个 State 包含：
   * - fsm: 状态机引用
   * - path: 动画资源路径
   * - mode: 动画循环模式（Loop = 循环播放）
   */
  constructor(fsm: StateMachine) {
    super(fsm)

    // 创建上方待机状态 - 当玩家朝上时使用
    this.stateMachines.set(DIRECTION_ENUM.TOP, new State(
      fsm,
      `${BASE_URL}/top`,                    // 动画资源路径
      AnimationClip.WrapMode.Loop            // 循环播放模式
    ))

    // 创建下方待机状态 - 当玩家朝下时使用
    this.stateMachines.set(DIRECTION_ENUM.BOTTOM, new State(
      fsm,
      `${BASE_URL}/bottom`,                 // 动画资源路径
      AnimationClip.WrapMode.Loop            // 循环播放模式
    ))

    // 创建左方待机状态 - 当玩家朝左时使用
    this.stateMachines.set(DIRECTION_ENUM.LEFT, new State(
      fsm,
      `${BASE_URL}/left`,                   // 动画资源路径
      AnimationClip.WrapMode.Loop            // 循环播放模式
    ))

    // 创建右方待机状态 - 当玩家朝右时使用
    this.stateMachines.set(DIRECTION_ENUM.RIGHT, new State(
      fsm,
      `${BASE_URL}/right`,                  // 动画资源路径
      AnimationClip.WrapMode.Loop            // 循环播放模式
    ))
  }
}