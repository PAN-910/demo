import DirectionSubStateMachine from '../../Base/DirectionSubStateMachine'
import StateMachine from '../../Base/StateMachine'
import { DIRECTION_ENUM } from '../../Enum'
import State from '../../Base/State'

/**
 * 铁骷髅死亡动画资源的基础路径
 * 所有方向的铁骷髅死亡动画都在 texture/ironskeleton/death 目录下
 */
const BASE_URL = 'texture/ironskeleton/death'

/**
 * @module DeathSubStateMachine (IronSkeleton)
 * @description 铁骷髅死亡子状态机 - 管理铁骷髅被杀死时的动画
 *
 * 职责：
 * 1. 为四个方向分别创建铁骷髅的死亡动画状态
 * 2. 根据当前方向自动选择正确的动画
 *
 * 动画特点：
 * - 单次播放（Normal模式）- 死亡是一次性动作
 * - 四个方向都有独立动画 - 铁骷髅朝向不同方向时死亡姿势不同
 * - 播放后不回归 IDLE - 死亡后保持在死亡状态
 *
 * 与其他模块的关系：
 * - 继承 DirectionSubStateMachine，获得按方向管理动画的能力
 * - 被 IronSkeletonStateMachine 在 initStateMachines() 中创建并注册
 *
 * 使用场景：
 * 当玩家攻击铁骷髅导致其死亡时触发
 * PlayerManager 发出 ATTACK_ENEMY 事件 → 敌人收到后设置 state = DEATH
 *
 * 注意事项：
 * - 此状态是"最终状态"，进入后不会自动切换回其他状态
 * - 只有重新加载游戏才能退出此状态
 *
 * 资源路径示例：
 * - 朝上时死亡: texture/ironskeleton/death/top
 * - 朝下时死亡: texture/ironskeleton/death/bottom
 * - 朝左时死亡: texture/ironskeleton/death/left
 * - 朝右时死亡: texture/ironskeleton/death/right
 */
export default class DeathSubStateMachine extends DirectionSubStateMachine {
  /**
   * constructor - 构造函数，初始化所有方向的铁骷髅死亡动画状态
   * @param fsm - 所属的状态机实例（IronSkeletonStateMachine）
   */
  constructor(fsm: StateMachine) {
    super(fsm)

    // 创建上方方向的死亡状态 - 当铁骷髅朝上被杀时使用
    this.stateMachines.set(DIRECTION_ENUM.TOP, new State(fsm, `${BASE_URL}/top`))

    // 创建下方方向的死亡状态 - 当铁骷髅朝下被杀时使用
    this.stateMachines.set(DIRECTION_ENUM.BOTTOM, new State(fsm, `${BASE_URL}/bottom`))

    // 创建左方方向的死亡状态 - 当铁骷髅朝左被杀时使用
    this.stateMachines.set(DIRECTION_ENUM.LEFT, new State(fsm, `${BASE_URL}/left`))

    // 创建右方方向的死亡状态 - 当铁骷髅朝右被杀时使用
    this.stateMachines.set(DIRECTION_ENUM.RIGHT, new State(fsm, `${BASE_URL}/right`))
  }
}