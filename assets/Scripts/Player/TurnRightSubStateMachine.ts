import DirectionSubStateMachine from '../../Base/DirectionSubStateMachine'
import StateMachine from '../../Base/StateMachine'
import { DIRECTION_ENUM } from '../../Enum'
import State from '../../Base/State'

/**
 * 向右转动画资源的基础路径
 * 所有方向的向右转动画都在 texture/player/turnright 目录下
 */
const BASE_URL = 'texture/player/turnright'

/**
 * @module TurnRightSubStateMachine
 * @description 玩家向右转子状态机 - 管理玩家向右转时的动画
 *
 * 职责：
 * 1. 为四个方向分别创建向右转的动画状态
 * 2. 无论玩家当前朝向哪个方向，按下"右转"按钮时都播放此动画
 *
 * 动画特点：
 * - 单次播放（Normal模式）- 转身是一次性动作
 * - 四个方向都有独立动画 - 角色从不同朝向开始向右转，动作不同
 *
 * 与其他模块的关系：
 * - 继承 DirectionSubStateMachine，获得按方向管理动画的能力
 * - 被 PlayerStateMachine 在 initStateMachines() 中创建并注册
 * - 当玩家按下"右转"按钮时，PlayerManager 设置 state = TURNRIGHT 触发此状态机
 *
 * 使用场景：
 * 玩家点击屏幕上的"右转"按钮时触发
 * 动画播放完毕后自动回归 IDLE 状态（由 PlayerStateMachine 的 initAnimationEvent 处理）
 *
 * 资源路径示例：
 * - 从上方开始右转: texture/player/turnright/top
 * - 从下方开始右转: texture/player/turnright/bottom
 * - 从左方开始右转: texture/player/turnright/left
 * - 从右方开始右转: texture/player/turnright/right
 */
export default class TurnRightSubStateMachine extends DirectionSubStateMachine {
  /**
   * constructor - 构造函数，初始化所有方向的向右转动画状态
   * @param fsm - 所属的状态机实例（PlayerStateMachine）
   *
   * 初始化内容：
   * 创建四个方向的 State 对象，每个 State 包含：
   * - fsm: 状态机引用
   * - path: 动画资源路径
   */
  constructor(fsm: StateMachine) {
    super(fsm)

    // 创建从上方开始的右转状态 - 当玩家当前朝上并按右转时使用
    this.stateMachines.set(DIRECTION_ENUM.TOP, new State(fsm, `${BASE_URL}/top`))

    // 创建从下方开始的右转状态 - 当玩家当前朝下并按右转时使用
    this.stateMachines.set(DIRECTION_ENUM.BOTTOM, new State(fsm, `${BASE_URL}/bottom`))

    // 创建从左方开始的右转状态 - 当玩家当前朝左并按右转时使用
    this.stateMachines.set(DIRECTION_ENUM.LEFT, new State(fsm, `${BASE_URL}/left`))

    // 创建从右方开始的右转状态 - 当玩家当前朝右并按右转时使用
    this.stateMachines.set(DIRECTION_ENUM.RIGHT, new State(fsm, `${BASE_URL}/right`))
  }
}