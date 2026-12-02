# 代码执行指标(Code Execute Metric)

> O código de desenvolvimento através do teste é calculado corretamente. O quadro de avaliação deve extrair o código, executar o código em caso de não causar o colapso do hospedeiro.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 路线 B 基础，第 70、71 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- Desde forma livre de gerar resultados, o comportamento é de acordo com o artigo 70 da Lei de Tratamento.
- Em processo independente, executar o código de candidato, definir o tempo real ultra-hora, saída e importação de lista de rejeição.
- A percentagem de votos aprovados no código de candidaturas foi avaliada.
- Para o mesmo modelo, as tarefas de produção de resultados são calculadas passando-a-k.
- A partir de agora, o sistema de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de

```figure
sandbox-runner
```

## Porquê um subprocesso isolado)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `exec`É um risco de segurança e estabilidade.`while True: pass`Vai ficar sempre bloqueado.`import shutil; shutil.rmtree('/')`则会造成字面所示的灾难──解决方案是每个候选人启动新Python解释器,通过标准输入传入代码,将断言结果写入标准输出,超限就杀了进程──宿主评估进程继续运行──

HumanEval、MBPP、BigCodeBench 和 LiveCodeBench 等真实评估都采用子进程沙箱,有些再叠加 Docker──我们停止步进子进程,因为它可移植、只需要标准库,并能捕捉教学评估中的重要失效模式──生产部署也必须加入seccomp、网络隔离和只读文件系统──下一节加固课程不属于本路线──

## 代码执行任务结构 (forma de uma tarefa de execução de código)

`code_exec`任务在 `targets`O operador de gerar resultados é um bloco de código, em estrangeiro construção de testes estrutura e operação.

```mermaid
flowchart TD
    A[生成文本] -->|extract_code_block| B[代码字符串]
    C[task.targets 断言列表] --> D[构建运行脚本]
    B --> D
    D --> E[启动 Python 子进程<br/>超时、拒绝列表、输出上限]
    E -->|标准输出 JSON| F[逐断言结果]
    E -->|超时| G[结果：timeout]
    E -->|非零退出| H[结果：error]
    F --> I[score = passed / total]
    G --> I
    H --> I
```

Por isso , não .`[0, 1]`內比例──三条断言通過两条,得分 0.667──无论何种失败,运行器回归相同结构:子进程崩映射到归结错码,而不是让Python回归到框架──

## O Denylist.

拒绝列表基于导入. 执行候选码前,运行脚本将危险模块导入换为抛出.`ImportError("denied")`O que é que é que é?`os.system`- Não.`subprocess`- Não.`socket`- Não.`requests`- Não.`urllib`- Não.`urllib.request`- Não.`urllib.error`- Não.`urllib.parse`- Não.`ctypes`- Não.`shutil`- Não.`http.client`- Não.`asyncio.subprocess`- Não.

Não afirmamos que é tudo que se perde. O código que se opõe pode escapar de qualquer processo no Python. Rejeitar a lista é apenas uma medida de reserva, o tempo real e o limite de saída são o controle central.

```python
DENIED = {
    "os.system": True,
    "subprocess": True,
    "socket": True,
    "shutil": True,
    "requests": True,
    "urllib": True,
    "ctypes": True,
}
```

Nós somos candidatos`import sys`E o código de proteção, com os suplementos.`os.system`抛错,以此包装候选人──完整模板在 `main.py`- Não.

## 实际时间超时(Falta de tempo de relógio)

Cada processo é feito em modo padrão. O orçamento real é de três segundos.`subprocess.run(..., timeout=t)`△超时触发后捕获 `TimeoutExpired`, matar o processo, para o registro de missões `timeout`O que é que se passa?

超时通过传入 `run_candidate`de `timeout_s`参数指定; 第 75 课的运行器通过 `code_exec_timeout_s`Para cada operação, pode ser aplicado mais, mas `run_candidate`O valor será limitado entre 0,1 e 30 segundos, para manter o conjunto limitado.

## 输出上限 (Capa de saída)

O processo pode estar inundado de dados, consumindo o seu total de dados.`exit_code = error`, detalhes`"output overflow"`                                                                                                                                                                                                                                                              

## Pelo menos uma vez a taxa de passagem

Pass-at-k é um tipo de avaliação de desempenho humano.`n`个独立样本, entre eles `c`- Não, não.`n`- Não . - Não .`k`de exemplo, pelo menos contendo uma probabilidade de passagem:

```
pass_at_k(n, c, k) = 1 - C(n - c, k) / C(n, k)
```

- Não .`n - c < k`时, de acordo com o habitual`C(n - c, k)`Por isso , não podemos fazer nada menos .`k`个失败样本中选出 `k`个), portanto, vale `1`❖ realçar o tratamento direto da fronteira.`pass_at_k(n, c, k)`, para o nível de classificação do curso 74 

```mermaid
flowchart LR
    A[有 n=10 个样本的任务] --> B[运行每个样本]
    B --> C[c 个样本通过]
    C --> D[pass_at_1 = c/n]
    C --> E[pass_at_5 = 1 - C n-c, 5 / C n, 5]
    C --> F[pass_at_10 = 1 if c>0 else 0]
```

## 退出码(Códigos de saída)

运行器 para cada missão retornar cinco resultados:

- `pass`Todos os comentários passaram.
- `assertion_fail`O código funciona, mas pelo menos uma frase falha.
- `syntax_error`:代码未能导入或存在语法错误──
- `timeout`O tempo é de fato consumido.
- `error`Outras colisões, incluindo o resíduo e a saída`"output overflow"`)。

O número de divisões é proporcional, o código de saída é de dados.

## 本课不做什么(O que esta lição não faz)

Não fornece caixa de verdade, não opera código incrível na rede aberta, não trata de arquivos I/O ou rede de conexão etc.

## 如何阅读代码(Como ler o código)

`main.py` definição `extract_code`- Não.`run_candidate`- Não.`score_code_exec`和 `pass_at_k`△子进程运行脚本构建为字符串,以 `-c`传给新Python 解释器──`code/tests/test_exec.py`Utilizando o HumanEval 风格推导示例检验四种退出码及通过-at-k――

De cima para baixo`main.py` O modelo do operador é o núcleo, olha atentamente para o ciclo de afirmações, até poder prever que ele escreva o processo JSON 信封──

## 进一步探索(Vamos mais longe)

Depois da estrutura do processo ser usada, o próximo ponto de atenção é a transferência. Diferente Python versão em Windows é diferente de como processar SIGKILL. A solução mais clara é colocar o operador no Docker 镜像. O próximo passo é substituir as afirmações por fichas de teste de unidades reais, deixando a avaliação em conformidade com a produção CI. Até então, não se reafirma as afirmações como testes.
