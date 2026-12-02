# 实验运行器(Experimento Corredor)

> 循环是否可信, depende da medição de se é可信. Construir um operador, receber normas, executar no processo de caixas de dados, exportar dados JSON indicadores de dados de um evaluador de confiança.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 19 路线 A 第 20–29 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)
- A partir de então, o sistema de código de experiência será executado em um processo de codificação de tipo de especificação.
-  Iniciar o processo de ultra-hora e de memória sutil, que será exposto para a condição de terminação.
- A classificação de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de
- 构建消融表 (construção de dados) (construção de dados)
- 给定种子当保持结果确定性,让评估器跨运行看到相同数值──

## Porquê um subprocesso)

Para o estudo do ciclo de execução, o código incrível é o seguinte:

Não há cgroup ̇sequomp ̇ ou nomenclatura espacial re-magem; há um ciclo de rotas de tempo real super-tempo ̇ monitoramento do crescimento do memorial, bem como um caminho para terminar o processo de um super-tempo ̇ é mais complexo ̇ é mais complexo ̇

## 实验规范结构(A forma ExperimentSpec)

```text
ExperimentSpec
  spec_id        : str            （稳定 ID，"exp_001"）
  hypothesis_id  : int            （关联第 50 课队列）
  script_path    : str            （待运行 Python 脚本路径）
  config         : dict           （作为一个 JSON 参数传给脚本）
  seed           : int            （实验的确定性种子）
  wall_timeout_s : float          （硬超时，超出即终止）
  memory_cap_mb  : int            （软上限，轮询检测，超出即终止）
  metric_keys    : list[str]      （评估器读取的字段）
```

O script está no disco; o operador coloca a configuração em um arquivo temporário, sendo lido pelo script.`metric_keys` Outros padrões de saída também são capturados, mas os indicadores de análise são ignorados

```figure
cg-runner-limits
```

## Arquitetura

```mermaid
flowchart TD
    A[ExperimentSpec] --> B[将配置序列化到临时文件]
    B --> C[启动子进程]
    C --> D[stdout / stderr 管道]
    C --> E[实际时间计时器]
    C --> F[内存轮询器]
    E -- 超限 --> K[终止进程]
    F -- 超限 --> K
    D --> P[解析最终 JSON 行]
    K --> R[结果含 terminal=timeout 或 oom]
    P --> R[结果含指标]
    R --> O[ExperimentResult]
```

O operador é uma classe, um método principal, um rotador é um pequeno processo, cada rotor aparece de forma intermitente uma vez; quando disponível, o processo é equivalente ao processo subprocesso.`psutil`A plataforma não oferece tempo de devolução para operação.

## Por que é um soft内存上限 ((Por que um soft memory cap))

硬内存上限需要 `resource.setrlimit`, apenas em POSIX 工作──本课采用可移植方法:从平台轮询驻留集大小(Resident set size,RSS),超越上限便终止子进程──因为 rotando espaço não é zero, o processo pode atravessar e voltar entre duas rotadas, por isso é softlimited──运行器记录观测到最大RSS,评估器可看到运行距离上限多近──

系统不支持进程检查时,轮询器记录一次警告并禁用自己──实际时间超时仍有效,测试覆盖两条路径──

## 捕获标准输出和标准错误 (Capturação de dados e dados)

运行器在完成时排空并读取两条管道──逐行扫描标准输出, última solução em JSON 且含全部必需 `metric_keys`Já não há nenhuma referência para o JSON.`intermediate_metrics`Conservar em resultados, para avaliador desenhar curvas de aprendizagem.

标准错误原样捕获──非零退出码不会让运行器抛异常,而是记录到结果── Mesmo que o script imprima um indicador, qualquer não-zero退出 ainda é marcado para`"crash"`,让评估器默认将未完整运行视为失败──

## 消融表(Tabela de ablação)

```python
def ablate(base: ExperimentSpec, knob: str, values: list[Any]) -> list[ExperimentSpec]:
    ...
```

给定基础规范与配置项名称, auxiliar função para cada valor retornar a um abrangimento `config[knob]`                                                                                                                                                                                                                                                              `spec_id`(`f"{base.spec_id}_{knob}_{value}"`)。本课 `AblationRunner`按顺序运行,返回配置项值为键的 `AblationTable`- Não.

Por que por cada um só move um item? Escanhar de todo fator (Full Factoral Sweep) irá aumentar o índice, resultado difícil de explicar.

## 确定性(Determinismo)

Cada um dos seus componentes é um sistema de distribuição de dados.`config["__seed"] = spec.seed`- Não, não.`code/experiments/`模拟实验遵守种子,跨运行产生相同标志. 五三 课评测器 depende dessa natureza; senão o chamado 归归可能只是另一次随机初始化.

## 模拟实验脚本 (O roteiro do simulado experimento)

本课提供实验脚本 `code/experiments/sparsity_experiment.py`△ é um verdadeiro script, lê arquivos de configuração, usa numpy 随机计算模拟小型训练, imprime JSON 指标──支持 △`sleep_s`配置测试超时,`allocate_mb`测试内存轮询器──

模拟没有训练真实模型,只是数值计算模仿训练循环形式:损失曲线、最终困惑度、实际耗时──重点是运行机,而不是模拟──真实实实验脚本会导入模型──

## 结果结构(Forma de resultado)

```text
ExperimentResult
  spec_id              : str
  hypothesis_id        : int
  exit_code            : int
  terminal             : "ok" | "timeout" | "oom" | "crash"
  wall_time_s          : float
  peak_rss_mb          : float | None
  metrics              : dict
  intermediate_metrics : list[dict]
  stdout_tail          : str
  stderr_tail          : str
```

 avaliação器先读 `metrics`和 `terminal`O estado de encerramento não é`"ok"`Mesmo que o sistema falhe, o sistema de avaliação é automaticamente emitido; caso contrário, o indicador será enviado para o teste de significância.

## 如何阅读代码(Como ler o código)

`code/main.py` definição `ExperimentSpec`- Não.`ExperimentResult`- Não.`ExperimentRunner`- Não.`AblationRunner`Com determinação demonstração.

`code/experiments/sparsity_experiment.py`É testável com simulação de experiência, de argv 读取配置路径,完成时输出单行 JSON指标──

`code/tests/test_runner.py`覆盖成功、超时、崩、消融表, bem como duas vezes de verificação de segurança entre operações.

## Em que lugar está esta fenda?

Seção 50                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           
