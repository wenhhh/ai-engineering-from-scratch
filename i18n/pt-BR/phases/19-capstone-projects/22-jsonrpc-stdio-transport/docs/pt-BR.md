# 通过换行分隔的标准输入输出传输 JSON-RPC 2.0(JSON-RPC 2.0 Over Newline-Delimited Stdio)

> 模型客户端和工具服务器之间通过标准输入输出(Standard Input/Output,studio)传输 JSON-RPC──亲手实现一次,就能理解每层分机制的代价──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 13 阶段第 01–07 课、第 14 阶段第 01 课
**Time:** 约 90 分钟

## Objectivos de aprendizagem)
- Em standard input e standard output, use a nova linha de separação JSON para JSON-RPC 2.0 分──
- 映射五个标准错码(-32700、-32600、-32601、-32602、-32603),并按正确语义对外报告──
- 区分请求(Requesta) 响应(Resposta) 通知 (notificação) 通知 (notificação) 及批处理 (batch),不发明新信封字段──
- Cada linha independente está em erro de compreensão, não afeta o resto do fluxo.
- Utilize io.BytesIO Construir demonstração de auto-construção, não precisa iniciar o processo.

```figure
cf-jsonrpc-frames
```

## Por que JSON-RPC  ainda é um protocolo comum ((Por que JSON-RPC permanece a lingua franca))

O código inteligente de 2026 (Coding Agent) uma vez pode conectar 12 servidores de ferramentas, cada um sendo um processo independente ou um ponto de extremo distante. O formato de transmissão não mudou desde 2013. As regras de JSON-RPC 2.0 são apenas duas páginas. Pode continuar até hoje, porque é uma alternativa.

本课构建 stdio 版本,使用换行分隔 JSON──每个请求一行,每个响应一行,传输边界是 `\n`- Não.

## 传输结构(A forma do fio)

共有四种信封(Envelope) estrutura: clientes enviar duas espécies, servidores enviar duas espécies。

```mermaid
sequenceDiagram
    participant Client as 客户端 Client
    participant Server as 服务器 Server
    Client->>Server: 请求 {jsonrpc:"2.0", id:7, method:"foo", params:{...}}
    Server-->>Client: 成功 {jsonrpc:"2.0", id:7, result:{...}}
    Client->>Server: 通知 {jsonrpc:"2.0", method:"bar", params:{...}}（无 id）
    Note over Server: 不响应通知
    Client->>Server: 失败的请求
    Server-->>Client: 错误 {jsonrpc:"2.0", id:7 or null, error:{code, message, data?}}
```

通知没有 `id`, o servidor não deve responder. Se o servidor responder ao aviso, o cliente não pode conectá-lo à posição de consulta.

批处理由请求或通知组成的JSON 数组――服务器以响应数组回复,顺序任意,每个非通知项对应一个响应――若批中的所有项都是通知,服务器不发送任何内容――

## 五个错误码 ((Os cinco códigos de erro)

```text
-32700  解析错误（Parse error）      无法解析 JSON
-32600  无效请求（Invalid Request） 信封结构错误
-32601  未找到方法（Method not found）
-32602  无效参数（Invalid params）
-32603  内部错误（Internal error）
```

-32000 até -32099 de código de erro reservado para o servidor define erros, o restante por aplicação define.`data.exception`Introdução a um grupo de nomes estranhos.

解析错误有一条特殊规则:响应中的 `id`Por`null`, porque a análise da solicitação não foi realizada até a fase de extração do identificador.

## 换行分与 BytesIO 演示(Newline framing e a demonstração do BytesIO)

传输层一次读取一行,即直到并包含 `\n`Se alguma coisa não pode ser resolvida, escreva-a.`id: null`A resposta foi continuada.

本课将一对 `io.BytesIO`包装为标准输入与标准输出──服务器读取请求直到文件结束(End of File,EOF),逐个写出响应后返回,客户端再读回响应──不启动进程,也无需超时──由于 Python`io`接口提供相同 `.readline()`Com`.write()`契约, seu comportamento de transmissão coincide com o processo de verdade.

## 方法分派(Método de expedição)

传输层不知道有哪些方法,而是交给运行框架 (运行框架) 传输层不知道有哪些方法,而是交给运行框架 (运行框架) 传输层不知道有哪些方法,而是交给运行框架 (运运用) 传输层不知道有哪些方法,而是交给运行框架 (运用) 交给运行框架 (运用) 交给运用的物体) 交给运用的物体`handler(method, params)`◊ Função de tratamento retorno de resultado ou lançamento de anomalias.

```text
MethodNotFound -> -32601
InvalidParams  -> -32602
其他异常       -> -32603，并在 data 中包含异常名称
```

传输层从不接触工具注册表,注册表位于处理函数后──这正是所需的分层:传输层负责 JSON-RPC,注册表负责工具结构,分派器,分派器,第 23 课) 将两者连接──

## 出错时的流行为(Corrido de fluxo em erros)

```text
客户端写入                 服务器读取               服务器写入
---------------            -----------              -------------
{...有效请求...}            解析成功                 {...响应，id 匹配...}
{...损坏的 json...          解析失败                 {id:null, error: -32700}
{...有效请求...}            解析成功                 {...响应，id 匹配...}
{...缺少 method...}         信封无效                 {id:X, error: -32600}
```

损坏的 JSON 行、缺失的 `method`字段和处理函数异常都不会终止循环──传输层持续读取,直到EOF──

## 通知与非对称流程 (notificações e fluxos assimétricos)

通知采用发送后不等待回复(Fire-and-Forget) modo── frame frame utilizá-lo para transmitir progressed事件、取消信号和日志行── tool de longa data operação através do notificação流式发送状态更新,无需每条更新都往返确认──

本课实现一个出站通知辅助函数 `write_notification`O servidor em processamento de solicitações usa-o para enviar progressos. O exemplo mostra este modelo: após receber a solicitação, a função de processamento envia dois progressos notificações, reescreve a resposta final.

## 代码阅读指南(Como ler o código)

`code/main.py` definição `StdioTransport`、解析辅助函数(`parse_request`)、三写入辅助函数 (a)`write_response`- Não.`write_error`- Não.`write_notification`) e os ciclos de distribuição`serve`◊ erro de frequência está localizado no domínio de acção do módulo.

`code/tests/test_transport.py`覆盖五个错误码、通知(不写响应) 批处理(数组输入输出,跳过通知) 损坏的 JSON(报告解析错误后继续),以及处理函数在调用中文写入通知的非对称流程──

## 进一步探索(Vamos mais longe)

Esta camada de transmissão já é suficiente para apoiar a formação posterior.`id` já existe esse efeito, mas também é necessário um identificador de rastreamento externo;  eliminação de passagens, por exemplo, no tratamento de identificadores de transporte.`$/cancelRequest`通知); tipo de conteúdo negocia de mãos dadas, para que o mesmo conjunto de ligações possa suportar JSON-RPC e HTTP operacional (Streamable HTTP) ;; estes não alteram o formato de transmissão, apenas aumentam os dados.
