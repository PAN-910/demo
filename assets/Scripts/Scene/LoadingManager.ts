/**
 * @module LoadingManager
 * @description 加载场景管理器 - 游戏初始加载界面
 * 
 * 职责：
 * 1. 显示加载进度条
 * 2. 预加载游戏资源（texture 目录）
 * 3. 加载完成后跳转到开始场景
 * 
 * 使用方式：
 * 作为 Component 添加到 Loading 场景的 Canvas 节点上
 */

import { _decorator, Component, director, ProgressBar, resources } from 'cc'
import { SCENE_ENUM } from '../../Enum'
const { ccclass, property } = _decorator

/**
 * 加载场景管理器类
 */
@ccclass('LoadingManager')
export class LoadingManager extends Component {
  @property(ProgressBar)
  bar: ProgressBar  // 进度条组件（在编辑器中绑定）

  /**
   * onLoad - 组件加载时调用
   * 开始预加载资源
   */
  onLoad() {
    this.preLoad()
  }
  
  /**
   * preLoad - 预加载游戏资源
   * 流程：
   * 1. 预加载开始场景（Start）
   * 2. 预加载 texture 目录下的所有资源
   * 3. 更新进度条
   * 4. 加载失败时重试
   * 5. 加载成功后跳转到开始场景
   */
  preLoad() {
    director.preloadScene(SCENE_ENUM.Start)  // 预加载开始场景
    
    // 预加载资源目录
    resources.preloadDir(
      'texture',  // 资源目录名
      (cur, total) => {
        // 进度回调
        this.bar.progress = cur / total  // 更新进度条
      },
      async err => {
        // 完成回调
        if (err) {
          // 加载失败，等待 2 秒后重试
          await new Promise(rs => {
            setTimeout(rs, 2000)
          })
          this.preLoad()  // 重新加载
          return
        }

        // 加载成功，跳转到开始场景
        director.loadScene(SCENE_ENUM.Start)
      },
    )
  }
}
