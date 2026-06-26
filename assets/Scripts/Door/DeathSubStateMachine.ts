import DirectionSubStateMachine from '../../Base/DirectionSubStateMachine'
import StateMachine from '../../Base/StateMachine'
import { DIRECTION_ENUM } from '../../Enum'
import State from '../../Base/State'

/**
 * 门死亡（打开）动画资源的基础路径
 * 所有方向的门打开动画都在 texture/door/death 目录下
 */
const BASE_URL = 'texture/door/death'

/**
 * @module DeathSubStateMachine (Door)
 * @description 门死亡（打开）子状态机 - 管理门打开时的动画
 *
 * 职责：
 * 1. 为四个方向分别创建门打开时的动画状态
 * 2. 根据当前方向自动选择正确的动画
 *
 * 动画特点：
 * - 单次播放（Normal模式）- 门打开是一次性动作
 * - 四个方向使用相同的动画 - 门打开后的效果都是一样的
 *
 * 与其他模块的关系：
 * - 继承 DirectionSubStateMachine，获得按方向管理动画的能力
 * - 被 DoorStateMachine 在 initStateMachines() 中创建并注册
 *
 * 使用场景：
 * 当所有敌人被消灭后，DoorManager 的 onOpen 方法设置 state = DEATH
 * 触发此状态机播放门打开动画
 *
 * 注意事项：
 * - 所有四个方向都使用同一个动画资源
 * - 这是因为门打开后的视觉效果与方向无关
 *
 * 资源路径示例：
 * - 所有方向：texture/door/death（无子目录区分）
 */
export default class DeathSubStateMachine extends DirectionSubStateMachine {
  /**
   * constructor - 构造函数，初始化所有方向的门打开动画状态
   * @param fsm - 所属的状态机实例（DoorStateMachine）
   */
  constructor(fsm: StateMachine) {
    super(fsm)

    // 所有四个方向都使用同一个动画资源
    // 因为门打开后的视觉效果与方向无关

    // 上方方向
    this.stateMachines.set(DIRECTION_ENUM.TOP, new State(fsm, `${BASE_URL}`))

    // 下方方向
    this.stateMachines.set(DIRECTION_ENUM.BOTTOM, new State(fsm, `${BASE_URL}`))

    // 左方方向
    this.stateMachines.set(DIRECTION_ENUM.LEFT, new State(fsm, `${BASE_URL}`))

    // 右方方向
    this.stateMachines.set(DIRECTION_ENUM.RIGHT, new State(fsm, `${BASE_URL}`))
  }
}