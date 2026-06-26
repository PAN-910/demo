import DirectionSubStateMachine from '../../Base/DirectionSubStateMachine'
import StateMachine from '../../Base/StateMachine'
import { DIRECTION_ENUM } from '../../Enum'
import State from '../../Base/State'

/**
 * 左转时被阻挡动画资源的基础路径
 * 所有方向的左转被阻挡动画都在 texture/player/blockturnleft 目录下
 */
const BASE_URL = 'texture/player/blockturnleft'

/**
 * @module BlockTurnLeftSubStateMachine
 * @description 玩家左转被子状态机 - 管理玩家左转时被阻挡时的动画
 *
 * 职责：
 * 1. 为四个方向分别创建左转被阻挡的动画状态
 * 2. 当玩家尝试左转但遇到某种限制时播放此动画
 *
 * 动画特点：
 * - 单次播放（Normal模式）- 阻挡表情是一次性动作
 * - 四个方向都有独立动画 - 角色面向不同方向时，左转被阻挡的表情不同
 *
 * 与其他模块的关系：
 * - 继承 DirectionSubStateMachine，获得按方向管理动画的能力
 * - 被 PlayerStateMachine 在 initStateMachines() 中创建并注册
 *
 * 使用场景：
 * 当玩家按"左转"按钮时，如果左转操作被限制或遇到特殊情况，
 * PlayerManager 会设置 state = BLOCKTURNLEFT 触发此状态机
 *
 * 注意：这个状态的触发条件比较特殊，
 * 可能是在某些特定关卡规则下，玩家不能自由转身时使用
 *
 * 动画播放完毕后自动回归 IDLE 状态（由 PlayerStateMachine 的 initAnimationEvent 处理）
 *
 * 资源路径示例：
 * - 朝上时左转被挡: texture/player/blockturnleft/top
 * - 朝下时左转被挡: texture/player/blockturnleft/bottom
 * - 朝左时左转被挡: texture/player/blockturnleft/left
 * - 朝右时左转被挡: texture/player/blockturnleft/right
 */
export default class BlockTurnLeftSubStateMachine extends DirectionSubStateMachine {
  /**
   * constructor - 构造函数，初始化所有方向的左转被阻挡动画状态
   * @param fsm - 所属的状态机实例（PlayerStateMachine）
   */
  constructor(fsm: StateMachine) {
    super(fsm)

    // 创建朝上时左转被阻挡的状态
    this.stateMachines.set(DIRECTION_ENUM.TOP, new State(fsm, `${BASE_URL}/top`))

    // 创建朝下时左转被阻挡的状态
    this.stateMachines.set(DIRECTION_ENUM.BOTTOM, new State(fsm, `${BASE_URL}/bottom`))

    // 创建朝左时左转被阻挡的状态
    this.stateMachines.set(DIRECTION_ENUM.LEFT, new State(fsm, `${BASE_URL}/left`))

    // 创建朝右时左转被阻挡的状态
    this.stateMachines.set(DIRECTION_ENUM.RIGHT, new State(fsm, `${BASE_URL}/right`))
  }
}