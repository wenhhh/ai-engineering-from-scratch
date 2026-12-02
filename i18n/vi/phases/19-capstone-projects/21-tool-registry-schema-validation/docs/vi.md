# 带模式校验的工具注册表(Tăng ký công cụ với Sửa sổ xác thực)

> 智能体无法校验的工具,就不应调用――先构建注册表和模式校验器,再构建工具――

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 13 阶段第 01–07 课、第 14 阶段第 01 课
**Time:** 约 90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)
- 维护工具名称 → 模式 → 处理函数的类型化注册表(Týp Registry),让分派器查询一次后即可信赖。
- 实现 JSON Schema 2020-12 的一个子集,覆盖九成工具调用实际使用的关键字──
- 返回精确的 JSON 指针(JSON Pointer) err err err err err path,让模型通过一次往返自行修饰──
- Không rõ ràng bao gồm khi từ chối đăng ký lại, vì sự đóng cửa sẽ gây ra việc di chuyển danh sách công cụ sản xuất.
- 保持校验器为纯函数(Pure Function): không có输入输出、时间依赖或全局状态, dễ dàng chạy lại trên重放日志。

```figure
cf-registry-validate
```

## Tại sao xây dựng đăng ký trước công cụ)

Số lượng công cụ được đăng ký trong năm 2026 đã vượt quá khả năng chứa của mô hình đơn lẻ trên cửa sổ ngữ cảnh cửa sổ. Một khung hoạt động có quy mô nhất định sẽ đăng ký 200 công cụ, mỗi lần phát hiện từ 10 đến 40.

Chúng ta nên tránh là: giao dịch không có mô hình của các chức năng xử lý, hoặc giao dịch mô hình nhưng không làm các thử nghiệm.

## 工具记录的结构(Một hồ sơ công cụ trông như thế nào)

```text
ToolRecord
  name        : str          （唯一；小写字母、数字、下划线组成的片段以点分隔，例如 snake_case.segment.case）
  description : str          （单行，展示给模型）
  schema      : dict         （JSON Schema 2020-12 子集）
  handler     : Callable     （异步或同步，返回 Any）
  idempotent  : bool         （分派器据此决定是否重试）
  timeout_ms  : int          （覆盖分派器针对单个工具的默认超时）
```

模式 là đoạn tiếp xúc duy nhất của máy kiểm tra, hàm xử lý đối với nó là không minh bạch. Chúng tôi cố gắng phân chia hai thứ:模式 là dữ liệu, hàm xử lý là mã.

## JSON Schema 2020-12 子集(The JSON Schema 2020-12 subset)

完整的 2020-12 规范篇幅很长──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────

```text
type           string / number / integer / boolean / object / array / null
properties     属性名 -> 模式的映射
required       属性名称列表
enum           允许的原始类型值列表
minLength      整数，适用于字符串
maxLength      整数，适用于字符串
pattern        兼容 ECMA-262 的正则表达式，适用于字符串
items          应用于每个数组元素的模式
```

Những thứ này đủ để bao gồm các giao diện ứng dụng (Application Programming Interface, API) nhu cầu thực tế. Chúng tôi không tham gia vào các từ khóa (oneOfOneOfAnyOfAllOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOfOf

## JSON 指针错误路径(Json đường dẫn lỗi chỉ dẫn)

Khi thử nghiệm thất bại, máy thử nghiệm quay lại danh sách sai lầm. Mỗi lỗi đều có hướng dẫn nhập của đường chỉ số JSON: được tạo thành bởi tên thuộc tính và chỉ số số.

```text
{"a": {"b": [1, 2, "x"]}}
                    ^
                    /a/b/2
```

模型理解错路径 hơn là hiểu câu dễ hơn.`args.user.email`, và mô hình truyền vào số nguyên, sai lầm là nên bao gồm `/user/email`和 `expected_type: string`◊ mô hình có thể sửa chữa trong lần tiếp theo, không cần thêm một vòng giao tiếp ngôn ngữ tự nhiên.

## 注册与覆盖(Sự đăng ký và bỏ qua)

`register(name, schema, handler, **opts)`默认拒绝重复注册;调用者必须传进 `override=True`才能替换── đây là những quy tắc cơ bản của运维规范── trong thư viện mã là những lỗi có thể xảy ra sau khi lên mạng.

Đăng ký cung cấp ba cách đọc:`get(name)`返回记录,否则抛出异常;`validate(name, args)` quay lại `Ok`hoặc danh sách sai lầm;`names()`按注册顺序返回工具名称──

## 校验器的职责与边界(Điều xác nhận viên là gì và không phải gì)

Nó được chuyển đổi theo cách đơn giản, là hàm đơn, không sử dụng hàm xử lý, không thực hiện kiểu chuyển đổi bắt buộc`"42"`Không thể thông qua mô hình số giá trị), cũng sẽ không ngừng cắt ngang.

Nó không phải là biên giới an ninh (Security Border) ⋅ Ngay cả khi được kiểm tra, các chức năng xử lý ác ý vẫn có thể vi phạm quy định ⋅第 23 课的分派器会加入超时和沙箱 (Sandbox) 层,注册表仅检查数据结构──

## 结构(Shapes)

```mermaid
flowchart TD
    code[你的代码]
    reg[工具注册表 ToolRegistry<br/>name<br/>schema<br/>handler<br/>timeout]
    out[Ok 或错误列表]
    code -->|注册 name、schema、handler| reg
    reg -->|校验 args| out
```

## 代码阅读指南(Làm thế nào để đọc mã)

`code/main.py`定义 `ToolRegistry``ToolRecord``ValidationError`和八个校验函数──校验器按 `schema["type"]`分派(带 `enum`Mô hình cũng có thể được xem là không loại hình kiểm tra.`ValidationError`列表──顶层遍历器汇总错误, và quay lại sâu vào trong quá trình

`code/tests/test_registry.py`覆盖注册、覆盖、校验成功、携带路径的校验失败,以及子集中的每个关键字──

## 进一步探索(Điều hơn nữa)

完成本课后, bạn có thể cần hai mở rộng: đối với bản địa định nghĩa phân tích khối `$ref`, và qua `additionalProperties: false`严格约束结构──两者都不大,工具目录超过五十工具后也常会加入──为了让文件能一次读完,本课暂不实现──

下一课(第 22 课) xây dựng JSON-RPC 标准输入输出(Standard Input/Output,studio)传输层, sẽ đăng ký phơi bày cho mô hình khách hàng.
