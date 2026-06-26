/**
 * @module EventManager
 * @description 全局事件中心 - 实现发布订阅模式
 * 
 * 设计模式：发布订阅模式（Publish-Subscribe Pattern）
 * 作用：解耦模块间的通信，实现松耦合的架构
 * 
 * 工作原理：
 * 1. 订阅者通过 on() 注册事件监听函数
 * 2. 发布者通过 emit() 触发事件
 * 3. EventManager 遍历并执行所有订阅者的回调
 * 4. 取消订阅通过 off() 移除监听函数
 * 
 * 主要事件类型（EVENT_ENUM）：
 * - PLAYER_CTRL：玩家控制输入
 * - PLAYER_MOVE_END：玩家移动结束
 * - ATTACK_ENEMY：攻击敌人
 * - ATTACK_PLAYER：攻击玩家
 * - SCREEN_SHAKE：屏幕震动
 * - NEXT_LEVEL/RESTART_LEVEL：关卡控制
 * - RECORD_STEP/REVOKE_STEP：撤回功能
 * 
 * 使用示例：
 * // 订阅事件
 * EventManager.Instance.on(EVENT_ENUM.PLAYER_MOVE_END, this.onPlayerMoveEnd, this)
 * 
 * // 触发事件
 * EventManager.Instance.emit(EVENT_ENUM.PLAYER_MOVE_END)
 * 
 * // 取消订阅
 * EventManager.Instance.off(EVENT_ENUM.PLAYER_MOVE_END, this.onPlayerMoveEnd)
 */

import Singleton from '../Base/Singleton';

/**
 * 事件订阅项接口
 */
interface IItem {
  func: Function;   // 回调函数
  ctx: unknown;     // 函数执行的上下文（this 指向）
}

/**
 * 事件中心管理器
 */
export default class EventManager extends Singleton {
  // 获取单例实例
  static get Instance() {
    return super.GetInstance<EventManager>();
  }

  // 事件字典：key=事件名称，value=订阅者列表
  eventDic: Map<string, Array<IItem>> = new Map();

  /**
   * 订阅事件
   * @param event - 事件名称
   * @param func - 回调函数
   * @param ctx - 回调函数的 this 指向谁
   */
  on(event: string, func: Function, ctx?: unknown) {
    if (this.eventDic.has(event)) {
      // 事件已存在，添加到订阅列表
      this.eventDic.get(event).push({ func, ctx });//get(event) 获取eventDic: Map<string, Array<IItem>> 
      // 中的对应时间的 Array<IItem>> 数组
      // push() 方法将新元素添加到数组的末尾
      // 这里将 func 和 ctx 作为对象添加到 Array<IItem>> 中
    } else {
      // 事件不存在，创建新的订阅列表
      this.eventDic.set(event, [{ func, ctx }]);
    }
  }

  /**
   * 取消订阅
   * @param event - 事件名称
   * @param func - 要移除的回调函数
   */
  off(event: string, func: Function) {
    if (this.eventDic.has(event)) {
      // 找到函数在数组中的索引
      const index = this.eventDic.get(event).findIndex(i => func === i.func);//this.eventDic.get(event)
      //  获取eventDic: Map<string, Array<IItem>>  中的对应的 Array<IItem>> 数组
      // findIndex() 方法返回第一个满足条件的元素的索引，或 -1,
      // i代表数组里的每一个监听器对象，=》是箭头函数，意思是对每个i判断
      // 如果找到则删除（index > -1 时执行 splice），没找到index=-1
      index > -1 && this.eventDic.get(event).splice(index, 1);//splice(index, 1) 删除数组中索引为 index 的元素
    }
  }

  /**
   * 触发事件
   * @param event - 事件名称
   * @param params - 传递给回调函数的参数
   */
  emit(event: string, ...params: unknown[])//params: unknown[]剩余参数语法：接收任意多个参数，
  // 打包成数组→ 你调用时写 emit('test', 1, 2, 3)，这里 params = [1,2,3]
   {
    if (this.eventDic.has(event)) {
      // 遍历所有订阅者并执行回调
      this.eventDic.get(event).forEach(({ func, ctx }) => //遍历 Array<IItem>> 中的每个元素
        {
        // 如果有 ctx 则使用 apply 绑定 this，否则直接调用
        ctx ? func.apply(ctx, params) : func(...params);
      });
    }
  }

  /**
   * 清空所有事件
   * 调用时机：场景切换时清理所有监听
   */
  clear() {
    this.eventDic.clear();
  }
}
