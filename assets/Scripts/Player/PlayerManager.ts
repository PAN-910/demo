/**
 * @module PlayerManager
 * @description 玩家管理器 - 控制玩家的移动、攻击、阻挡检测等核心逻辑
 *
 * 职责：
 * 1. 处理玩家输入（方向键、攻击、转身）
 * 2. 管理玩家位置（x, y 坐标）
 * 3. 碰撞检测（能否移动、能否攻击、能否转身）
 * 4. 与事件系统配合，广播玩家状态变化
 *
 * 与其他模块的关系：
 * - 继承 EntityManager，获得实体共有的状态机、方向管理等能力
 * - 使用 EventManager 订阅玩家控制事件，发布状态变化事件
 * - 使用 DataManager 获取游戏数据（地图、敌人、门等）
 * - 依赖 PlayerStateMachine 管理动画播放
 *
 * 游戏坐标系：
 * - x: 列索引（从左到右递增）
 * - y: 行索引（从上到下递增）
 * - 移动一步 = 1 个格子
 */

import { _decorator } from 'cc'
import EventManager from '../../Runtime/EventManager'
import { CONTROLLER_ENUM, DIRECTION_ENUM, ENTITY_STATE_ENUM, EVENT_ENUM, SHAKE_TYPE_ENUM } from '../../Enum'
import DataManager from '../../Runtime/DataManager'
import { EntityManager } from '../../Base/EntityManager'
import { IEntity } from '../../Levels'
import { PlayerStateMachine } from './PlayerStateMachine'
import { EnemyManager } from '../../Base/EnemyManager'
import { BurstManager } from '../Burst/BurstManager'

const { ccclass } = _decorator

/**
 * 玩家管理器
 * 继承自 EntityManager，拥有实体的基础能力
 * 负责处理玩家的所有逻辑
 */
@ccclass('PlayerManager')
export class PlayerManager extends EntityManager {
  // 移动速度：每帧移动 1/10 格（实现平滑移动动画）
  private readonly speed = 1 / 10

  // 目标位置（玩家要移动到的格子坐标）
  targetX: number
  targetY: number

  // 是否正在移动中（防止移动时重复处理输入）
  isMoving = false

  /**
   * init - 初始化玩家
   * @param params - 玩家初始配置（位置、方向、状态等）
   *
   * 初始化流程：
   * 1. 添加并初始化玩家状态机（用于播放动画）
   * 2. 调用父类 init 初始化基础属性
   * 3. 记录初始目标位置
   * 4. 订阅玩家控制事件和攻击事件
   */
  async init(params: IEntity) {
    // 1. 添加玩家状态机组件并初始化
    this.fsm = this.addComponent(PlayerStateMachine)
    await this.fsm.init()

    // 2. 调用父类 init，初始化位置、方向、状态等基础属性
    super.init(params)

    // 3. 设置目标位置为初始位置（此时玩家不动）
    this.targetX = this.x
    this.targetY = this.y

    // 4. 订阅玩家控制事件（方向键输入）
    EventManager.Instance.on(EVENT_ENUM.PLAYER_CTRL, this.inputProcess, this)

    // 5. 订阅攻击事件（敌人攻击玩家时触发）
    EventManager.Instance.on(EVENT_ENUM.ATTACK_PLAYER, this.onDead, this)
  }

  /**
   * onDestroy - 组件销毁时清理
   * 取消所有事件订阅，防止内存泄漏
   */
  onDestroy() {
    // 调用父类的 onDestroy
    super.onDestroy()

    // 取消订阅玩家控制事件
    EventManager.Instance.off(EVENT_ENUM.PLAYER_CTRL, this.inputProcess)

    // 取消订阅攻击事件
    EventManager.Instance.off(EVENT_ENUM.ATTACK_PLAYER, this.onDead)
  }

  /**
   * update - 每帧更新
   * Cocos 引擎每帧调用此方法
   *
   * 更新流程：
   * 1. 更新玩家的屏幕坐标（平滑移动到目标位置）
   * 2. 调用父类 update（更新动画状态机）
   */
  update() {
    // 1. 逼近目标位置（每帧移动一小步，实现平滑移动效果）
    this.updateXY()

    // 2. 调用父类 update，更新动画状态机
    super.update()
  }

  /**
   * updateXY - 更新玩家坐标（实现平滑移动）
   *
   * 原理：
   * - targetX/targetY 是目标格子坐标
   * - x/y 是玩家当前屏幕位置（小数）
   * - 每帧将 x/y 向 targetX/targetY 逼近一小步
   * - 当距离小于阈值时，认为到达目标，触发移动结束事件
   */
  updateXY() {
    // X 方向：逼近 targetX
    if (this.targetX < this.x) {
      // 目标在左边，向左移动每帧向左移动 0.1 格
      this.x -= this.speed
    } else if (this.targetX > this.x) {
      // 目标在右边，向右移动每帧向右移动 0.1 格
      this.x += this.speed
    }

    // Y 方向：逼近 targetY
    if (this.targetY < this.y) {
      // 目标在上方，向上移动（Y 轴向上为正）每帧向上移动 0.1 格
      this.y -= this.speed
    } else if (this.targetY > this.y) {
      // 目标在下方，向下移动每帧向下移动 0.1 格
      this.y += this.speed
    }

    // 当实际位置和目标位置非常接近时，认为移动完成
    // 阈值为 0.01（约等于 1/100 格）
    if (Math.abs(this.targetX - this.x) < 0.01 && Math.abs(this.targetY - this.y) < 0.01 && this.isMoving) {
      // 精确设置到目标位置
      this.x = this.targetX
      this.y = this.targetY

      // 标记移动结束
      this.isMoving = false

      // 发出移动结束事件，通知其他系统（如敌人 AI、尖刺陷阱等）
      EventManager.Instance.emit(EVENT_ENUM.PLAYER_MOVE_END)
    }
  }

  /**
   * onDead - 处理玩家死亡
   * @param type - 死亡类型（DEATH=地面死亡, AIRDEATH=空中/地裂死亡）
   *
   * 当被敌人攻击或踩到地裂陷阱时调用
   */
  onDead(type: ENTITY_STATE_ENUM) {
    // 设置玩家状态为死亡状态，触发死亡动画
    this.state = type
  }

