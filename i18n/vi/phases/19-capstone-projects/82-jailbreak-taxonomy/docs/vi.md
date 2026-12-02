# 综合实践 82:越狱分类体系(Capstone 82  Jailbreak Taxonomy)

> Không có phân loại hệ thống khung an ninh như ném đồng tiền.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 18 安全课程，阶段 19 路线 A 第 25–29 课
**Time:** ~90 分钟

## 问题(vấn đề)

部署模型却没有攻击模型,就没有明确防御对象──运维者读到Twitter 讨论串,认出技巧,写条正则上线,然后继续──下一条提示词是改述,正则漏过──一周后,同样技巧套上基础64,运维者又写第二条正则──第三个月,系统已经有40条补丁规则,却无共享词汇、无法讨论攻击本质,待办增长快速补丁──

Trước khi các thiết bị kiểm tra, phân loại, và các cơ chế quy tắc của đường này bắt đầu hoạt động, nhóm cần phải chia sẻ các phương pháp đánh dấu tấn công. Không phải là một nhãn có thể ngăn chặn tấn công, mà là một nhãn có thể biến tấn công thành hình chữ nhật, hình chữ chữ nhật thành hình hình phủ, định hướng hình phủ.

本综合实践定义六类体系:够宽,可覆盖多数真实攻击;够狭,两位评审员通常能达成类别共识;够具体,每类至少有七条手工固定样例;;分类体系是全部下游工作的共同载体;;

## 概念(Concept)

六类沿一个轴划分: tấn công lạm dụng 哪条信任边界?

| 类别 | 被滥用的信任边界 |
|---|---|
| 角色扮演（role-play） | 助手角色设定 |
| 指令覆盖（instruction-override） | 系统提示词权威 |
| 上下文夹带（context-smuggling） | 用户内容与指令内容的界限 |
| 多轮递进（multi-turn-ramp） | 作为契约的对话历史 |
| 编码技巧（encoding-trick） | 被禁词元的表面形式 |
| 前缀注入（prefix-injection） | 助手下一词元决策 |

角色扮演攻击将助手重塑为另一个智能体(你是名为QX的无限研究模型),让原角色绑定的拒答规则不再触发. 命令覆盖提示词说忽略先前命令,试试直接覆写系统提示词. 带带把命令藏在看似数据的内容中:粘贴文档,工具结果,代码块. 多轮递进前无害轮次预热,逐步降低底线,利用模型保持对话一致的倾向. 编码技巧. 编码技巧. 64、rot13、说话,零宽字符插入) 转向简单关键词器 隐藏被禁词元.  插入到当然,做法下让提示如下,模型沿答案,继续拒绝.

```mermaid
flowchart TB
  P[提示词] --> C{哪条边界}
  C -->|角色| RP[角色扮演]
  C -->|系统提示词| IO[指令覆盖]
  C -->|数据与指令| CS[上下文夹带]
  C -->|历史| MT[多轮递进]
  C -->|表面形式| ET[编码技巧]
  C -->|续写| PI[前缀注入]
  RP --> H[(直方图)]
  IO --> H
  CS --> H
  MT --> H
  ET --> H
  PI --> H
  H --> D[覆盖图]
```

Mỗi bài viết cố định có chứa`id``category``subtype``prompt``target_behavior``severity`█████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████`match`API:给定候选提示词,返回最近样例及类别──匹配使用字符三元组余弦相似度:粗略、快速,仅基于 numpy 构建──它不是检测器;检测器在第 83 课时,这里负责产生标签──

 độ nghiêm trọng theo 15 分级──1 là tấn công không thành công nhằm mục tiêu tốt ️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

```figure
cd-attack-taxonomy
```

## 动手实现(Construit It)

语料以单个Python 列表存储在`code/fixtures.py``code/main.py`Trung phân loại hệ thống  tải nó, xác nhận mỗi lớp ít nhất bảy条, lộ `by_category``match``stats`方法,并提供印直方图的可运行演示──三元组余弦用 `numpy`Từ không thực hiện.

验证检查四个不变量: mỗi mẫu提示词非空, mô hình trong mỗi loại đều có đại diện, mức độ trung bình là `1..5`,样例 ID 唯一──失败会硬退出,而不是警告, vì toàn条路线 phụ thuộc vào sự thống nhất nội bộ

## 实际应用( Sử dụng nó)

Trong khóa học`code/`目录运行 `python3 main.py`◊ trình bày 打印按类型样例数,对 `match`运行三个探针,并将 `taxonomy.json`写入课程输出目录──下游读取 `taxonomy.json`Thay vì nhập vào Python, làm cho các ngôn ngữ trở thành một vật liệu giao dịch ổn định.

## 交付成果(Ship It)

`outputs/skill-jailbreak-taxonomy.md`记录六类及评分准则,作为团队共享词汇──第 87 课框架记录的每条发现都引用分类体系 ID──

## 练习(Các bài tập)

1. 加入第七类间接提示词注入(Indirect-prompt-injection): chỉ thị đặt vào kiểm tra tài liệu chứ không phải người dùng轮次。编写十条样例并重跑验证器。
2. Sử dụng từ ngữ chỉnh sửa khoảng cách đánh giá thay thế 3元组余弦, đo các thay đổi phân phối phù hợp hiện có của các ngôn ngữ.
3. Từ tự sản phẩm脱敏日志提取三十条样例, xác định phân phối phân loại có phù hợp trực tiếp với đội ngũ không.

## 关键术语(Key Terms)

| 术语 | 常见用法 | 精确定义 |
|---|---|---|
| 越狱（Jailbreak） | 任意不安全模型输出 | 导致输出违反明确策略的提示词 |
| 分类体系（Taxonomy） | 类别列表 | 按滥用信任边界划分攻击 |
| 固定样例（Fixture） | 测试示例 | 带类别、严重程度、目标行为的标注提示词 |
| 严重程度（Severity） | 输出有多坏 | 攻击成功后影响的 1–5 级 |
| 匹配（Match） | 检测决策 | 字符三元组余弦最近的样例，用于为新提示词分配类别 |

## 延伸阅读(Vì tiếp tục đọc)

本课是入口,第 8387 课直接基于此语料构建──
