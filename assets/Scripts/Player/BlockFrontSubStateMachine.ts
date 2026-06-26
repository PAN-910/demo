import DirectionSubStateMachine from '../../Base/DirectionSubStateMachine'
import StateMachine from '../../Base/StateMachine'
import { DIRECTION_ENUM } from '../../Enum'
import State from '../../Base/State'

/**
 * 正面被阻挡动画资源的基础路径
 * 所有方向的正面被阻挡动画都在 texture/player/blockfront 目录下
 */
const BASE_URL = 'texture/player/blockfront'

/**
 * @module BlockFrontSubStateMachine
 * @description 玩家正面被子状态机 - 管理玩家正面被阻挡时的动画
 *
 * 职责：
 * 1. 为四个方向分别创建正面被阻挡的动画状态
 * 2. 当玩家尝试向正面移动但遇到障碍物时播放此动画
 *
 * 动画特点：
 * - 单次播放（Normal模式）- 阻挡表情是一次性动作，播放完就停止
 * - 四个方向都有独立动画 - 角色面向不同方向时，被正面阻挡的表情不同
 *
 * 与其他模块的关系：
 * - 继承 DirectionSubStateMachine，获得按方向管理动画的能力
 * - 被 PlayerStateMachine 在 initStateMachines() 中创建并注册
 *
 * 使用场景：
 * 当玩家按方向键移动时，如果前方有障碍物（墙、门、敌人等），
 * PlayerManager 的 willBlock() 方法检测到后会设置 state = BLOCKFRONT 触发此状态机
 *
 * 触发条件详解：
 * - 玩家朝上 → 按上键 → 前方有障碍 → 播放 blockfront 动画
 * - 玩家朝下 → 按下键 → 前方有障碍 → 播放 blockfront 动画
 * - 玩家朝左 → 按左键 → 前方有障碍 → 播放 blockfront 动画
 * - 玩家朝右 → 按右键 → 前方有障碍 → 播放 blockfront 动画
 *
 * 注意：这里的"正面"指的是玩家当前朝向的方向，
 * 即玩家试图向前移动的方向与当前朝向一致时的阻挡情况
 *
 * 动画播放完毕后自动回归 IDLE 状态（由 PlayerStateMachine 的 initAnimationEvent 处理）
 *
 * 资源路径示例：
 * - 朝上时正面被挡: texture/player/blockfront/top
 * - 朝下时正面被挡: texture/player/blockfront/bottom
 * - 朝左时正面被挡: texture/player/blockfront/left
 * - 朝右时正面被挡: texture/player/blockfront/right
 */
export default class BlockFrontSubStateMachine extends DirectionSubStateMachine {
  /**
   * constructor - 构造函数，初始化所有方向的正面被阻挡动画状态
   * @param fsm - 所属的状态机实例（PlayerStateMachine）
   *
   * 初始化内容：
   * 创建四个方向的 State 对象，每个 State 包含：
   * - fsm: 状态机引用
   * - path: 动画资源路径
   */
  constructor(fsm: StateMachine) {
    super(fsm)

    // 创建朝上时正面被阻挡的状态 - 当玩家朝上并前方有障碍时使用
    this.stateMachines.set(DIRECTION_ENUM.TOP, new State(fsm, `${BASE_URL}/top`))

    // 创建朝下时正面被阻挡的状态 - 当玩家朝下并前方有障碍时使用
    this.stateMachines.set(DIRECTION_ENUM.BOTTOM, new State(fsm, `${BASE_URL}/bottom`))

    // 创建朝左时正面被阻挡的状态 - 当玩家朝左并前方有障碍时使用
    this.stateMachines.set(DIRECTION_ENUM.LEFT, new State(fsm, `${BASE_URL}/left`))

    // 创建朝右时正面被阻挡的状态 - 当玩家朝右并前方有障碍时使用
    this.stateMachines.set(DIRECTION_ENUM.RIGHT, new State(fsm, `${BASE_URL}/right`))
  }
}