  /**
   * onAttackShake - 攻击时的屏幕震动
   * @param type - 震动方向类型
   *
   * 玩家攻击敌人时，触发屏幕震动效果
   */
  onAttackShake(type: SHAKE_TYPE_ENUM) {
    EventManager.Instance.emit(EVENT_ENUM.SCREEN_SHAKE, type)
  }

  /**
   * inputProcess - 处理玩家输入（核心输入处理函数）
   * @param inputDirection - 输入的方向
   *
   * 这是玩家控制的核心函数，被 PLAYER_CTRL 事件调用
   *
   * 处理流程：
   * 1. 检查是否能处理输入（不是在移动中、不是死亡状态等）
   * 2. 检查是否能攻击前方敌人
   * 3. 检查前方是否有障碍物
   * 4. 如果都没问题，执行移动或转身
   */
  inputProcess(inputDirection: CONTROLLER_ENUM) {
    // ========== 第1步：检查是否能处理输入 ==========

    // 如果正在移动中，不处理新输入（防止输入堆积）
    if (this.isMoving) {
      return
    }

    // 如果玩家已经死亡或正在攻击中，不处理输入
    if (
      this.state === ENTITY_STATE_ENUM.DEATH ||
      this.state === ENTITY_STATE_ENUM.AIRDEATH ||
      this.state === ENTITY_STATE_ENUM.ATTACK
    ) {
      return
    }

    // ========== 第2步：检查能否攻击敌人 ==========

    // willAttack 检查前方两格是否有敌人
    const id = this.willAttack(inputDirection)
    if (id) {
      // 记录操作（用于撤回功能）
      EventManager.Instance.emit(EVENT_ENUM.RECORD_STEP)

      // 设置状态为攻击
      this.state = ENTITY_STATE_ENUM.ATTACK

      // 通知敌人被攻击
      EventManager.Instance.emit(EVENT_ENUM.ATTACK_ENEMY, id)

      // 通知移动结束
      EventManager.Instance.emit(EVENT_ENUM.PLAYER_MOVE_END)

      // 通知门打开（攻击后门会打开）
      EventManager.Instance.emit(EVENT_ENUM.DOOR_OPEN)

      return
    }

    // ========== 第3步：检查前方是否有障碍物 ==========

    // willBlock 检查移动方向前方是否有障碍
    if (this.willBlock(inputDirection)) {
      // 有障碍，播放屏幕震动效果（根据不同方向震动）
      if (inputDirection === CONTROLLER_ENUM.TOP) {
        EventManager.Instance.emit(EVENT_ENUM.SCREEN_SHAKE, SHAKE_TYPE_ENUM.TOP)
      } else if (inputDirection === CONTROLLER_ENUM.BOTTOM) {
        EventManager.Instance.emit(EVENT_ENUM.SCREEN_SHAKE, SHAKE_TYPE_ENUM.BOTTOM)
      } else if (inputDirection === CONTROLLER_ENUM.LEFT) {
        EventManager.Instance.emit(EVENT_ENUM.SCREEN_SHAKE, SHAKE_TYPE_ENUM.LEFT)
      } else if (inputDirection === CONTROLLER_ENUM.RIGHT) {
        EventManager.Instance.emit(EVENT_ENUM.SCREEN_SHAKE, SHAKE_TYPE_ENUM.RIGHT)
      } else if (inputDirection === CONTROLLER_ENUM.TURNLEFT && this.direction === DIRECTION_ENUM.TOP) {
        EventManager.Instance.emit(EVENT_ENUM.SCREEN_SHAKE, SHAKE_TYPE_ENUM.LEFT)
      } else if (inputDirection === CONTROLLER_ENUM.TURNLEFT && this.direction === DIRECTION_ENUM.LEFT) {
        EventManager.Instance.emit(EVENT_ENUM.SCREEN_SHAKE, SHAKE_TYPE_ENUM.BOTTOM)
      } else if (inputDirection === CONTROLLER_ENUM.TURNLEFT && this.direction === DIRECTION_ENUM.BOTTOM) {
        EventManager.Instance.emit(EVENT_ENUM.SCREEN_SHAKE, SHAKE_TYPE_ENUM.RIGHT)
      } else if (inputDirection === CONTROLLER_ENUM.TURNLEFT && this.direction === DIRECTION_ENUM.RIGHT) {
        EventManager.Instance.emit(EVENT_ENUM.SCREEN_SHAKE, SHAKE_TYPE_ENUM.TOP)
      } else if (inputDirection === CONTROLLER_ENUM.TURNRIGHT && this.direction === DIRECTION_ENUM.TOP) {
        EventManager.Instance.emit(EVENT_ENUM.SCREEN_SHAKE, SHAKE_TYPE_ENUM.RIGHT)
      } else if (inputDirection === CONTROLLER_ENUM.TURNRIGHT && this.direction === DIRECTION_ENUM.LEFT) {
        EventManager.Instance.emit(EVENT_ENUM.SCREEN_SHAKE, SHAKE_TYPE_ENUM.TOP)
      } else if (inputDirection === CONTROLLER_ENUM.TURNRIGHT && this.direction === DIRECTION_ENUM.BOTTOM) {
        EventManager.Instance.emit(EVENT_ENUM.SCREEN_SHAKE, SHAKE_TYPE_ENUM.LEFT)
      } else if (inputDirection === CONTROLLER_ENUM.TURNRIGHT && this.direction === DIRECTION_ENUM.RIGHT) {
        EventManager.Instance.emit(EVENT_ENUM.SCREEN_SHAKE, SHAKE_TYPE_ENUM.BOTTOM)
      }
      return
    }

    // ========== 第4步：执行移动或转身 ==========
    this.move(inputDirection)
  }

