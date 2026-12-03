window.__VITAMIN_ANNOTATION_CONFIG__ = {
  "version": 1,
  "title": "PRD1 交互标注",
  "mermaid": {},
  "runtime": {
    "initialMode": "preview"
  },
  "annotations": [
    {
      "id": "1",
      "page": "/dataset-detail.html",
      "moduleName": "数据集详情 · 页面概述",
      "type": "page",
      "target": {
        "selector": ".ant-drawer-header"
      },
      "sourceRefs": [
        "R01-data",
        "R02-data"
      ],
      "key": "prd1:dataset-detail-html:1",
      "scope": "prd1",
      "markdown": "### 页面内容\n核对当前记录的用途、模态、发布状态及导入文件。\n\n### 交互说明\n| 用户操作 | 页面反馈 |\n| --- | --- |\n| 打开详情 | 默认进入基础信息，显示数据集和文件清单 |\n| 点击关闭 | 返回原列表，继续当前筛选 |\n\n> 来源：PRD1 需求摘录及当前原型 · 数据集详情 · 页面概述\n\n### 图文数据核对\n文件区按来源 ZIP 展示清单和包内图片。核对后返回数据集列表操作，发布后的版本可供训练或评测引用。\n\n### 新增字段 · 模态类型\n「基础信息」在「数据用途」前新增「模态类型」，与数据集列表对应行一致，可取「文本」或「图文理解」。"
    },
    {
      "id": "2",
      "page": "/dataset-detail.html",
      "moduleName": "样本清单、图片目录与导出",
      "type": "interaction",
      "target": {
        "selector": ".ant-drawer .ant-tabs-nav"
      },
      "sourceRefs": [
        "R01-data",
        "R02-data"
      ],
      "key": "prd1:dataset-detail-html:2",
      "scope": "prd1",
      "markdown": "### 页面内容\n\n使用「样本清单」核对原始上传数据，使用「图片目录」核对包内图片及其路径。\n\n### 交互说明\n\n| 用户操作 | 页面反馈 |\n| --- | --- |\n| 打开数据预览 | 默认打开「样本清单」。一个代码框显示当前 ZIP 的前 10 条原始记录，不足 10 条时显示实际数量。 |\n| 切到图片目录 | 按样本首次引用的顺序预览最多 10 张不同图片，每张图保留包内路径，例如 images/chart.png。 |\n| 切换来源 ZIP | 仅在存在多个 ZIP 时可选。清单与图片目录同步切到同一来源，来回切换页签保留来源。 |\n| 导出样本清单 | 下载当前来源 ZIP 内完整的原始清单。与原包图片一起打包后可重新导入。 |\n| 查看未保存原始包的记录 | 页面提示重新导入原始 ZIP。 |\n\n### 业务规则\n\n- 清单里的图片引用相对本包的 images/ 目录。同一个 ZIP 的多条问答可使用一张图，目录里只展示一次。\n- 同一路径可以出现在不同 ZIP 中。页面始终用当前来源 ZIP 的图片。\n- 内置图文示例与下载模板共用单图数据，包含围绕同一张图展开的多轮问答。\n\n> 来源：PRD.md 第 2 节及本次图文预览评审要求。\n\n### 异常与恢复\n\n历史记录缺少原始 ZIP 时按页面提示重新导入原包。多个包中存在同名图片时先切换来源 ZIP，再按路径核对。"
    },
    {
      "id": "1",
      "page": "/dataset-form.html",
      "moduleName": "注册数据集 · 页面概述",
      "type": "page-global",
      "target": {
        "selector": "",
        "fallbackSelectors": []
      },
      "markdown": "### 页面内容\n从用途菜单进入，填写基本信息、上传数据并导入。导入完成后先核对详情，再决定是否发布。\n\n### 交互说明\n| 用户操作 | 页面反馈 |\n| --- | --- |\n| 从列表进入 | 页面沿用选定的用途 |\n| 点击顶部面包屑「我的数据集」 | 返回数据集列表；末级显示当前页面名称。 |\n| 完成导入 | 打开新记录的详情，初始状态为未发布 |\n\n> 来源：PRD1 需求摘录及当前原型 · 注册数据集 · 页面概述",
      "sourceRefs": [
        "R01-data",
        "R02-data"
      ],
      "key": "prd1:dataset-form-html:1",
      "scope": "prd1"
    },
    {
      "id": "2",
      "page": "/dataset-form.html",
      "moduleName": "基本信息与模态",
      "type": "field",
      "target": {
        "selector": "#section-1"
      },
      "markdown": "### 页面内容\n模态决定模板内容和上传检查项。\n\n### 交互说明\n| 用户操作 | 页面反馈 |\n| --- | --- |\n| 填写名称 | 2–50 个字符，支持中英文、数字及短横线、下划线、点号，首字符为字母或数字 |\n| 填写描述 | 选填，最多 200 个字符 |\n| 选择视觉理解 | 使用包含图片引用的对话样本 |\n| 选择训练类型 | 默认选中 SFT / RL；DPO 和 CPT 置灰 |\n\n### 字段说明\n| 字段 | 控件 | 用途 | 约束 |\n| --- | --- | --- | --- |\n| 数据集名称 | 文本 | 在数据选择器中识别数据集 | 必填，2–50 字符 |\n| 数据集描述 | 多行文本 | 说明样本范围 | 选填，最多 200 字 |\n| 模态类型 | 单选卡 | 决定模板和样本检查项 | 文本生成、视觉理解 |\n\n> 来源：PRD1 需求摘录及当前原型 · 基本信息与模态",
      "sourceRefs": [
        "R01-data",
        "R02-data"
      ],
      "key": "prd1:dataset-form-html:2",
      "scope": "prd1"
    },
    {
      "id": "3",
      "page": "/dataset-form.html",
      "moduleName": "上传与错误修正",
      "type": "rule",
      "target": {
        "selector": "#section-2"
      },
      "sourceRefs": [
        "R01-data",
        "R02-data"
      ],
      "key": "prd1:dataset-form-html:3",
      "scope": "prd1",
      "markdown": "### 页面内容\n一个 ZIP 同时携带样本清单和图片。上传时完成校验，导入按钮随校验结果更新。\n\n### 交互说明\n| 用户操作 | 页面反馈 |\n| --- | --- |\n| 添加 ZIP | 根目录读取 train.jsonl，逐行检查对话结构及训练目标回答 |\n| 校验文件结构 | ① 上传完整、可解包的 ZIP。② 根目录含 train.jsonl 和 images/，图片可位于子目录。③ 清单为 UTF-8，至少一条样本，跳过空行，错误按原文件行号定位。④ 图片为 JPEG 或 PNG，扩展名与实际编码一致，文件可解码。 |\n| 发现错误 | 文件行显示错误总数和单行摘要，超长省略；悬停或键盘聚焦摘要可逐条查看完整行号及原因。移除或替换出错文件后重新校验 |\n| 全部通过 | 填写合规名称后点击导入，保存有效样本数并打开详情 |\n\n### 业务规则\n- 每条图文样本引用一张图，可围绕该图进行多轮问答。模型训练样本至少包含一条参考回答。\n- 同一路径可出现在不同 ZIP 中。每个 ZIP 只查找自己包内的图片。\n- 同批上传中存在错误文件时，需先处理该文件再导入。\n\n> 来源：PRD.md 第 2 节及本次图文预览评审要求\n\n### 异常与恢复\n\n名称校验失败时定位到名称输入框。多个 ZIP 中存在错误时，替换同名包或移除错误包，再导入其余文件。原始文件保存失败时留在表单，检查浏览器存储空间后重试。\n\n### 业务规则\n图文 ZIP 单包最大 1 GB，每个数据集累计最多 5 包，压缩后合计最大 2 GB。同名替换按新文件计算，超限时保留原列表。选入文件后显示六列：文件名称、大小、上传进度、校验进度、校验结果、操作；移除最后一个文件后隐藏表格，保留上传区与模板入口。原型以本地读取字节演示上传进度，按清单检查进度单列展示。各用途数据集统一使用本节上传交互：选择或拖入文件、查看逐文件校验结果、悬停查看完整错误、移除或替换文件。模板及校验规则随用途和模态切换。"
    },
    {
      "id": "4",
      "page": "/dataset-form.html",
      "moduleName": "模板与说明",
      "type": "interaction",
      "target": {
        "selector": ".prd-template"
      },
      "sourceRefs": [
        "R01-data",
        "R02-data"
      ],
      "key": "prd1:dataset-form-html:4",
      "scope": "prd1",
      "markdown": "### 页面内容\n下载可直接检查的样例包，或先查看字段和目录约定。\n\n### 交互说明\n| 用户操作 | 页面反馈 |\n| --- | --- |\n| 点击下载模板 | 按所选模态获取 ZIP。图文模板含 10 条单图样本及 10 张配套图片。 |\n| 点击模板说明 | 浮层展示字段要求、文件结构及对话样例，关闭后继续上传 |\n\n> 来源：PRD.md 第 2 节及本次图文预览评审要求"
    },
    {
      "id": "5",
      "page": "/dataset-form.html",
      "moduleName": "左侧导航 · 图标与展开收起",
      "type": "interaction",
      "target": {
        "selector": ".prd-nav-toggle"
      },
      "markdown": "### 交互说明\n| 用户操作 | 页面反馈 |\n| --- | --- |\n| 展开导航 | 按业务分组显示图标与菜单名，当前页面高亮。 |\n| 点击收起 | 左侧仅保留图标，内容区获得更多宽度。悬停图标可查看菜单名。 |\n| 点击展开或切换页面 | 可恢复完整菜单。同一标签页内沿用上次的收起状态。 |\n\n### 悬停反馈\n收起时，指向或聚焦菜单图标，右侧显示名称气泡。展开时悬停消息图标、收起时悬停头像，可查看消息中心。移开后浮层关闭。\n\n文本生成和视觉理解均提供「模板说明」。选择模态后点击上传区下方的入口，右侧抽屉展示对应的数据要求、字段解释、文件结构和对话样例；视觉理解样例展示首轮 content 数组：image_url.url 引用包内图片，image_wh 表示原图宽高，text 用 <IMG_CONTEXT> 引用图片。",
      "sourceRefs": [
        "R01-data",
        "R02-data"
      ],
      "key": "prd1:dataset-form-html:5",
      "scope": "prd1"
    },
    {
      "id": "6",
      "page": "/dataset-form.html",
      "moduleName": "本页内容 · 目录定位",
      "type": "interaction",
      "target": {
        "selector": ".bc-page-body > aside"
      },
      "markdown": "### 交互说明\n| 用户操作 | 页面反馈 |\n| --- | --- |\n| 点击章节名称 | 滚动至对应标题，目录突出显示当前章节。 |\n| 手动滚动 | 当前章节随正文位置更新，已填写内容保留。 |",
      "sourceRefs": [
        "R01-data",
        "R02-data"
      ],
      "key": "prd1:dataset-form-html:6",
      "scope": "prd1"
    },
    {
      "id": "7",
      "page": "/dataset-form.html",
      "moduleName": "底部操作条",
      "type": "interaction",
      "target": {
        "selector": ".bc-footer-bar"
      },
      "markdown": "### 交互说明\n| 用户操作 | 页面反馈 |\n| --- | --- |\n| 滚动表单 | 主操作排列在左，取消在最右。 |\n| 导入 | 上传完成且通过校验后可用。点击后校验名称并进入数据集详情。 |\n| 取消 | 返回数据集列表。 |",
      "sourceRefs": [
        "R01-data",
        "R02-data"
      ],
      "key": "prd1:dataset-form-html:7",
      "scope": "prd1"
    },
    {
      "id": "1",
      "page": "/index.html",
      "moduleName": "我的数据集 · 页面概述",
      "type": "page-global",
      "target": {
        "selector": "",
        "fallbackSelectors": []
      },
      "markdown": "### 页面内容\n在这里登记训练或评测用的数据。一次导入形成一条记录，发布后可以在训练配置中选择。\n\n### 交互说明\n| 用户操作 | 页面反馈 |\n| --- | --- |\n| 查找已有数据 | 按名称或 ID 搜索，结合表头筛选缩小范围 |\n| 核对内容 | 点击名称或详情，在当前列表上打开抽屉 |\n\n> 来源：PRD1 需求摘录及当前原型 · 我的数据集 · 页面概述\n\n### 步骤说明的展开与收起\n默认展开「准备数据 → 上传创建 → 发布锁定 → 训练/评测中引用」。点击标题旁的「收起说明」隐藏四步指引，表格上移；点击「展开说明」恢复。切换时保留搜索、筛选和当前页。\n\n### 业务规则\n所有列表页统一采用可收起、展开的步骤说明条及列表表格样式：表头单行、操作列右侧固定、横向滚动其余字段，分页位于底部。",
      "sourceRefs": [
        "R01-list"
      ],
      "key": "prd1:index-html:1",
      "scope": "prd1"
    },
    {
      "id": "2",
      "page": "/index.html",
      "moduleName": "按用途新建",
      "type": "interaction",
      "target": {
        "selector": ".prd-purpose"
      },
      "markdown": "### 页面内容\n用途决定后续使用入口，在新建时选定。\n\n### 交互说明\n| 用户操作 | 页面反馈 |\n| --- | --- |\n| 点击新建数据集 | 展开模型训练、任务环境、评测、推理四项 |\n| 准备 SFT 样本 | 选模型训练数据集，进入对应注册表单 |\n| 准备独立验证数据 | 选评测数据集，在表单中选视觉理解以登记图文样本 |\n\n> 来源：PRD1 需求摘录及当前原型 · 按用途新建",
      "sourceRefs": [
        "R01-list"
      ],
      "key": "prd1:index-html:2",
      "scope": "prd1"
    },
    {
      "id": "3",
      "page": "/index.html",
      "moduleName": "状态与操作",
      "type": "rule",
      "target": {
        "selector": ".bc-table"
      },
      "sourceRefs": [
        "R01-list"
      ],
      "key": "prd1:index-html:3",
      "scope": "prd1",
      "markdown": "### 页面内容\n用发布状态判断一条数据是否可以被训练任务引用。\n\n### 交互说明\n| 用户操作 | 页面反馈 |\n| --- | --- |\n| 核对未发布记录 | 在详情中预览样本，返回列表可继续编辑 |\n| 点击发布并确认 | 列表状态更新为已发布，编辑入口置灰 |\n\n> 来源：PRD1 需求摘录及当前原型 · 状态与操作\n\n### 交互说明\n| 用户操作 | 页面反馈 |\n| --- | --- |\n| 筛选模态 | 按数据集登记的模态筛选。 |\n| 组合搜索与筛选 | 输入名称或 ID、按列设置筛选，列表从第一页展示。点击排序图标切换顺序。 |\n| 横向滚动与翻页 | 操作列固定在右侧。底部显示当前结果总数，可翻页或调整每页条数。 |\n\n### 图文数据核对\n打开图文详情，可按来源 ZIP 核对样本清单和图片目录。\n\n### 异常与恢复\n\n发布或删除前弹出确认。取消后仍停留在原列表，记录状态保持原值。搜索无结果时可清除搜索条件。\n\n### 表格视觉样式\n浅灰表头单行展示，筛选与排序图标紧邻对应字段。名称为蓝色文字，ID 在下一行以弱色展示。行间使用细分隔线，操作列固定在右侧，其余列可横向滚动。悬停名称和文字按钮时保持无下划线。分页位于底部右侧，条数菜单高亮当前选项。\n\n### 新增字段 · 模态类型\n列表在「数据用途」前新增「模态类型」列，显示「文本」或「图文理解」。打开同一数据集的详情抽屉，在「基础信息」的「数据用途」前可查看相同的值。"
    },
    {
      "id": "4",
      "page": "/index.html",
      "moduleName": "左侧导航 · 图标与展开收起",
      "type": "interaction",
      "target": {
        "selector": ".prd-nav-toggle"
      },
      "markdown": "### 交互说明\n| 用户操作 | 页面反馈 |\n| --- | --- |\n| 展开导航 | 按业务分组显示图标与菜单名，当前页面高亮。 |\n| 点击收起 | 左侧仅保留图标，内容区获得更多宽度。悬停图标可查看菜单名。 |\n| 点击展开或切换页面 | 可恢复完整菜单。同一标签页内沿用上次的收起状态。 |\n\n### 悬停反馈\n收起时，指向或聚焦菜单图标，右侧显示名称气泡。展开时悬停消息图标、收起时悬停头像，可查看消息中心。移开后浮层关闭。",
      "sourceRefs": [
        "R01-list"
      ],
      "key": "prd1:index-html:4",
      "scope": "prd1"
    },
    {
      "id": "1",
      "page": "/models.html",
      "moduleName": "我的模型 · 模型列表",
      "type": "interaction",
      "target": {
        "selector": ".ant-table-wrapper"
      },
      "markdown": "### 交互说明\n| 用户操作 | 页面反馈 |\n| --- | --- |\n| 核对模型能力 | 基础模型后显示模态标签，同一模型可同时支持文本和图文理解。 |\n| 查找模型 | 可搜索模型名称，通过表头筛选基础模型、训练方法、参数更新方式，按创建时间排序。 |\n| 查看来源或管理模型 | 有来源任务的记录可跳转训练详情。操作列支持编辑、下载和删除。翻页或切换每页条数浏览结果。 |\n\n模态类型支持多个标签。核对图文产物时，先查看来源基模与任务，再在训练表单的「我的模型」页签查找该模型。\n\n### 异常与恢复\n\n搜索无匹配项时清除关键字或调整筛选。来源任务用于核对本次同步的检查点；演示记录的能力标签按来源基模展示。\n\n### 业务规则\n所有列表页统一采用可收起、展开的步骤说明条及列表表格样式：表头单行、操作列右侧固定、横向滚动其余字段，分页位于底部。",
      "sourceRefs": [
        "R05-models"
      ],
      "key": "prd1:models-html:1",
      "scope": "prd1"
    },
    {
      "id": "2",
      "page": "/models.html",
      "moduleName": "左侧导航 · 图标与展开收起",
      "type": "interaction",
      "target": {
        "selector": ".prd-nav-toggle"
      },
      "markdown": "### 交互说明\n| 用户操作 | 页面反馈 |\n| --- | --- |\n| 展开导航 | 按业务分组显示图标与菜单名，当前页面高亮。 |\n| 点击收起 | 左侧仅保留图标，内容区获得更多宽度。悬停图标可查看菜单名。 |\n| 点击展开或切换页面 | 可恢复完整菜单。同一标签页内沿用上次的收起状态。 |\n\n### 悬停反馈\n收起时，指向或聚焦菜单图标，右侧显示名称气泡。展开时悬停消息图标、收起时悬停头像，可查看消息中心。移开后浮层关闭。",
      "sourceRefs": [
        "R05-models"
      ],
      "key": "prd1:models-html:2",
      "scope": "prd1"
    },
    {
      "id": "1",
      "page": "/training-detail.html",
      "moduleName": "训练详情 · 页面概述",
      "type": "page",
      "target": {
        "selector": ".ant-drawer-header"
      },
      "markdown": "### 页面内容\n先核对本次任务使用的模型、数据和训练参数，再查看执行结果。\n\n### 交互说明\n| 用户操作 | 页面反馈 |\n| --- | --- |\n| 打开详情 | 默认展示当前任务的配置与进度 |\n| 核对验证数据 | 按任务配置显示拆分比例或独立验证集 |\n| 关闭抽屉 | 返回原训练列表 |\n\n> 来源：PRD1 需求摘录及当前原型 · 训练详情 · 页面概述\n\n基础模型后展示本次任务的模态。核对训练数据时查看本次选择的全部数据集；验证数据按本次选择显示拆分比例或指定数据集。\n\n### 新增字段 · 模态类型\n「基本信息」在「基础模型」后新增「模态类型」，与训练列表对应行一致，展示本次任务的「文本」或「图文理解」。",
      "sourceRefs": [
        "R03-jobs",
        "R05-jobs"
      ],
      "key": "prd1:training-detail-html:1",
      "scope": "prd1"
    },
    {
      "id": "2",
      "page": "/training-detail.html",
      "moduleName": "训练效果、日志与模型",
      "type": "interaction",
      "target": {
        "selector": ".ant-drawer .ant-tabs-nav"
      },
      "markdown": "### 页面内容\n同一任务的观测记录与模型产物分别在三个页签中查看。\n\n### 交互说明\n| 用户操作 | 页面反馈 |\n| --- | --- |\n| 训练效果 | 查看已上报的指标曲线 |\n| 训练日志 | 查看任务的执行输出 |\n| 模型 | 查看检查点与同步状态，对可同步产物发起同步到我的模型 |\n\n> 来源：PRD1 需求摘录及当前原型 · 训练效果、日志与模型\n\n### 异常与恢复\n\n任务异常时先核对任务状态，再查看训练日志定位失败阶段。暂无上报指标时以实际日志为准；同步操作需要已有可用检查点。",
      "sourceRefs": [
        "R03-jobs",
        "R05-jobs"
      ],
      "key": "prd1:training-detail-html:2",
      "scope": "prd1"
    },
    {
      "id": "3",
      "page": "/training-detail.html",
      "moduleName": "图文 SFT 指标与来源",
      "type": "interaction",
      "target": {
        "selector": ".sft-vision-metrics"
      },
      "markdown": "### 查看训练效果\n打开 504 号图文示例的训练效果，按训练 step 对照三组曲线。图表标题保留英文原始键，悬停曲线核对采样值。所有数值为演示数据。\n\n| 字段 | 读取与展示规则 |\n| --- | --- |\n| img_tokens | 从每步训练日志读取图像 token 数，存在该字段才绘图。 |\n| runtime_info/img_efficient_attn_ratio | 图像侧注意力效率，由训练标量记录。 |\n| loss/maxvio、loss/reduced_balancing_loss | MoE 专家负载偏差与均衡损失，按模型上报展示。 |\n| loss/reduced_mtp_loss | 启用多 token 预测并上报时展示。 |\n| runtime_info/seqlen_tokens | 包含填充的序列槽位。累计消耗量单列展示。 |\n| memory、time | 显存按 GB 记录，单步、加载、累计及预计剩余时间按秒记录。 |\n\n[XTuner 训练日志与标量](https://xtuner.readthedocs.io/en/latest/_modules/xtuner/v1/train/trainer.html) · [模型损失归约](https://github.com/InternLM/xtuner/blob/main/xtuner/v1/model/base.py) · [MoE 统计](https://github.com/InternLM/xtuner/blob/main/xtuner/v1/model/moe/moe.py)",
      "sourceRefs": [
        "R03-jobs",
        "R05-jobs"
      ],
      "key": "prd1:training-detail-html:3",
      "scope": "prd1"
    },
    {
      "id": "1",
      "page": "/training-form.html",
      "moduleName": "新建训练 · 页面概述",
      "type": "page-global",
      "target": {
        "selector": "",
        "fallbackSelectors": []
      },
      "markdown": "### 页面内容\n选择模型、数据和训练参数后，可保存草稿或确认提交。\n\n### 交互说明\n| 用户操作 | 页面反馈 |\n| --- | --- |\n| 仅保存 | 填写至少两个字符的任务名称后，返回列表并生成未提交任务 |\n| 提交 | 检查模型、数据和参数，通过后弹出确认框 |\n| 确认提交 | 返回列表，任务进入等待状态 |\n| 取消确认 | 保留当前表单供继续调整 |\n\n### 业务规则\n| 动作 | 列表结果 | 后续操作 |\n| --- | --- | --- |\n| 仅保存 | 未提交 | 从列表编辑后再提交 |\n| 确认提交 | 等待中 | 从详情跟踪进度 |\n\n> 来源：PRD1 需求摘录及当前原型 · 新建训练 · 页面概述",
      "sourceRefs": [
        "R03-training",
        "R04-training",
        "R05-training"
      ],
      "key": "prd1:training-form-html:1",
      "scope": "prd1"
    },
    {
      "id": "2",
      "page": "/training-form.html",
      "moduleName": "模型与训练阶段",
      "type": "interaction",
      "target": {
        "selector": "#section-2"
      },
      "markdown": "### 交互说明\n| 用户操作 | 页面反馈 |\n| --- | --- |\n| 选择基础模型 | 预置模型与我的模型均可搜索。名称后的标签展示模型能力，两个来源标签分别显示模型数。 |\n| 选择模态 | 任务使用一种模态。选择纯文本模型后仅能选文本，切换模态时清空原训练集和验证集。 |\n| 选择训练阶段 | SFT 可用。RL 卡片使用浅灰边框与灰色圆点，鼠标悬停显示禁用。 |\n\n模型弹窗的搜索框在来源标签上方；切换预置模型与我的模型后，可查看模态标签并点选。\n\n候选模型的模态标签用于说明输入能力。提交时另行判断当前模型是否开放训练。",
      "sourceRefs": [
        "R03-training",
        "R04-training",
        "R05-training"
      ],
      "key": "prd1:training-form-html:2",
      "scope": "prd1"
    },
    {
      "id": "3",
      "page": "/training-form.html",
      "moduleName": "数据配置",
      "type": "rule",
      "target": {
        "selector": "#section-3"
      },
      "markdown": "### 页面内容\n配置本次任务的训练数据，以及用于验证的数据来源。\n\n### 交互说明\n| 用户操作 | 页面反馈 |\n| --- | --- |\n| 在「训练数据」下点击「添加数据集」 | 打开多选弹窗，展示已发布的数据集。可选择同模态的 SFT/RL训练、任务环境评测结果两种用途，其余行置灰。再次打开时回显已选项。 |\n| 搜索、翻页、勾选 | 支持按名称或 ID 搜索。可选项排在前，各组按更新时间倒排。点击行或复选框切换选择，底部同步显示已选数量和名称，搜索和翻页保留勾选。 |\n| 点击「确定」或「取消」 | 至少勾选一项后可确定，所有已选项回填表单。取消或关闭弹窗保留打开前的选择。 |\n| 配置验证数据 | 选「训练集拆分」时填写 1–50 的整数，输入超过 50 的数值立即回填为 50%；选「指定数据」时点击「添加数据集」，在同款弹窗中多选同模态的 SFT/RL训练或任务环境评测结果数据集。 |\n| 切换模态 | 清空原先选定的训练集和指定验证集，按新模态重新选择。 |\n| 悬停「平台精选」 | 显示「建设中，尽情期待。」 |\n\n### 待确认项\n自动拆分时按图片归组的执行规则待评审。\n\n### 业务规则\n确定后，在对应「添加数据集」按钮下逐行显示名称/版本、样本量、更新时间、采样规则和删除操作。删除只移除本栏引用；移除最后一项后隐藏表格。",
      "sourceRefs": [
        "R03-training",
        "R04-training",
        "R05-training"
      ],
      "key": "prd1:training-form-html:3",
      "scope": "prd1"
    },
    {
      "id": "4",
      "page": "/training-form.html",
      "moduleName": "常用与高级参数",
      "type": "interaction",
      "target": {
        "selector": ".prd-advanced-toggle"
      },
      "markdown": "### 页面内容\n保存间隔、日志间隔和随机种子常驻，其他参数按需展开。\n\n### 交互说明\n| 用户操作 | 页面反馈 |\n| --- | --- |\n| 点击更多设置 | 展开上下文长度、学习率、批次、轮数等高级参数 |\n| 点击末尾的收起 | 回到常用参数，已填的高级设置保留 |\n| 提交越界值 | 轮数、批次和上下文长度等须为正整数，学习率须大于零 |\n\n> 来源：PRD1 需求摘录及当前原型 · 常用与高级参数\n\n### 交互说明\n| 用户操作 | 页面反馈 |\n| --- | --- |\n| 调整高级参数 | 拼接到最大长度使用开关，学习率调度在 cosine、linear、constant 中单选。 |\n\n参数更新方法为单选，默认 LoRA，可切换为全量更新。「训练参数」作为小标题承接保存间隔等配置。\n\n### 图文配方的回填与覆盖\n\n| 操作 | 当前表单如何变化 |\n| --- | --- |\n| 选择图文基模、LoRA 或全量更新 | 首次进入该组合时载入对应默认值。我的模型按来源基模匹配。切回同一组合时保留本次编辑值。 |\n| 选择 LoRA | 可调整秩、缩放与 dropout，核对目标层预设。全量更新时仅显示相应更新范围。 |\n| 开启拼接 | 显示打包长度，须大于等于单样本最大长度。关闭后该项退出本次配置。 |\n| 自定义图像输入上限 | Qwen 填单图最大像素数，Intern 填单图最大分块数，均为正整数；默认跟随模型处理器。 |\n| 比较配方 | Intern-S1-mini 全量示例为上下文 8192、打包 16384；Qwen3.5-4B 全量示例为上下文 4096。实际发布按组合验证。 |\n\n### 业务规则\n训练参数表单随所选训练阶段和模态级联变化。当前开放 SFT：文本使用文本配方，图文理解显示图像相关参数；基础模型与参数更新方法进一步决定默认值和 LoRA 专属项。",
      "sourceRefs": [
        "R03-training",
        "R04-training",
        "R05-training"
      ],
      "key": "prd1:training-form-html:4",
      "scope": "prd1"
    },
    {
      "id": "5",
      "page": "/training-form.html",
      "moduleName": "左侧导航 · 图标与展开收起",
      "type": "interaction",
      "target": {
        "selector": ".prd-nav-toggle"
      },
      "markdown": "### 交互说明\n| 用户操作 | 页面反馈 |\n| --- | --- |\n| 展开导航 | 按业务分组显示图标与菜单名，当前页面高亮。 |\n| 点击收起 | 左侧仅保留图标，内容区获得更多宽度。悬停图标可查看菜单名。 |\n| 点击展开或切换页面 | 可恢复完整菜单。同一标签页内沿用上次的收起状态。 |\n\n### 悬停反馈\n收起时，指向或聚焦菜单图标，右侧显示名称气泡。展开时悬停消息图标、收起时悬停头像，可查看消息中心。移开后浮层关闭。",
      "sourceRefs": [
        "R03-training",
        "R04-training",
        "R05-training"
      ],
      "key": "prd1:training-form-html:5",
      "scope": "prd1"
    },
    {
      "id": "6",
      "page": "/training-form.html",
      "moduleName": "本页内容 · 目录定位",
      "type": "interaction",
      "target": {
        "selector": ".bc-page-body > aside"
      },
      "markdown": "### 交互说明\n| 用户操作 | 页面反馈 |\n| --- | --- |\n| 点击章节名称 | 滚动至对应标题，目录突出显示当前章节。 |\n| 手动滚动 | 当前章节随正文位置更新，已填写内容保留。 |",
      "sourceRefs": [
        "R03-training",
        "R04-training",
        "R05-training"
      ],
      "key": "prd1:training-form-html:6",
      "scope": "prd1"
    },
    {
      "id": "7",
      "page": "/training-form.html",
      "moduleName": "底部操作条",
      "type": "interaction",
      "target": {
        "selector": ".bc-footer-bar"
      },
      "markdown": "### 交互说明\n| 用户操作 | 页面反馈 |\n| --- | --- |\n| 滚动表单 | 主操作排列在左，取消在最右。 |\n| 提交 | 检查训练名称、模型、训练数据和参数。指定验证集时同时检查验证数据，确认后进入等待状态。 |\n| 仅保存 | 保留当前配置为未提交任务，可从列表继续编辑。 |\n| 取消 | 返回训练任务列表。 |\n\n### 异常与恢复\n\n仅保存和提交都检查名称。提交时若基模尚未开放、训练集为空、指定验证集漏选或拆分比例超出 1–50 的整数范围，提示原因并保留表单。修正后重新提交；取消最终确认仍可继续编辑。",
      "sourceRefs": [
        "R03-training",
        "R04-training",
        "R05-training"
      ],
      "key": "prd1:training-form-html:7",
      "scope": "prd1"
    },
    {
      "id": "1",
      "page": "/training.html",
      "moduleName": "模型训练 · 页面概述",
      "type": "page-global",
      "target": {
        "selector": "",
        "fallbackSelectors": []
      },
      "markdown": "### 页面内容\n跟踪任务从配置、排队到运行完成的过程。\n\n### 交互说明\n| 用户操作 | 页面反馈 |\n| --- | --- |\n| 新建模型训练 | 进入配置表单 |\n| 点击任务名称 | 在抽屉核对配置、训练效果、日志和模型产物 |\n\n> 来源：PRD1 需求摘录及当前原型 · 模型训练 · 页面概述\n\n### 业务规则\n所有列表页统一采用可收起、展开的步骤说明条及列表表格样式：表头单行、操作列右侧固定、横向滚动其余字段，分页位于底部。",
      "sourceRefs": [
        "R03-jobs",
        "R05-jobs"
      ],
      "key": "prd1:training-html:1",
      "scope": "prd1"
    },
    {
      "id": "2",
      "page": "/training.html",
      "moduleName": "任务状态与可用操作",
      "type": "rule",
      "target": {
        "selector": ".bc-table"
      },
      "markdown": "### 页面内容\n任务状态决定能否编辑，进度表示当前任务已执行的比例。\n\n### 交互说明\n| 用户操作 | 页面反馈 |\n| --- | --- |\n| 查找任务 | 可按名称、ID 或任务环境名称搜索，再结合表头排序与筛选 |\n| 编辑未提交任务 | 回填已保存配置 |\n| 复制已有任务 | 生成独立草稿并打开编辑表单 |\n| 查看已完成任务 | 在详情的模型页签查看检查点及同步状态 |\n\n> 来源：PRD1 需求摘录及当前原型 · 任务状态与可用操作\n\n### 交互说明\n| 用户操作 | 页面反馈 |\n| --- | --- |\n| 筛选模态 | 按本次任务的模态筛选。 |\n| 组合搜索与筛选 | 输入名称或 ID、按列设置筛选，列表从第一页展示。点击排序图标切换顺序。 |\n| 横向滚动与翻页 | 操作列固定在右侧。底部显示当前结果总数，可翻页或调整每页条数。 |\n\n### 异常与恢复\n\n终止任务或删除草稿时先确认。取消后任务保持原状态；确认终止后可从列表查看该任务。\n\n### 新增字段 · 模态类型\n列表在「基础模型」后新增「模态类型」列，显示本次训练选择的「文本」或「图文理解」。任务详情抽屉的「基本信息」也在「基础模型」后展示该值。",
      "sourceRefs": [
        "R03-jobs",
        "R05-jobs"
      ],
      "key": "prd1:training-html:2",
      "scope": "prd1"
    },
    {
      "id": "3",
      "page": "/training.html",
      "moduleName": "左侧导航 · 图标与展开收起",
      "type": "interaction",
      "target": {
        "selector": ".prd-nav-toggle"
      },
      "markdown": "### 交互说明\n| 用户操作 | 页面反馈 |\n| --- | --- |\n| 展开导航 | 按业务分组显示图标与菜单名，当前页面高亮。 |\n| 点击收起 | 左侧仅保留图标，内容区获得更多宽度。悬停图标可查看菜单名。 |\n| 点击展开或切换页面 | 可恢复完整菜单。同一标签页内沿用上次的收起状态。 |\n\n### 悬停反馈\n收起时，指向或聚焦菜单图标，右侧显示名称气泡。展开时悬停消息图标、收起时悬停头像，可查看消息中心。移开后浮层关闭。",
      "sourceRefs": [
        "R03-jobs",
        "R05-jobs"
      ],
      "key": "prd1:training-html:3",
      "scope": "prd1"
    }
  ],
  "coverage": {
    "total": 9,
    "mapped": 9,
    "unmapped": 0
  }
};
