import DirectionSubStateMachine from '../../Base/DirectionSubStateMachine'
import StateMachine from '../../Base/StateMachine'
import { DIRECTION_ENUM } from '../../Enum'
import State from '../../Base/State'
import { AnimationClip } from 'cc'

/**
 * 铁骷髅待机动画资源的基础路径
 * 所有方向的铁骷髅待机动画都在 texture/ironskeleton/idle 目录下
 */
const BASE_URL = 'texture/ironskeleton/idle'

/**
 * @module IdleSubStateMachine (IronSkeleton)
 * @description 铁骷髅待机子状态机 - 管理铁骷髅存活时的动画
 *
 * 职责：
 * 1. 为四个方向分别创建铁骷髅的待机动画状态
 * 2. 根据当前方向自动选择正确的动画
 *
 * 动画特点：
 * - 循环播放（Loop模式）- 待机是持续的动作
 * - 四个方向都有独立动画 - 铁骷髅朝向不同方向时显示不同的待机姿势
 *
 * 与其他模块的关系：
 * - 继承 DirectionSubStateMachine，获得按方向管理动画的能力
 * - 被 IronSkeletonStateMachine 在 initStateMachines() 中创建并注册
 *
 * 资源路径示例：
 * - 上方待机: texture/ironskeleton/idle/top
 * - 下方待机: texture/ironskeleton/idle/bottom
 * - 左方待机: texture/ironskeleton/idle/left
 * - 右方待机: texture/ironskeleton/idle/right
 */
export default class IdleSubStateMachine extends DirectionSubStateMachine {
  /**
   * constructor - 构造函数，初始化所有方向的铁骷髅待机动画状态
   * @param fsm - 所属的状态机实例（IronSkeletonStateMachine）
   */
  constructor(fsm: StateMachine) {
    super(fsm)

    // 创建上方方向的待机状态 - 当铁骷髅朝上时使用
    this.stateMachines.set(DIRECTION_ENUM.TOP, new State(fsm, `${BASE_URL}/top`, AnimationClip.WrapMode.Loop))

    // 创建下方方向的待机状态 - 当铁骷髅朝下时使用
    this.stateMachines.set(DIRECTION_ENUM.BOTTOM, new State(fsm, `${BASE_URL}/bottom`, AnimationClip.WrapMode.Loop))

    // 创建左方方向的待机状态 - 当铁骷髅朝左时使用
    this.stateMachines.set(DIRECTION_ENUM.LEFT, new State(fsm, `${BASE_URL}/left`, AnimationClip.WrapMode.Loop))

    // 创建右方方向的待机状态 - 当铁骷髅朝右时使用
    this.stateMachines.set(DIRECTION_ENUM.RIGHT, new State(fsm, `${BASE_URL}/right`, AnimationClip.WrapMode.Loop))
  }
}