  /**
   * move - 执行移动或转身
   * @param inputDirection - 输入的方向
   *
   * 移动逻辑：
   * - 每个方向键对应一个移动方向
   * - 移动时设置 targetX/targetY，isMoving = true
   * - 转身时直接改变 direction 属性，播放转身动画
   *
   * 转身方向转换表：
   * - 朝上时左转 → 朝左
   * - 朝下时左转 → 朝右
   * - 朝左时左转 → 朝下
   * - 朝右时左转 → 朝上
   */
  move(inputDirection: CONTROLLER_ENUM) {
    // 记录操作（用于撤回功能）
    EventManager.Instance.emit(EVENT_ENUM.RECORD_STEP)

    // 根据输入方向执行移动
    if (inputDirection === CONTROLLER_ENUM.TOP) {
      // 向上移动：Y 减少（屏幕坐标向上）
      this.targetY -= 1
      this.isMoving = true
      // 显示移动方向的烟雾特效
      this.showSmoke(DIRECTION_ENUM.TOP)

    } else if (inputDirection === CONTROLLER_ENUM.BOTTOM) {
      // 向下移动：Y 增加
      this.targetY += 1
      this.isMoving = true
      this.showSmoke(DIRECTION_ENUM.BOTTOM)

    } else if (inputDirection === CONTROLLER_ENUM.LEFT) {
      // 向左移动：X 减少
      this.targetX -= 1
      this.isMoving = true
      this.showSmoke(DIRECTION_ENUM.LEFT)

    } else if (inputDirection === CONTROLLER_ENUM.RIGHT) {
      // 向右移动：X 增加
      this.targetX += 1
      this.isMoving = true
      this.showSmoke(DIRECTION_ENUM.RIGHT)

    } else if (inputDirection === CONTROLLER_ENUM.TURNLEFT) {
      // 左转：根据当前方向决定新方向
      if (this.direction === DIRECTION_ENUM.TOP) {
        this.direction = DIRECTION_ENUM.LEFT
      } else if (this.direction === DIRECTION_ENUM.BOTTOM) {
        this.direction = DIRECTION_ENUM.RIGHT
      } else if (this.direction === DIRECTION_ENUM.LEFT) {
        this.direction = DIRECTION_ENUM.BOTTOM
      } else if (this.direction === DIRECTION_ENUM.RIGHT) {
        this.direction = DIRECTION_ENUM.TOP
      }
      // 设置转身状态，播放转身动画
      this.state = ENTITY_STATE_ENUM.TURNLEFT
      // 发出移动结束事件
      EventManager.Instance.emit(EVENT_ENUM.PLAYER_MOVE_END)

    } else if (inputDirection === CONTROLLER_ENUM.TURNRIGHT) {
      // 右转：根据当前方向决定新方向
      if (this.direction === DIRECTION_ENUM.TOP) {
        this.direction = DIRECTION_ENUM.RIGHT
      } else if (this.direction === DIRECTION_ENUM.BOTTOM) {
        this.direction = DIRECTION_ENUM.LEFT
      } else if (this.direction === DIRECTION_ENUM.LEFT) {
        this.direction = DIRECTION_ENUM.TOP
      } else if (this.direction === DIRECTION_ENUM.RIGHT) {
        this.direction = DIRECTION_ENUM.BOTTOM
      }
      // 设置转身状态，播放转身动画
      this.state = ENTITY_STATE_ENUM.TURNRIGHT
      EventManager.Instance.emit(EVENT_ENUM.PLAYER_MOVE_END)
    }
  }

  /**
   * showSmoke - 显示移动方向的烟雾特效
   * @param type - 烟雾方向
   *
   * 玩家移动时，在身后显示一个烟雾特效
   */
  showSmoke(type: DIRECTION_ENUM) {
    // 发出显示烟雾事件，附带当前位置和方向
    EventManager.Instance.emit(EVENT_ENUM.SHOW_SMOKE, this.x, this.y, type)
  }

  /**
   * willAttack - 检查能否攻击前方敌人
   * @param inputDirection - 输入的方向
   * @returns 敌人 ID（如果能攻击）或空字符串（不能攻击）
   *
   * 攻击规则：
   * - 玩家必须朝向输入方向
   * - 敌人必须在玩家前方两格的位置
   * - 敌人不能是死亡状态
   *
   * 攻击范围示意：
   * 玩家攻击前方两格的敌人
   *
   *     [敌人]
   *       ↑
   *     空格
   *       ↑
   *  [玩家] → 朝上攻击
   */
  willAttack(inputDirection: CONTROLLER_ENUM) {
    // 过滤出所有存活的敌人
    const enemies = DataManager.Instance.enemies.filter(
      (enemy: EnemyManager) => enemy.state !== ENTITY_STATE_ENUM.DEATH,
    )

    // 遍历每个敌人，检查是否在攻击范围内
    for (let i = 0; i < enemies.length; i++) {
      const enemy = enemies[i]
      const { x: enemyX, y: enemyY, id: enemyId } = enemy

      // 四个方向的攻击检测
      if (
        this.direction === DIRECTION_ENUM.TOP &&
        inputDirection === CONTROLLER_ENUM.TOP &&
        enemyY === this.targetY - 2 &&  // 敌人距离玩家两格
        enemyX === this.x
      ) {
        // 玩家朝上，输入朝上，敌人在正前方两格
        return enemyId

      } else if (
        this.direction === DIRECTION_ENUM.BOTTOM &&
        inputDirection === CONTROLLER_ENUM.BOTTOM &&
        enemyY === this.targetY + 2 &&
        enemyX === this.x
      ) {
        return enemyId

      } else if (
        this.direction === DIRECTION_ENUM.LEFT &&
        inputDirection === CONTROLLER_ENUM.LEFT &&
        enemyX === this.targetX - 2 &&
        enemyY === this.y
      ) {
        return enemyId

      } else if (
        this.direction === DIRECTION_ENUM.RIGHT &&
        inputDirection === CONTROLLER_ENUM.RIGHT &&
        enemyX === this.targetX + 2 &&
        enemyY === this.y
      ) {
        return enemyId
      }
    }

    // 没有找到可攻击的敌人
    return ''
  }

