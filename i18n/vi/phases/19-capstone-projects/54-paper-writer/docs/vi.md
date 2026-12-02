# 论文撰写器(Tác giả báo)

> LaTeX 骨架是研究员与排版器之间的契约 (契约)  契约一旦被破坏,文档就无法编译,并会明确报错――先构建骨架,再填满内容――

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 19 第 50–53 课
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Việc xem các bài luận nghiên cứu là một sản phẩm cấu trúc có một hình ảnh quan hệ rõ ràng, chứ không phải là một tài liệu theo dạng tự do.
- Trước khi viết bất kỳ văn bản nào, tạo ra tuyên bố sơ lược, chương, biểu đồ và cấu trúc tài liệu tham khảo của Key TeX 骨架。
- Thông qua cơ chế xác định vị trí, sẽ được thử nghiệm trong các mô hình trong các mô hình.
- 接入模拟正文生成器(Mocked Prose Generator), theo cấu trúc đề xuất, make execution framework无需模型也能测试──
- 输出一个 `paper.tex`Một người`references.bib`, cũng như liệt kê tất cả các bức tranh trích dẫn và danh sách các tài liệu đã được sử dụng trích dẫn.

```figure
ch-paper-skeleton
```

## Tại sao đầu tiên xây dựng xương架

Từ văn bản bắt đầu bản thảo sẽ tích lũy cấu trúc nợ. Ưu điểm nhiều hơn nên được đặt trong văn bản liên quan; hình chưa được định nghĩa được trích dẫn; cùng một bài báo xuất hiện trong tài liệu tham khảo ba chìa khóa.

骨架将这个序列反转──预先以数据声明结构:章节是带名称和序列的槽位,图是带 ID 和图注的槽位,参考文献键与其指向条目在开头声明──随后每个槽位生成正文── 在任何正文写入之前,执行框架就能验证每张图都有槽位、每次引用都有条目、每章都出现在目录中──

Đây là quy tắc được áp dụng khi sử dụng các chương trình xử lý kế hoạch, công cụ và ghi chép theo dõi trước đây.

## 论文数据结构(The Paper shape)

```mermaid
flowchart TB
    Paper[Paper 论文] --> Meta[元数据]
    Paper --> Sections[章节列表]
    Paper --> Figures[图列表]
    Paper --> Bib[参考文献列表]
    Meta --> Title[标题]
    Meta --> Authors[作者]
    Meta --> Abstract[摘要]
    Sections --> Sec1[Section: id, title, body, cites]
    Figures --> Fig1[Figure: id, path, caption, label]
    Bib --> Entry1[BibEntry: key, fields]
```

Mỗi đoạn là thông thường Python dữ liệu.`Paper`Đến LaTeX 字符串的纯函数(Pure Function) ・・・ khung thực hiện có thể được trong 染前检查论文:统计章节、列出缺失图文件,并检查每个 `\cite{key}`Thành phố có đối phó`BibEntry`

## 染契约 (Điều hợp về việc đóng góp)

染器保证三个性质―― 1. Mỗi bức tranh trong xương đều xuất ra một `\begin{figure}`块,并带有 `fig:<id>`Thứ hai, mỗi chương đều xuất ra một.`\section{}`,并带有`sec:<id>`形式的稳定标签,使交叉引用可以工作──第三,参考文献输出一个 `\bibliography`块,其 `references.bib`恰好包含论文声明的条目,不多也不少──

违反任何一项都会导致染错,而不是警告.

## Từ thực nghiệm注入图(Tình hình tiêm từ thí nghiệm)

Các bài học trong phần trước của chương trình này được sử dụng JSON để tạo ra các thử nghiệm và kết quả.`Figure`记录──

```mermaid
flowchart LR
    Exp[experiment.json] --> Reader[read_experiment_manifest]
    Reader --> Figs[Figure 列表]
    Figs --> Paper[Paper.figures]
    Paper --> Render[render_latex]
    Render --> Out[paper.tex]
```

Nó được đặt vào trong một số đơn vị khác, và nó được đặt vào một số đơn vị khác.

## 模拟正文生成器 (Generator văn bản đùa)

本课不调用模型──`MockProseGenerator`读取提纲结构,并以确定性方式输出正文──提纲为每章提供一个短字串──生成器将这个字串扩展为两个短段,并融入章节标题──只有提纲声明图和文献引用时,生成正文才会提及它们──

Đây là giá trị của một nhà văn thử nghiệm: thử nghiệm thay thế thành nhà máy sản xuất xác định, môi trường sản xuất thay thế thành nhà máy sản xuất mô hình, dòng nước còn lại vẫn phù hợp.

## 清单输出(Sản xuất hiển thị)

撰寫器向输出目录写出三个文件──

```mermaid
flowchart TB
    Writer[PaperWriter.write] --> Tex[paper.tex]
    Writer --> Bib[references.bib]
    Writer --> Man[manifest.json]
    Man --> F[引用的图]
    Man --> C[使用的文献引用]
    Man --> S[已渲染章节]
```

下游评估器或评审循环(Critic Loop) đọc là清单──它不解析 LaTeX,而是读取清单── 下一课的评审循环以该清单为输入,生成反列表──因此,清单才是契约的一部分,LaTeX则不是──

## 校验关卡(cổng xác thực)

写入任何文件之前,撰写器执行四项检查──

1. Mỗi bức trong bài viết đều có một danh tính duy nhất.
2. Mỗi chương của chúng ta.`cites`字段引用的参考文献键,都已在论文中声明。
3. 摘要非空──
4. 标题非空──

任一检查失败都会抛出带有明确原因`PaperValidationError` Execution framework will this cause presented for failure mode──不允许部分写入: phải không phải là ba file đều xuất, phải không phải là một cái nào cũng xuất.

## 如何阅读代码(Làm thế nào để đọc mã)

`code/main.py`定义了 `Paper``Section``Figure``BibEntry``PaperValidationError``MockProseGenerator``PaperWriter`和 `render_latex`函数。`write`方法接收输出目录, viết ra `paper.tex``references.bib`和 `manifest.json``read_experiment_manifest`辅助函数将实验清单列表转换为 `Figure`记录──

`code/tests/test_paper_writer.py`覆盖: không có chương cấu trúc 染染, có hai chương và hai bức vẽ 染 染 染 染 缺失文献引用检查,图 ID 重复检查,清单内容,以及 LaTeX字符串契约( mỗi chương输出一个 `\section{}`, mỗi bức tranh xuất ra một`\begin{figure}`(■)

## 进一步探索(Điều hơn nữa)

Thực sự thực hiện sẽ cần hai việc mở rộng.`Paper`结构可生成博客使用Markdown 和预览使用HTML,染器成为 `Paper`Một cách thức trên. Thứ hai, văn bản trích dẫn bổ sung: được định DOI 本地缓存, tác giả dựa trên trích dẫn lấy BibTeX 条目.

骨架 là cốt lõi của chương trình này: được sử dụng như các đoạn tuyên bố dữ liệu, mô hình và văn bản trích dẫn, để tạo văn bản chính xác vào các khe, và cùng lúc xuất ra LaTeX, xuất ra các đơn giản.
