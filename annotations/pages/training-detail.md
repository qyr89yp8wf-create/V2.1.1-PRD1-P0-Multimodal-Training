<!-- anno:start id="1" -->
### 页面内容
先核对本次任务使用的模型、数据和训练参数，再查看执行结果。

### 交互说明
| 用户操作 | 页面反馈 |
| --- | --- |
| 打开详情 | 默认展示当前任务的配置与进度 |
| 核对验证数据 | 按任务配置显示拆分比例或独立验证集 |
| 关闭抽屉 | 返回原训练列表 |

> 来源：PRD1 需求摘录及当前原型 · 训练详情 · 页面概述
基础模型后展示本次任务的模态。核对训练数据时查看本次选择的全部数据集；验证数据按本次选择显示拆分比例或指定数据集。
### 新增字段 · 模态类型
「基本信息」在「基础模型」后新增「模态类型」，与训练列表对应行一致，展示本次任务的「文本」或「图文理解」。
<!-- anno:end id="1" -->

<!-- anno:start id="2" -->
### 页面内容
同一任务的观测记录与模型产物分别在三个页签中查看。

### 交互说明
| 用户操作 | 页面反馈 |
| --- | --- |
| 训练效果 | 查看已上报的指标曲线 |
| 训练日志 | 查看任务的执行输出 |
| 模型 | 查看检查点与同步状态，对可同步产物发起同步到我的模型 |

> 来源：PRD1 需求摘录及当前原型 · 训练效果、日志与模型
### 异常与恢复

任务异常时先核对任务状态，再查看训练日志定位失败阶段。暂无上报指标时以实际日志为准；同步操作需要已有可用检查点。
<!-- anno:end id="2" -->

<!-- anno:start id="3" -->
### 查看训练效果
打开 504 号图文示例的训练效果，按训练 step 对照三组曲线。图表标题保留英文原始键，悬停曲线核对采样值。所有数值为演示数据。

| 字段 | 读取与展示规则 |
| --- | --- |
| img_tokens | 从每步训练日志读取图像 token 数，存在该字段才绘图。 |
| runtime_info/img_efficient_attn_ratio | 图像侧注意力效率，由训练标量记录。 |
| loss/maxvio、loss/reduced_balancing_loss | MoE 专家负载偏差与均衡损失，按模型上报展示。 |
| loss/reduced_mtp_loss | 启用多 token 预测并上报时展示。 |
| runtime_info/seqlen_tokens | 包含填充的序列槽位。累计消耗量单列展示。 |
| memory、time | 显存按 GB 记录，单步、加载、累计及预计剩余时间按秒记录。 |

[XTuner 训练日志与标量](https://xtuner.readthedocs.io/en/latest/_modules/xtuner/v1/train/trainer.html) · [模型损失归约](https://github.com/InternLM/xtuner/blob/main/xtuner/v1/model/base.py) · [MoE 统计](https://github.com/InternLM/xtuner/blob/main/xtuner/v1/model/moe/moe.py)
<!-- anno:end id="3" -->
