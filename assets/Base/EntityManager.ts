/**
 * @module EntityManager
 * @description 游戏实体基类 - 所有活动单位的基础组件
 * 
 * 作用：
 * 1. 管理实体的基本属性（位置、方向、状态）
 * 2. 集成状态机系统
 * 3. 处理实体在场景中的坐标转换
 * 
 * 实体类型：
 * - PlayerManager（玩家）
 * - EnemyManager（敌人基类）
 *   - WoodenSkeletonManager（木骷髅）
 *   - IronSkeletonManager（铁骷髅）
 * - DoorManager（门）
 * - BurstManager（地裂）
 * - SmokeManager（烟雾）
 * 
 * 坐标系统：
 * - 逻辑坐标：(x, y) 网格坐标，如 (5, 3)
 * - 屏幕坐标：通过公式转换 (x * TILE_WIDTH, -y * TILE_HEIGHT)
 * - 锚点偏移：-1.5 倍瓦片尺寸用于居中对齐
 */

import { _decorator, Component, UITransform, Sprite } from 'cc'
import { DIRECTION_ENUM, DIRECTION_ORDER_ENUM, ENTITY_STATE_ENUM, ENTITY_TYPE_ENUM, PARAMS_NAME_ENUM } from '../Enum'
import { IEntity } from '../Levels'
import { TILE_HEIGHT, TILE_WIDTH } from '../Scripts/TIle/TileManager'
import { randomByLength } from '../Utils'
import StateMachine from './StateMachine'
const { ccclass } = _decorator

/**
 * 实体管理器基类
 * 所有游戏中的活动单位都继承此类
 */
@ccclass('EntityManager')
export class EntityManager extends Component {
  // 实体唯一标识符（12 位随机数字）
  id: string = randomByLength(12)
  
  // 状态机引用
  fsm: StateMachine

  // UI 变换组件（用于设置节点大小）
  protected transform: UITransform
  
  // 私有状态变量
  private _state: ENTITY_STATE_ENUM
  private _direction: DIRECTION_ENUM
  
  // 实体类型
  type: ENTITY_TYPE_ENUM

  // 逻辑坐标（网格坐标）
  x: number
  y: number

  /**
   * 获取方向
   */
  get direction() {
    return this._direction
  }

  /**
   * 设置方向并触发状态机更新
   * setter 机制是状态机流转的入口
   */
  set direction(newDirection) {
    this._direction = newDirection
    // 将方向枚举转换为数字索引，触发状态机参数更新
    this.fsm.setParams(PARAMS_NAME_ENUM.DIRECTION, DIRECTION_ORDER_ENUM[this._direction])
  }

  /**
   * 获取状态
   */
  get state() {
    return this._state
  }

  /**
   * 设置状态并触发状态机更新
   * @param newState - 新的状态（作为状态机参数名）
   */
  set state(newState) {
    this._state = newState
    // 将状态名作为参数名，触发器值设为 true
    this.fsm.setParams(newState, true)
  }

  /**
   * 初始化实体
   * @param params - 实体初始化参数
   */
  init(params: IEntity) {
    // 添加 Sprite 组件用于渲染
    const sprite = this.node.addComponent(Sprite)
    sprite.sizeMode = Sprite.SizeMode.CUSTOM  // 自定义大小模式
    
    // 获取 UITransform 组件
    this.transform = this.getComponent(UITransform)
    // 设置节点大小为 4 倍瓦片（动画需要更大的显示区域）
    this.transform.setContentSize(TILE_WIDTH * 4, TILE_HEIGHT * 4)
    
    // 初始化位置和状态
    this.x = params.x
    this.y = params.y
    this.direction = params.direction  // 触发方向状态机
    this.state = params.state          // 触发行为状态机
  }

  /**
   * 组件销毁回调（由子类扩展）
   */
  onDestroy() {}

  /**
   * 每帧更新：将逻辑坐标转换为屏幕坐标
   * 坐标转换公式：
   * screenX = x * TILE_WIDTH - TILE_WIDTH * 1.5
   * screenY = -y * TILE_HEIGHT + TILE_HEIGHT * 1.5
   */
  update() {
    this.node.setPosition(
      this.x * TILE_WIDTH - TILE_WIDTH * 1.5,   // X 轴：向右为正
      -this.y * TILE_HEIGHT + TILE_HEIGHT * 1.5  // Y 轴：向上为负（Cocos UI 坐标系）
    )
  }
}
