# Função chamada Dispatcher)

> O Dispatcher é responsável por cada compromisso realizado pelo modo actual: super-hora, re-prova, re-re-carga, errônea-magem, união neste nível de tratamento.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 13 阶段第 01–07 课、第 14 阶段第 01 课
**Time:** 约 90 分钟

## Objectivos de aprendizagem)
- Para ferramenta de processamento de funções adicionadas, retornar erros de tipografia, em vez de pendurar em círculos.
- 实现带动 (Jitter) 及最大尝试次数的指数退避 (Exponencial Backoff) 重试──
- Utilize等键Idempotency Key) de re-empar, prevenir re-empar e moderar a competição de re-empar.
- A definição de um sistema de correção de erros é um sistema de correção de erros.
- Usar e distribuir em cima de limite de restrições e distribuir, evitar que quatro décadas de ferramentas utilizadas para fazer o fan-out

```figure
cf-dispatch-retry
```

## 分派器所在的位置 (Onde o despachador está sentado)

Está localizado em um ciclo de execução do sistema de dados ([[Harness Loop, #20 课) ]] e do registro de ferramentas ([[Rejistro de ferramentas, #21 课) ]] ̶ entre ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶ ̶   ̶ ̶  ̶   ̶            ̶                                                                         

```mermaid
flowchart TD
    loop[运行框架循环]
    disp[分派器]
    reg[工具注册表]
    handler[处理函数]
    loop --> disp
    disp -->|获取 name| reg
    disp -->|校验 args| reg
    disp -->|asyncio.wait_for 处理函数 args timeout| handler
    handler -->|成功| disp
    handler -->|TimeoutError：重试或失败| disp
    handler -->|Exception：映射为错误码| disp
    disp -->|Ok 结果或 DispatchError| loop
```

只有分派器知道计时器、重试与等性;; 循环、注册表和处理函数都不知道── esse isolamento é o propósito do design──

## 超时(Timeouts)

Cada ferramenta tem um tempo de transmissão, registado no registro.`timeout_ms`携带──如果框架为某调用传入覆盖值,分派器就采用该值──我们使用 `asyncio.wait_for`△超时时, processamento função tarefa foi cancelada, distribuidor devolvido `DispatchError(kind="timeout")`- Não.

Para os instrumentos não-portais, o super-hora não é um erro de teste.`db.write`Talvez já tenha sido enviado, talvez não tenha;`idempotent`标志:等工具重试,非等工具不重试──

## Indicadores de retiros (exponencialmente retiros)

O maior número de tentativas de três vezes, o regresso a índice de crescimento e a mudança de índice de crescimento.

```text
第 1 次尝试 -> 延迟 0
第 2 次尝试 -> 延迟 0.1s * (1 + random[0..0.5])
第 3 次尝试 -> 延迟 0.4s * (1 + random[0..0.5])
```

Só ...`timeout`和 `transient`错误会重试――`schema`- Não.`not_found`Ou `internal`错误不重试――模式错误是确定性的,重试不会改变结果,只会消耗预算――

O ciclo de teste segue o orçamento do quadro. Se o usuário tiver o número de vezes de uso restante de um instrumento de comando para zero, o distribuidor falha rapidamente na primeira tentativa, retorna.`kind="budget_exceeded"`- Não.

## 等键去重(Deduce a chave de independência)

O primeiro tempo de reaprovação não foi concluído, é um problema de produção real. O primeiro tempo de reaprovação é de 4,9 segundos, é de fato não é de mais de 5 segundos.`payments.charge`- Não, não.

Distribuidores aceitáveis`idempotency_key`◊ Se a rede de dados estiver em processo de processamento, o distribuidor aguarda o resultado do seu objeto de futuro (ou objeto de futuro) e retornará.

键由调用者负责──框架根据规划器生成:`f"{step_id}:{tool_name}:{hash(args)}"`❖ O separador não gera a chave de forma automática, pois apenas com o parâmetro gerando a chave, faz com que duas linguagens diferentes sejam usadas da mesma forma.

## 错误信封 (envelope de erro)

分派失败统一返回以下结构──

```text
DispatchError
  kind        : "timeout" | "transient" | "schema" | "not_found" | "internal" | "budget_exceeded"
  message     : str
  attempts    : int
  jsonrpc_code: int   （-32601、-32602、-32603 之一）
```

 framework ciclo `kind`映射到下一状态──`schema`Com`not_found`Entrar`on_error`Não se pode reorganizar;`timeout`Com`transient`Entrar`on_error`, se a reorganização depende do número de tentativas;`budget_exceeded`触发 `on_budget_exceeded`- Não.

## 扇出的并发上限 (Limite de moeda em ventilador)

`gather(*calls)`O uso de quatrocentos ferramentas significa quatrocentos conjuntos abertos, ou quatrocentos canais de processo. A maioria dos clientes não quer que um cliente estabeleça quatrocentos conjuntos ao mesmo tempo.

- Não, não. - Não, não.`gather`,默认并发上限为八──每调用分派前获取信号量,完成后释放──调用者看的输出结构与 `gather`Uma linha, mas a regulação real tem limites.

## 单次调用流程(Flow para uma chamada)

```mermaid
flowchart TD
    start([调用者：dispatch name, args, opts])
    validate[registry.validate name, args]
    schema_err[DispatchError kind=schema]
    idem_check{命中幂等缓存？}
    in_flight[等待已有 future]
    cached[返回缓存结果]
    attempt[asyncio.wait_for handler args, timeout]
    success[缓存并返回结果]
    timeout_branch{TimeoutError 且 idempotent？}
    retry[退避后重试]
    fail[DispatchError]
    transient_branch{发生 TransientError？}
    other[将 Exception 映射为 kind，不重试]
    exhausted[DispatchError]

    start --> validate
    validate -->|错误| schema_err
    validate -->|通过| idem_check
    idem_check -->|命中处理中调用| in_flight
    idem_check -->|命中近期结果| cached
    idem_check -->|未命中| attempt
    attempt --> success
    attempt --> timeout_branch
    timeout_branch -->|是| retry
    timeout_branch -->|否| fail
    attempt --> transient_branch
    transient_branch -->|是，仍有尝试次数| retry
    transient_branch -->|次数耗尽| exhausted
    attempt --> other
    retry --> attempt
```

## 代码阅读指南(Como ler o código)

`code/main.py` definição `Dispatcher`- Não.`DispatchError`和 `TransientError` Construção de máquinas de distribuição de dados`dispatch(name, args, ...)`É a única entrada.`_run_with_retries`Interior direct use `asyncio.wait_for`Para cada tentativa de pôr-se em prática.`gather_bounded(calls)`按并发上限运行多个分派调用──

`code/tests/test_dispatcher.py`覆盖超时触发、瞬时错误重试、模式错误不重试、等去重重(dos dois componentes do mesmo teclado são combinados para executar uma função de processamento), bem como um efeito real de limitar a quantidade de sinais)

测试使用 `asyncio.sleep(0)`E baseado em`Counter`A função de processamento de determinação, portanto, pode terminar em milésimos de segundos, sem depender do tempo real.

## 进一步探索(Vamos mais longe)

O produto distribuidor geralmente aumenta duas capacidades. Primeiro, em cada fase de transformação, registros estruturados:`dispatch.attempt`和 `dispatch.retry`事件──第二,断器(Circuit Breaker): tempo de vitória dentro de tempo N 次后, instrument entra em período de refrigeração,分派直接返回 `kind="circuit_open"`, não tente processar funções. Ambas podem ser superadas no actual distribuidor.

Seção 24                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           
