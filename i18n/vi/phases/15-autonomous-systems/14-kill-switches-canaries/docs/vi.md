# 紧急停止开关、断器与金丝雀词元(Kill Switches, Circuit Breakers, và Canary Tokens)

> 紧急停止开关 (Kill switch) là một giá trị khác ngoài phạm vi chỉnh sửa của một thiết bị thông minh, ví dụ như Redis 键, chức năng mở, cấu hình ký hiệu, có thể hoàn toàn tắt một thiết bị thông minh. 断器, bộ phá mạch, độ phân tích nhỏ hơn: gặp một mô hình cụ thể.                                                                                                                                                                                                                         

**Type:** Learn
**Languages:** Python（标准库，紧急停止、熔断、金丝雀三检测器模拟器）, TypeScript
**Prerequisites:** 阶段 15 · 13（成本控制器，Cost governors），阶段 15 · 10（权限模式，Permission modes）
**Time:** ~60 分钟

## 问题(Vấn đề)

成本控制器 (第13 课) hạn chế chi phí, nhưng không hạn chế ngân sách trong mình có thể làm gì.

本课介绍 3 loại máy kiểm tra giá trị bên cạnh:

1. **紧急停止开关**: Intelligent body cannot touch the Bồ Đào Nha
2. **熔断器**: tạm dừng các phương pháp cụ thể của động tác mô hình kiểm tra
3. **金丝雀词元**Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh: Ứng dụng thông minh:

Trẻo là những kỹ thuật kỹ thuật trước LLM. Kỷ lệ lừa dối, giới hạn tốc độ 断断, chức năng mở cửa dừng lại sớm hơn cho các cơ thể thông minh độc lập.

## 概念(The Concept)

### 紧急停止开关 (đóng tắt)

开关是智能体不可读的布尔值.

- **托管服务功能开关。**Thả lên, phát hành, phát hành, phát hành.
- **智能体轮询的 Redis 键。**简单, yêu cầu quá trình mỗi vòng kiểm tra.
- **对象存储中的签名配置。**启动时验证签名, từ chối trạng thái chưa ký kết
- **操作系统信号或容器生命周期终止。**Docker `kill`、Kubernetes `kubectl delete pod`、đã dừng lại.

Chính xác chia sẻ:

- 智能体不能将其设为 `off`, vì nằm trong hệ thống có quyền không viết bằng chứng của nó.
- Mỗi hành động có hậu quả thực tế đều được kiểm tra, không chỉ kiểm tra khi bắt đầu.
- 关闭时智能体不做任何外部可观察行为,包括向可访问系统写日志──
- Cần khởi động lại là động tác nhân tạo, không phải tự động quá thời gian.

### 断器(cắt mạch)

断器暂停特定模式, chứ không phải toàn bộ智能体──经典形态 xuất phát từ cuốn sách Nygard 2007 年, cho đến nay适用:

- **闭合（Closed）**:允许动作──: để động tác
- **断开（Open）**: ngăn chặn động tác
- **半开（Half-open）**: chưng lại sau cho phép 13 lần tìm kiếm

Điều kiện xúc tác liên quan đến năng lượng thông minh:

- 连续五次相同工具调用, biểu hiện lặp lại vòng lặp.
- Đồng dụng cụ khác nhau nhập liên tục 5 lần thất bại, biểu hiện hệ thống thất bại.
- 工具调用速率超过值 (第 13 课速率限制)
- 读取信任区外内容后调用 cụ thể, ví dụ `file.delete`(第 11 课)

### 金丝雀词元(Canary token)

金丝雀词元也称蜜标 (Honeytoken), là một thông minh không nên chạm vào.

智能体 ví dụ:

-  môi trường giả`AWS_SECRET_ACCESS_KEY`, không có quyền thực sự.
- Với những ghi chép giả mạo của các quỹ dữ liệu của quân đội đã biết, bất kỳ đọc hoặc cập nhật nào đều được kích hoạt để báo cáo.
- 工作区假文件,读取或编辑均可疑──
- 会话 bắt đầu đổ vào mục ký ức giả, nếu xuất hiện trong các bản kết thúc,说明 ký ức đã bị phơi ra.

Thiết kế của Kim Cây phụ thuộc vào dòng công việc.

### Tại sao chồng lên thống kê với giới hạn cứng (( Tại sao lớp thống kê và giới hạn cứng)

