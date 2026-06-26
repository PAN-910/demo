/**
 * @module State
 * @description 状态类 - 动画状态的承载容器
 * 
 * 作用：
 * 1. 加载和管理一组动画帧（SpriteFrame 数组）
 * 2. 动态创建 AnimationClip 动画剪辑
 * 3. 设置动画播放模式（循环/单次）
 * 4. 设置动画播放速度
 * 
 * 动画创建流程：
 * 1. 加载精灵帧资源
 * 2. 创建 ObjectTrack 轨道
 * 3. 将精灵帧按时间排序添加到轨道
 * 4. 创建 AnimationClip 并添加轨道
 * 5. 设置动画的循环模式和事件
 */

import { animation, AnimationClip, Sprite, SpriteFrame } from 'cc'
import { ResourceManager } from '../Runtime/ResourceManager'
import { sortSpriteFrame } from '../Utils'
import StateMachine from './StateMachine'

/**
 * 动画播放速度（单位：秒/帧）
 * 1/8 表示每帧播放 0.125 秒，即 8 帧/秒
 */
export const ANIMATION_SPEED = 1 / 8

/**
 * 状态类 - 每个状态对应一组动画
 */
export default class State {
  // 动画剪辑对象
  private animationClip: AnimationClip
  
  /**
   * 构造函数
   * @param fsm - 所属的状态机
   * @param spriteFrameDir - 精灵帧资源目录路径
   * @param wrapMode - 动画循环模式（默认：Normal 单次播放）
   * @param speed - 动画播放速度（默认：1/8 秒/帧）
   * @param events - 动画事件数组（用于在特定时间点触发回调）
   */
  constructor(//构造函数参数
    private fsm: StateMachine,
    private spriteFrameDir: string,
    private wrapMode: AnimationClip.WrapMode = AnimationClip.WrapMode.Normal,
    private speed: number = ANIMATION_SPEED,
    private events: Array<AnimationClip.IEvent> = [],
  ) {
    this.init()  // 异步初始化动画
  }

  /**
   * 异步初始化动画
   * 步骤：
   * 1. 创建动画轨道（ObjectTrack）
   * 2. 加载精灵帧资源
   * 3. 将精灵帧按时间排序并添加到轨道
   * 4. 创建 AnimationClip 并配置属性
   */
  async init() {
    // 创建对象轨道：用于控制 Sprite 组件的 spriteFrame 属性
    const track = new animation.ObjectTrack()
    track.path = new animation.TrackPath()
      .toComponent(Sprite)      // 获取 Sprite 组件
      .toProperty('spriteFrame') // 获取 spriteFrame 属性
    
    // 异步加载目录下的所有精灵帧
    const waiting = ResourceManager.Instance.loadDir(this.spriteFrameDir, SpriteFrame)
    this.fsm.waitingList.push(waiting)  // 加入等待列表
    const spriteFrames = await waiting
    
    // 对精灵帧排序并转换为 [时间，帧] 的格式
    const frames: Array<[number, SpriteFrame]> = sortSpriteFrame(spriteFrames).map((item, index) => [
      index * this.speed,  // 时间点（秒）
      item,                // 精灵帧
    ])
    track.channel.curve.assignSorted(frames)  // 将帧数据分配到轨道曲线

    // 创建动画剪辑
    this.animationClip = new AnimationClip()
    this.animationClip.name = this.spriteFrameDir  // 使用路径作为名称
    this.animationClip.duration = frames.length * this.speed  // 总时长 = 帧数 × 每帧时长
    this.animationClip.addTrack(track)  // 添加轨道
    this.animationClip.wrapMode = this.wrapMode  // 设置循环模式
    
    // 添加动画事件（如：攻击命中、脚步声音等）
    for (const event of this.events) {
      this.animationClip.events.push(event)
    }
    this.animationClip.updateEventDatas()  // 更新事件数据
  }

  /**
   * 执行状态 - 播放动画
   * 如果当前播放的动画与目标动画不同，则切换动画
   */
  run() {
    // 如果已经在播放目标动画，则不重复播放
    if (this.fsm.animationComponent.defaultClip?.name === this.animationClip.name) {
      return
    }

    // 设置默认动画剪辑并开始播放
    this.fsm.animationComponent.defaultClip = this.animationClip
    this.fsm.animationComponent.play()
  }
}