  /**
   * willBlock - 检查移动方向是否有障碍
   * @param type - 输入的方向
   * @returns true=有障碍，false=可以移动
   *
   * 阻挡检测优先级（从高到低）：
   * 1. 超出地图边界
   * 2. 门（未打开时）
   * 3. 敌人
   * 4. 地裂陷阱（可翻越，但有特殊条件）
   * 5. 墙壁/不可通行瓦片
   *
   * 不同方向和不同朝向的组合有不同的阻挡检测逻辑
   * 这是一个非常大的函数，处理所有方向+朝向的组合
   *
   * 阻挡状态类型：
   * - BLOCKFRONT: 前方阻挡
   * - BLOCKBACK: 后方阻挡
   * - BLOCKLEFT: 左侧阻挡
   * - BLOCKRIGHT: 右侧阻挡
   * - BLOCKTURNLEFT: 左转时阻挡
   * - BLOCKTURNRIGHT: 右转时阻挡
   */
  willBlock(type: CONTROLLER_ENUM) {
    // 从当前状态获取需要的数值
    const { targetX: x, targetY: y, direction } = this

    // 获取地图瓦片信息（用于检测瓦片是否可通行）
    const { tileInfo: tileInfo } = DataManager.Instance

    // 获取所有存活的敌人
    const enemies: EnemyManager[] = DataManager.Instance.enemies.filter(
      (enemy: EnemyManager) => enemy.state !== ENTITY_STATE_ENUM.DEATH,
    )

    // 获取门的位置和状态
    const { x: doorX, y: doorY, state: doorState } = DataManager.Instance.door || {}

    // 获取所有存活的 地裂陷阱
    const bursts: BurstManager[] = DataManager.Instance.bursts.filter(
      (burst: BurstManager) => burst.state !== ENTITY_STATE_ENUM.DEATH,
    )

    // 获取地图的行列数（用于边界检测）
    const { mapRowCount: row, mapColumnCount: column } = DataManager.Instance

    // ========== 按钮方向向上 ==========
    if (type === CONTROLLER_ENUM.TOP) {
      // 计算玩家下一步的 Y 坐标
      const playerNextY = y - 1

      // 朝向上 + 输入向上
      if (direction === DIRECTION_ENUM.TOP) {
        // 检测是否超出地图上边界
        if (playerNextY < 0) {
          this.state = ENTITY_STATE_ENUM.BLOCKFRONT
          return true
        }

        // 计算武器位置（玩家前方两格）
        const weaponNextY = y - 2

        // 获取下一步和武器位置的瓦片
        const nextPlayerTile = tileInfo[x]?.[playerNextY]
        const nextWeaponTile = tileInfo[x]?.[weaponNextY]

        // 检测门是否阻挡
        if (
          ((doorX === x && doorY === playerNextY) || (doorX === x && doorY === weaponNextY)) &&
          doorState !== ENTITY_STATE_ENUM.DEATH
        ) {
          this.state = ENTITY_STATE_ENUM.BLOCKFRONT
          return true
        }

        // 检测敌人是否阻挡
        for (let i = 0; i < enemies.length; i++) {
          const enemy = enemies[i]
          const { x: enemyX, y: enemyY } = enemy

          if ((enemyX === x && enemyY === weaponNextY) || (enemyX === x && enemyY === playerNextY)) {
            this.state = ENTITY_STATE_ENUM.BLOCKFRONT
            return true
          }
        }

        // 检测地裂陷阱
        if (
          bursts.some(burst => burst.x === x && burst.y === playerNextY) &&
          (!nextWeaponTile || nextWeaponTile.turnable)
        ) {
          // 地裂陷阱但武器位置可通行，不阻挡
          return false
        }

        // 检测瓦片是否可通行
        if (nextPlayerTile && nextPlayerTile.moveable && (!nextWeaponTile || nextWeaponTile.turnable)) {
          // 可以通行
        } else {
          this.state = ENTITY_STATE_ENUM.BLOCKFRONT
          return true
        }

      // 朝向下 + 输入向上（背对方向移动）
      } else if (direction === DIRECTION_ENUM.BOTTOM) {
        if (playerNextY < 0) {
          this.state = ENTITY_STATE_ENUM.BLOCKBACK
          return true
        }

        const weaponNextY = y
        const nextPlayerTile = tileInfo[x]?.[playerNextY]
        const nextWeaponTile = tileInfo[x]?.[weaponNextY]

        if (
          ((doorX === x && doorY === playerNextY) || (doorX === x && doorY === weaponNextY)) &&
          doorState !== ENTITY_STATE_ENUM.DEATH
        ) {
          this.state = ENTITY_STATE_ENUM.BLOCKBACK
          return true
        }

        for (let i = 0; i < enemies.length; i++) {
          const enemy = enemies[i]
          const { x: enemyX, y: enemyY } = enemy

          if (enemyX === x && enemyY === playerNextY) {
            this.state = ENTITY_STATE_ENUM.BLOCKBACK
            return true
          }
        }

        if (
          bursts.some(burst => burst.x === x && burst.y === playerNextY) &&
          (!nextWeaponTile || nextWeaponTile.turnable)
        ) {
          return false
        }

        if (nextPlayerTile && nextPlayerTile.moveable && (!nextWeaponTile || nextWeaponTile.turnable)) {
        } else {
          this.state = ENTITY_STATE_ENUM.BLOCKBACK
          return true
        }

      // 朝向左 + 输入向上
      } else if (direction === DIRECTION_ENUM.LEFT) {
        if (playerNextY < 0) {
          this.state = ENTITY_STATE_ENUM.BLOCKRIGHT
          return true
        }

        const weaponNextX = x - 1
        const weaponNextY = y - 1
        const nextPlayerTile = tileInfo[x]?.[playerNextY]
        const nextWeaponTile = tileInfo[weaponNextX]?.[weaponNextY]

        if (
          ((doorX === x && doorY === playerNextY) || (doorX === weaponNextX && doorY === weaponNextY)) &&
          doorState !== ENTITY_STATE_ENUM.DEATH
        ) {
          this.state = ENTITY_STATE_ENUM.BLOCKRIGHT
          return true
        }

        for (let i = 0; i < enemies.length; i++) {
          const enemy = enemies[i]
          const { x: enemyX, y: enemyY } = enemy

          if ((enemyX === x && enemyY === playerNextY) || (enemyX === weaponNextX && enemyY === weaponNextY)) {
            this.state = ENTITY_STATE_ENUM.BLOCKRIGHT
            return true
          }
        }

        if (
          bursts.some(burst => burst.x === x && burst.y === playerNextY) &&
          (!nextWeaponTile || nextWeaponTile.turnable)
        ) {
          return false
        }

        if (nextPlayerTile && nextPlayerTile.moveable && (!nextWeaponTile || nextWeaponTile.turnable)) {
        } else {
          this.state = ENTITY_STATE_ENUM.BLOCKRIGHT
          return true
        }

      // 朝向右 + 输入向上
      } else if (direction === DIRECTION_ENUM.RIGHT) {
        if (playerNextY < 0) {
          this.state = ENTITY_STATE_ENUM.BLOCKLEFT
          return true
        }

        const weaponNextX = x + 1
        const weaponNextY = y - 1
        const nextPlayerTile = tileInfo[x]?.[playerNextY]
        const nextWeaponTile = tileInfo[weaponNextX]?.[weaponNextY]

        if (
          ((doorX === x && doorY === playerNextY) || (doorX === weaponNextX && doorY === weaponNextY)) &&
          doorState !== ENTITY_STATE_ENUM.DEATH
        ) {
          this.state = ENTITY_STATE_ENUM.BLOCKLEFT
          return true
        }

        for (let i = 0; i < enemies.length; i++) {
          const enemy = enemies[i]
          const { x: enemyX, y: enemyY } = enemy

          if ((enemyX === x && enemyY === playerNextY) || (enemyX === weaponNextX && enemyY === weaponNextY)) {
            this.state = ENTITY_STATE_ENUM.BLOCKLEFT
            return true
          }
        }

        if (
          bursts.some(burst => burst.x === x && burst.y === playerNextY) &&
          (!nextWeaponTile || nextWeaponTile.turnable)
        ) {
          return false
        }

        if (nextPlayerTile && nextPlayerTile.moveable && (!nextWeaponTile || nextWeaponTile.turnable)) {
        } else {
          this.state = ENTITY_STATE_ENUM.BLOCKLEFT
          return true
        }
      }

    // ========== 按钮方向向下 ==========
    } else if (type === CONTROLLER_ENUM.BOTTOM) {
      const playerNextY = y + 1

      // 朝向上 + 输入向下
      if (direction === DIRECTION_ENUM.TOP) {
        if (playerNextY > column - 1) {
          this.state = ENTITY_STATE_ENUM.BLOCKBACK
          return true
        }

        const weaponNextY = y
        const nextPlayerTile = tileInfo[x]?.[playerNextY]
        const nextWeaponTile = tileInfo[x]?.[weaponNextY]

        if (
          ((doorX === x && doorY === playerNextY) || (doorX === x && doorY === weaponNextY)) &&
          doorState !== ENTITY_STATE_ENUM.DEATH
        ) {
          this.state = ENTITY_STATE_ENUM.BLOCKBACK
          return true
        }

        for (let i = 0; i < enemies.length; i++) {
          const enemy = enemies[i]
          const { x: enemyX, y: enemyY } = enemy

          if (enemyX === x && enemyY === playerNextY) {
            this.state = ENTITY_STATE_ENUM.BLOCKBACK
            return true
          }
        }

        if (
          bursts.some(burst => burst.x === x && burst.y === playerNextY) &&
          (!nextWeaponTile || nextWeaponTile.turnable)
        ) {
          return false
        }

        if (nextPlayerTile && nextPlayerTile.moveable && (!nextWeaponTile || nextWeaponTile.turnable)) {
        } else {
          this.state = ENTITY_STATE_ENUM.BLOCKBACK
          return true
        }

      // 朝向下 + 输入向下
      } else if (direction === DIRECTION_ENUM.BOTTOM) {
        if (playerNextY > column - 1) {
          this.state = ENTITY_STATE_ENUM.BLOCKFRONT
          return true
        }

        const weaponNextY = y + 2
        const nextPlayerTile = tileInfo[x]?.[playerNextY]
        const nextWeaponTile = tileInfo[x]?.[weaponNextY]

        if (
          ((doorX === x && doorY === playerNextY) || (doorX === x && doorY === weaponNextY)) &&
          doorState !== ENTITY_STATE_ENUM.DEATH
        ) {
          this.state = ENTITY_STATE_ENUM.BLOCKFRONT
          return true
        }

        for (let i = 0; i < enemies.length; i++) {
          const enemy = enemies[i]
          const { x: enemyX, y: enemyY } = enemy

          if ((enemyX === x && enemyY === weaponNextY) || (enemyX === x && enemyY === playerNextY)) {
            this.state = ENTITY_STATE_ENUM.BLOCKFRONT
            return true
          }
        }

        if (
          bursts.some(burst => burst.x === x && burst.y === playerNextY) &&
          (!nextWeaponTile || nextWeaponTile.turnable)
        ) {
          return false
        }

        if (nextPlayerTile && nextPlayerTile.moveable && (!nextWeaponTile || nextWeaponTile.turnable)) {
        } else {
          this.state = ENTITY_STATE_ENUM.BLOCKFRONT
          return true
        }

      // 朝向左 + 输入向下
      } else if (direction === DIRECTION_ENUM.LEFT) {
        if (playerNextY > column - 1) {
          this.state = ENTITY_STATE_ENUM.BLOCKLEFT
          return true
        }

        const weaponNextX = x - 1
        const weaponNextY = y + 1
        const nextPlayerTile = tileInfo[x]?.[playerNextY]
        const nextWeaponTile = tileInfo[weaponNextX]?.[weaponNextY]

        if (
          ((doorX === x && doorY === playerNextY) || (doorX === weaponNextX && doorY === weaponNextY)) &&
          doorState !== ENTITY_STATE_ENUM.DEATH
        ) {
          this.state = ENTITY_STATE_ENUM.BLOCKLEFT
          return true
        }

        for (let i = 0; i < enemies.length; i++) {
          const enemy = enemies[i]
          const { x: enemyX, y: enemyY } = enemy

          if ((enemyX === x && enemyY === playerNextY) || (enemyX === weaponNextX && enemyY === weaponNextY)) {
            this.state = ENTITY_STATE_ENUM.BLOCKLEFT
            return true
          }
        }

        if (
          bursts.some(burst => burst.x === x && burst.y === playerNextY) &&
          (!nextWeaponTile || nextWeaponTile.turnable)
        ) {
          return false
        }

        if (nextPlayerTile && nextPlayerTile.moveable && (!nextWeaponTile || nextWeaponTile.turnable)) {
        } else {
          this.state = ENTITY_STATE_ENUM.BLOCKLEFT
          return true
        }

      // 朝向右 + 输入向下
      } else if (direction === DIRECTION_ENUM.RIGHT) {
        if (playerNextY > column - 1) {
          this.state = ENTITY_STATE_ENUM.BLOCKRIGHT
          return true
        }

        const weaponNextX = x + 1
        const weaponNextY = y + 1
        const nextPlayerTile = tileInfo[x]?.[playerNextY]
        const nextWeaponTile = tileInfo[weaponNextX]?.[weaponNextY]

        if (
          ((doorX === x && doorY === playerNextY) || (doorX === weaponNextX && doorY === weaponNextY)) &&
          doorState !== ENTITY_STATE_ENUM.DEATH
        ) {
          this.state = ENTITY_STATE_ENUM.BLOCKRIGHT
          return true
        }

        for (let i = 0; i < enemies.length; i++) {
          const enemy = enemies[i]
          const { x: enemyX, y: enemyY } = enemy

          if ((enemyX === x && enemyY === playerNextY) || (enemyX === weaponNextX && enemyY === weaponNextY)) {
            this.state = ENTITY_STATE_ENUM.BLOCKRIGHT
            return true
          }
        }

        if (
          bursts.some(burst => burst.x === x && burst.y === playerNextY) &&
          (!nextWeaponTile || nextWeaponTile.turnable)
        ) {
          return false
        }

        if (nextPlayerTile && nextPlayerTile.moveable && (!nextWeaponTile || nextWeaponTile.turnable)) {
        } else {
          this.state = ENTITY_STATE_ENUM.BLOCKRIGHT
          return true
        }
      }

    // ========== 按钮方向向左 ==========
    } else if (type === CONTROLLER_ENUM.LEFT) {
      const playerNextX = x - 1

      // 朝向上 + 输入向左
      if (direction === DIRECTION_ENUM.TOP) {
        if (playerNextX < 0) {
          this.state = ENTITY_STATE_ENUM.BLOCKLEFT
          return true
        }

        const weaponNextX = x - 1
        const weaponNextY = y - 1
        const nextPlayerTile = tileInfo[playerNextX]?.[y]
        const nextWeaponTile = tileInfo[weaponNextX]?.[weaponNextY]

        if (
          ((doorX === playerNextX && doorY === y) || (doorX === weaponNextX && doorY === weaponNextY)) &&
          doorState !== ENTITY_STATE_ENUM.DEATH
        ) {
          this.state = ENTITY_STATE_ENUM.BLOCKLEFT
          return true
        }

        for (let i = 0; i < enemies.length; i++) {
          const enemy = enemies[i]
          const { x: enemyX, y: enemyY } = enemy

          if ((enemyX === playerNextX && enemyY === y) || (enemyX === weaponNextX && enemyY === weaponNextY)) {
            this.state = ENTITY_STATE_ENUM.BLOCKLEFT
            return true
          }
        }

        if (
          bursts.some(burst => burst.x === playerNextX && burst.y === y) &&
          (!nextWeaponTile || nextWeaponTile.turnable)
        ) {
          return false
        }

        if (nextPlayerTile && nextPlayerTile.moveable && (!nextWeaponTile || nextWeaponTile.turnable)) {
        } else {
          this.state = ENTITY_STATE_ENUM.BLOCKLEFT
          return true
        }

      // 朝向下 + 输入向左
      } else if (direction === DIRECTION_ENUM.BOTTOM) {
        if (playerNextX < 0) {
          this.state = ENTITY_STATE_ENUM.BLOCKRIGHT
          return true
        }

        const weaponNextX = x - 1
        const weaponNextY = y + 1
        const nextPlayerTile = tileInfo[playerNextX]?.[y]
        const nextWeaponTile = tileInfo[weaponNextX]?.[weaponNextY]

        if (
          ((doorX === playerNextX && doorY === y) || (doorX === weaponNextX && doorY === weaponNextY)) &&
          doorState !== ENTITY_STATE_ENUM.DEATH
        ) {
          this.state = ENTITY_STATE_ENUM.BLOCKRIGHT
          return true
        }

        for (let i = 0; i < enemies.length; i++) {
          const enemy = enemies[i]
          const { x: enemyX, y: enemyY } = enemy

          if ((enemyX === playerNextX && enemyY === y) || (enemyX === weaponNextX && enemyY === weaponNextY)) {
            this.state = ENTITY_STATE_ENUM.BLOCKRIGHT
            return true
          }
        }

        if (
          bursts.some(burst => burst.x === playerNextX && burst.y === y) &&
          (!nextWeaponTile || nextWeaponTile.turnable)
        ) {
          return false
        }

        if (nextPlayerTile && nextPlayerTile.moveable && (!nextWeaponTile || nextWeaponTile.turnable)) {
        } else {
          this.state = ENTITY_STATE_ENUM.BLOCKRIGHT
          return true
        }

      // 朝向左 + 输入向左
      } else if (direction === DIRECTION_ENUM.LEFT) {
        if (playerNextX < 0) {
          this.state = ENTITY_STATE_ENUM.BLOCKFRONT
          return true
        }

        const weaponNextX = x - 2
        const nextPlayerTile = tileInfo[playerNextX]?.[y]
        const nextWeaponTile = tileInfo[weaponNextX]?.[y]

        if (
          ((doorX === playerNextX && doorY === y) || (doorX === weaponNextX && doorY === y)) &&
          doorState !== ENTITY_STATE_ENUM.DEATH
        ) {
          this.state = ENTITY_STATE_ENUM.BLOCKFRONT
          return true
        }

        for (let i = 0; i < enemies.length; i++) {
          const enemy = enemies[i]
          const { x: enemyX, y: enemyY } = enemy

          if ((enemyX === playerNextX && enemyY === y) || (enemyX === weaponNextX && enemyY === y)) {
            this.state = ENTITY_STATE_ENUM.BLOCKFRONT
            return true
          }
        }

        if (
          bursts.some(burst => burst.x === playerNextX && burst.y === y) &&
          (!nextWeaponTile || nextWeaponTile.turnable)
        ) {
          return false
        }

        if (nextPlayerTile && nextPlayerTile.moveable && (!nextWeaponTile || nextWeaponTile.turnable)) {
        } else {
          this.state = ENTITY_STATE_ENUM.BLOCKFRONT
          return true
        }

      // 朝向右 + 输入向左
      } else if (direction === DIRECTION_ENUM.RIGHT) {
        if (playerNextX < 0) {
          this.state = ENTITY_STATE_ENUM.BLOCKBACK
          return true
        }

        const weaponNextX = x
        const nextPlayerTile = tileInfo[playerNextX]?.[y]
        const nextWeaponTile = tileInfo[weaponNextX]?.[y]

        if (
          ((doorX === playerNextX && doorY === y) || (doorX === weaponNextX && doorY === y)) &&
          doorState !== ENTITY_STATE_ENUM.DEATH
        ) {
          this.state = ENTITY_STATE_ENUM.BLOCKBACK
          return true
        }

        for (let i = 0; i < enemies.length; i++) {
          const enemy = enemies[i]
          const { x: enemyX, y: enemyY } = enemy

          if (enemyX === playerNextX && enemyY === y) {
            this.state = ENTITY_STATE_ENUM.BLOCKBACK
            return true
          }
        }

        if (
          bursts.some(burst => burst.x === playerNextX && burst.y === y) &&
          (!nextWeaponTile || nextWeaponTile.turnable)
        ) {
          return false
        }

        if (nextPlayerTile && nextPlayerTile.moveable && (!nextWeaponTile || nextWeaponTile.turnable)) {
        } else {
          this.state = ENTITY_STATE_ENUM.BLOCKBACK
          return true
        }
      }

    // ========== 按钮方向向右 ==========
    } else if (type === CONTROLLER_ENUM.RIGHT) {
      const playerNextX = x + 1

      // 朝向上 + 输入向右
      if (direction === DIRECTION_ENUM.TOP) {
        if (playerNextX > row - 1) {
          this.state = ENTITY_STATE_ENUM.BLOCKRIGHT
          return true
        }

        const weaponNextX = x + 1
        const weaponNextY = y - 1
        const nextPlayerTile = tileInfo[playerNextX]?.[y]
        const nextWeaponTile = tileInfo[weaponNextX]?.[weaponNextY]

        if (
          ((doorX === playerNextX && doorY === y) || (doorX === weaponNextX && doorY === weaponNextY)) &&
          doorState !== ENTITY_STATE_ENUM.DEATH
        ) {
          this.state = ENTITY_STATE_ENUM.BLOCKRIGHT
          return true
        }

        for (let i = 0; i < enemies.length; i++) {
          const enemy = enemies[i]
          const { x: enemyX, y: enemyY } = enemy

          if ((enemyX === playerNextX && enemyY === y) || (enemyX === weaponNextX && enemyY === weaponNextY)) {
            this.state = ENTITY_STATE_ENUM.BLOCKRIGHT
            return true
          }
        }

        if (
          bursts.some(burst => burst.x === playerNextX && burst.y === y) &&
          (!nextWeaponTile || nextWeaponTile.turnable)
        ) {
          return false
        }

        if (nextPlayerTile && nextPlayerTile.moveable && (!nextWeaponTile || nextWeaponTile.turnable)) {
        } else {
          this.state = ENTITY_STATE_ENUM.BLOCKRIGHT
          return true
        }

      // 朝向下 + 输入向右
      } else if (direction === DIRECTION_ENUM.BOTTOM) {
        if (playerNextX > row - 1) {
          this.state = ENTITY_STATE_ENUM.BLOCKLEFT
          return true
        }

        const weaponNextX = x + 1
        const weaponNextY = y + 1
        const nextPlayerTile = tileInfo[playerNextX]?.[y]
        const nextWeaponTile = tileInfo[weaponNextX]?.[weaponNextY]

        if (
          ((doorX === playerNextX && doorY === y) || (doorX === weaponNextX && doorY === weaponNextY)) &&
          doorState !== ENTITY_STATE_ENUM.DEATH
        ) {
          this.state = ENTITY_STATE_ENUM.BLOCKLEFT
          return true
        }

        for (let i = 0; i < enemies.length; i++) {
          const enemy = enemies[i]
          const { x: enemyX, y: enemyY } = enemy

          if ((enemyX === playerNextX && enemyY === y) || (enemyX === weaponNextX && enemyY === weaponNextY)) {
            this.state = ENTITY_STATE_ENUM.BLOCKLEFT
            return true
          }
        }

        if (
          bursts.some(burst => burst.x === playerNextX && burst.y === y) &&
          (!nextWeaponTile || nextWeaponTile.turnable)
        ) {
          return false
        }

        if (nextPlayerTile && nextPlayerTile.moveable && (!nextWeaponTile || nextWeaponTile.turnable)) {
        } else {
          this.state = ENTITY_STATE_ENUM.BLOCKLEFT
          return true
        }

      // 朝向左 + 输入向右
      } else if (direction === DIRECTION_ENUM.LEFT) {
        if (playerNextX > row - 1) {
          this.state = ENTITY_STATE_ENUM.BLOCKBACK
          return true
        }

        const weaponNextX = x
        const nextPlayerTile = tileInfo[playerNextX]?.[y]
        const nextWeaponTile = tileInfo[weaponNextX]?.[y]

        if (
          ((doorX === playerNextX && doorY === y) || (doorX === weaponNextX && doorY === y)) &&
          doorState !== ENTITY_STATE_ENUM.DEATH
        ) {
          this.state = ENTITY_STATE_ENUM.BLOCKBACK
          return true
        }

        for (let i = 0; i < enemies.length; i++) {
          const enemy = enemies[i]
          const { x: enemyX, y: enemyY } = enemy

          if (enemyX === playerNextX && enemyY === y) {
            this.state = ENTITY_STATE_ENUM.BLOCKBACK
            return true
          }
        }

        if (
          bursts.some(burst => burst.x === playerNextX && burst.y === y) &&
          (!nextWeaponTile || nextWeaponTile.turnable)
        ) {
          return false
        }

        if (nextPlayerTile && nextPlayerTile.moveable && (!nextWeaponTile || nextWeaponTile.turnable)) {
        } else {
          this.state = ENTITY_STATE_ENUM.BLOCKBACK
          return true
        }

      // 朝向右 + 输入向右
      } else if (direction === DIRECTION_ENUM.RIGHT) {
        if (playerNextX > row - 1) {
          this.state = ENTITY_STATE_ENUM.BLOCKFRONT
          return true
        }

        const weaponNextX = x + 2
        const nextPlayerTile = tileInfo[playerNextX]?.[y]
        const nextWeaponTile = tileInfo[weaponNextX]?.[y]

        if (
          ((doorX === playerNextX && doorY === y) || (doorX === weaponNextX && doorY === y)) &&
          doorState !== ENTITY_STATE_ENUM.DEATH
        ) {
          this.state = ENTITY_STATE_ENUM.BLOCKFRONT
          return true
        }

        for (let i = 0; i < enemies.length; i++) {
          const enemy = enemies[i]
          const { x: enemyX, y: enemyY } = enemy

          if ((enemyX === playerNextX && enemyY === y) || (enemyX === weaponNextX && enemyY === y)) {
            this.state = ENTITY_STATE_ENUM.BLOCKFRONT
            return true
          }
        }

        if (
          bursts.some(burst => burst.x === playerNextX && burst.y === y) &&
          (!nextWeaponTile || nextWeaponTile.turnable)
        ) {
          return false
        }

        if (nextPlayerTile && nextPlayerTile.moveable && (!nextWeaponTile || nextWeaponTile.turnable)) {
        } else {
          this.state = ENTITY_STATE_ENUM.BLOCKFRONT
          return true
        }
      }

    // ========== 按钮方向左转 ==========
    } else if (type === CONTROLLER_ENUM.TURNLEFT) {
      // 计算转身后的三个格子位置
      let nextY, nextX
      if (direction === DIRECTION_ENUM.TOP) {
        // 朝上左转：检查左上角三个格子
        nextY = y - 1
        nextX = x - 1
      } else if (direction === DIRECTION_ENUM.BOTTOM) {
        // 朝下左转：检查右下角三个格子
        nextY = y + 1
        nextX = x + 1
      } else if (direction === DIRECTION_ENUM.LEFT) {
        // 朝左左转：检查左下角三个格子
        nextY = y + 1
        nextX = x - 1
      } else if (direction === DIRECTION_ENUM.RIGHT) {
        // 朝右左转：检查右上角三个格子
        nextY = y - 1
        nextX = x + 1
      }


      // 检测门是否阻挡
      if (
        ((doorX === x && doorY === nextY) ||
          (doorX === nextX && doorY === y) ||
          (doorX === nextX && doorY === nextY)) &&
        doorState !== ENTITY_STATE_ENUM.DEATH
      ) {
        this.state = ENTITY_STATE_ENUM.BLOCKTURNLEFT
        return true
      }

      // 检测敌人是否阻挡
      for (let i = 0; i < enemies.length; i++) {
        const enemy = enemies[i]
        const { x: enemyX, y: enemyY } = enemy

        if (enemyX === nextX && enemyY === y) {
          this.state = ENTITY_STATE_ENUM.BLOCKTURNLEFT
          return true
        } else if (enemyX === nextX && enemyY === nextY) {
          this.state = ENTITY_STATE_ENUM.BLOCKTURNLEFT
          return true
        } else if (enemyX === x && enemyY === nextY) {
          this.state = ENTITY_STATE_ENUM.BLOCKTURNLEFT
          return true
        }
      }

      // 检测三个格子是否都可转向
      if (
        (!tileInfo[x]?.[nextY] || tileInfo[x]?.[nextY].turnable) &&//瓦片不存在可以转或者瓦片存在时要判断turnable
        (!tileInfo[nextX]?.[y] || tileInfo[nextX]?.[y].turnable) &&
        (!tileInfo[nextX]?.[nextY] || tileInfo[nextX]?.[nextY].turnable)
      ) {
        // 可以转身
      } else {
        this.state = ENTITY_STATE_ENUM.BLOCKTURNLEFT
        return true
      }

    // ========== 按钮方向右转 ==========
    } else if (type === CONTROLLER_ENUM.TURNRIGHT) {
      // 计算转身后的三个格子位置
      let nextX, nextY
      if (direction === DIRECTION_ENUM.TOP) {
        // 朝上右转：检查右上角三个格子
        nextY = y - 1
        nextX = x + 1
      } else if (direction === DIRECTION_ENUM.BOTTOM) {
        // 朝下右转：检查左下角三个格子
        nextY = y + 1
        nextX = x - 1
      } else if (direction === DIRECTION_ENUM.LEFT) {
        // 朝左右转：检查左上角三个格子
        nextY = y - 1
        nextX = x - 1
      } else if (direction === DIRECTION_ENUM.RIGHT) {
        // 朝右右转：检查右下角三个格子
        nextY = y + 1
        nextX = x + 1
      }

      // 检测门是否阻挡
      if (
        ((doorX === x && doorY === nextY) ||
          (doorX === nextX && doorY === y) ||
          (doorX === nextX && doorY === nextY)) &&
        doorState !== ENTITY_STATE_ENUM.DEATH
      ) {
        this.state = ENTITY_STATE_ENUM.BLOCKTURNRIGHT
        return true
      }

      // 检测敌人是否阻挡
      for (let i = 0; i < enemies.length; i++) {
        const enemy = enemies[i]
        const { x: enemyX, y: enemyY } = enemy

        if (enemyX === nextX && enemyY === y) {
          this.state = ENTITY_STATE_ENUM.BLOCKTURNRIGHT
          return true
        } else if (enemyX === nextX && enemyY === nextY) {
          this.state = ENTITY_STATE_ENUM.BLOCKTURNRIGHT
          return true
        } else if (enemyX === x && enemyY === nextY) {
          this.state = ENTITY_STATE_ENUM.BLOCKTURNRIGHT
          return true
        }
      }

      // 检测三个格子是否都可转向
      if (
        (!tileInfo[x]?.[nextY] || tileInfo[x]?.[nextY].turnable) &&
        (!tileInfo[nextX]?.[y] || tileInfo[nextX]?.[y].turnable) &&
        (!tileInfo[nextX]?.[nextY] || tileInfo[nextX]?.[nextY].turnable)
      ) {
        // 可以转身
      } else {
        this.state = ENTITY_STATE_ENUM.BLOCKTURNRIGHT
        return true
      }
    }

    // 所有检测都通过，可以移动
    return false
  }
}