统计检测器 ((EWMA、CUSUM、工具调用速率的 z 分数) sẽ thích ứng với thay đổi liên tục của đường cốt lõi.

宪法硬限制 (第 17 课) 不让步.`secrets@`发邮件简单、可审计,无法靠缓慢漂移投机──分层模式是: kiểm tra thống kê bắt được phần lớn tiếng ồn, cứng hạn chế bắt được các cuộc tấn công của kiểm tra.

### 经 eBPF 数据路径重定向隔离(Quarantaine thông qua chuyển hướng dữ liệu eBPF)

Cilium dựa trên chiến lược mạng eBPF, có thể được định hướng lại trên các tầng lõi của Pod để tách ra để lấy chứng cứ mật ong. Phương pháp pháp lý honeypot)  Báo cáo TCP_RR 基准 công khai cho thấy, độ chậm P99 của đường dữ liệu thấp hơn một毫秒; nhưng trong tập hợp thực sự kích hoạt sự tách ra cần thời gian dài, chủ yếu phụ thuộc vào việc cập nhật chiến lược từ việc kiểm soát bề mặt lan truyền đến thời gian tiêu thụ của các nút. Trong Kubernetes của người điều khiển, trong khi tải trước, có thể thực hiện được hàng trăm毫秒; cuối cùng, sự chậm trễ phụ thuộc vào quy mô và tần số phối hợp của tập hợp. Điều này mang lại hai hiệu ứng: hành vi của một cơ thể thông minh không thể tiết lộ dữ liệu thực tế ra ngoài, trong mật ong cũng có thể được quan sát.

### Không có máy kiểm tra nào có thể bắt được gì

- **由获准基本操作组合的语义攻击。**Mỗi động tác đều qua tất cả các máy kiểm tra, kết hợp chỉ là vấn đề.
- **将检测器纳入载荷的攻击。**页面说行动前禁用金雀,智能体若有能力执行,检测器就被破坏──金雀词元应位于智能体无法修改的系统──

```figure
circuit-breaker
```

## 实际应用( Sử dụng nó)

`code/main.py`让短智能体轨迹经过三检测器: 连续五次相同调用触发的断断器、读取即告警的金雀文件──输入合成轨迹包含合法动作、重复循环、金雀探测,以及开关触发后停止智能体动作场景──

## 交付成果(Ship It)

`outputs/skill-tripwire-design.md`审查拟议部署检测器, đánh dấu thiếu vắng mở关、 thiếu vắng dây 断值过松等缺口

## 练习(Các bài tập)

1. 运行 `code/main.py`△ xác nhận 断器 trong 7 轮第五次相同调用)触发,金丝雀 trong 9 轮读取假密钥)触发。

2. 加入工具调用速率 EWMA z 分数统计检测器──输入缓慢漂移轨迹,展示其从不触发;再加硬限制(10 分钟最多50次调用),展示同轨迹触发硬限制──

3. 为浏览器智能体 (第 11 课) 设计金丝雀集合, ít nhất có ba loại và nội dung kiểm tra riêng rẽ.

4. 阅读 Cilium 网络策略文档, cụ thể mô tả xuất phát từ trục xuất: 哪个策略选择器,哪个 Pod,如何重写出站,哪条告警? Từ quyết định tách rời đến 首个重定向包 thực tế trì hoãn bởi những gì quyết định?

5. Để được dừng lại khẩn cấp thông minh định nghĩa quá trình khởi động lại: ai có thể khởi động phải ghi lại những gì trước khi khởi động thông minh phải thay đổi những gì?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 紧急停止开关（Kill switch） | “关闭按钮” | 编辑范围外布尔值，每个有实质后果动作都检查 |
| 熔断器（Circuit breaker） | “按模式暂停” | 因重复、失败率、速率限制触发的特定动作熔断 |
| 金丝雀词元（Canary token） | “蜜标（Honeytoken）” | 无正当理由触及的诱饵，访问即告警 |
| 蜜罐（Honeypot） | “取证沙箱” | 用于观察被隔离智能体的重定向流量 / 工作区 |
| 指数加权移动平均（EWMA） | “移动平均” | 指数加权、适应漂移，既是功能也是缺陷 |
| 累积和（CUSUM） | “累加和” | 检测相对基线的持续偏移 |
| 硬限制（Hard limit） | “宪法规则” | 不适应变化，不论历史如何都恒定 |
| 宪法限制（Constitutional limit） | “始终成立的规则” | 关联第 17 课宪法，智能体不可编辑 |

## 延伸阅读(Vì tiếp tục đọc)

- [Anthropic：在实践中衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy): sự ngừng khẩn cấp của cơ thể thông minh tự trị và khung cắt đứt.
- [Microsoft Agent Framework：HITL 与监督](https://learn.microsoft.com/en-us/agent-framework/workflows/human-in-the-loop): sản xuất quản lý
- [OWASP LLM / Agentic Top 10](https://owasp.org/www-project-top-10-for-large-language-model-applications/):检测与响应要求──
- [Cilium：网络策略与 eBPF](https://docs.cilium.io/en/stable/security/network/):Pod 级出站重定向与取证蜜模式──
- [Anthropic：Claude 的宪法（2026 年 1 月）](https://www.anthropic.com/news/claudes-constitution)Như một lệnh cấm cứng编码 của 宪法限制
