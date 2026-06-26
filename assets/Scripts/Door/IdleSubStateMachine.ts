import DirectionSubStateMachine from '../../Base/DirectionSubStateMachine'
import StateMachine from '../../Base/StateMachine'
import { DIRECTION_ENUM } from '../../Enum'
import State from '../../Base/State'

/**
 * 门待机动画资源的基础路径
 * 所有方向的门待机动画都在 texture/door/idle 目录下
 */
const BASE_URL = 'texture/door/idle'

/**
 * @module IdleSubStateMachine (Door)
 * @description 门待机子状态机 - 管理门关闭时的动画
 *
 * 职责：
 * 1. 为四个方向分别创建门关闭时的动画状态
 * 2. 根据当前方向自动选择正确的动画
 *
 * 动画特点：
 * - 循环播放（Loop模式）- 门关闭状态是持续显示的
 * - 四个方向都有独立动画 - 门朝向不同方向时显示不同的关闭姿态
 *
 * 与其他模块的关系：
 * - 继承 DirectionSubStateMachine，获得按方向管理动画的能力
 * - 被 DoorStateMachine 在 initStateMachines() 中创建并注册
 *
 * 注意事项：
 * - TOP 和 BOTTOM 方向使用相同的动画（top）
 * - LEFT 和 RIGHT 方向使用相同的动画（left）
 * - 这是因为门只有两种视觉形态：横向和纵向
 *
 * 资源路径示例：
 * - 纵向门（上下）：texture/door/idle/top
 * - 横向门（左右）：texture/door/idle/left
 */
export default class IdleSubStateMachine extends DirectionSubStateMachine {
  /**
   * constructor - 构造函数，初始化所有方向的门待机动画状态
   * @param fsm - 所属的状态机实例（DoorStateMachine）
   */
  constructor(fsm: StateMachine) {
    super(fsm)

    // 创建上方方向的待机状态 - 门纵向放置（上下方向）
    this.stateMachines.set(DIRECTION_ENUM.TOP, new State(fsm, `${BASE_URL}/top`))

    // 创建下方方向的待机状态 - 门纵向放置（与上方相同）
    this.stateMachines.set(DIRECTION_ENUM.BOTTOM, new State(fsm, `${BASE_URL}/top`))

    // 创建左方方向的待机状态 - 门横向放置（左右方向）
    this.stateMachines.set(DIRECTION_ENUM.LEFT, new State(fsm, `${BASE_URL}/left`))

    // 创建右方方向的待机状态 - 门横向放置（与左方相同）
    this.stateMachines.set(DIRECTION_ENUM.RIGHT, new State(fsm, `${BASE_URL}/left`))
  }
}