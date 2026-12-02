# 综合项目第 26 课:带拒列表与路径限制的沙箱运行器(Capstone Lesson 26: Sandbox Runner com Denylist e Path Jail)

> 验证关卡(Verification Gate) decide tool调用是否应运行,沙箱(Sandbox) decide runtime behavior──本课提供一个子进程运运行器:拒绝危险可执行文件和危险参数结构,将所有文件路径限制在项目根目录内,截断过大输出,并在真实时间超时后终止失控进程──它是模型与操作系统之间的两道防护中的第二道──

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 第 19 阶段第 25 课（验证关卡与观察预算），第 14 阶段第 33 课（指令作为约束）、第 38 课（验证关卡）
**Time:** 约 90 分钟

## Objectivos de aprendizagem)

- 构建包装 `subprocess.run`de `Sandbox`类, suport super tempo, saída de captura e corte.
- De acordo com rejeição lista de dados (denylist) inspeção ordem nome,并通過参数检查器 (argv inspector) inspeção ordem estrutura。
- 拒绝解析后位于在声明的项目根目录之外的任何路径参数──
- 关闭 shell 模式时拒绝 shell 元字符(Metacharacter) 』
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `SandboxResult`, para o uso de sistemas e frameworks de avaliação.

## 问题(O problema)

能够调调用 shell 的编码智能体(Coding Agent), uma vez em que é possível instalar um portão posterior、外传密钥、损坏开发人员笔记本, e produzir altos custos cloud.

智能体追踪记录中反复出现三类失败──

Primeiro tipo é o documento perigoso executável.`sudo`- Não.`chmod -R 777`- Não.`rm -rf`- Não.`mkfs`- Não.`dd` Estes não devem aparecer no sistema de inteligência.

Segundo tipo é o parâmetro.`python3 -c "import os; os.system('rm -rf /')"`- Não.`bash -c '...'`- Não.`node -e '...'`- Não.`perl -e '...'`沙箱必須識別: qualquer coisa semelhante `-c`标志的解释器执行, em essência, apenas contornar um passo de concha 调用──

III. Classe é "routeiro de fuga" (Path Escape) (Modelo Required Reading)`./src/main.py`- Não, não.`../../etc/passwd`- Não.`os.path.realpath`解析每个路径参数,并检查前,将路径限制在指定范围内──

Esta caixa não é uma fronteira de segurança no sentido do sistema operacional.

## 概念(O conceito)

```mermaid
flowchart TD
  Call[ToolCall<br/>已通过关卡链] --> Run["Sandbox.run()"]
  Run --> S1[1. 按拒绝列表检查可执行文件<br/>rm, sudo, mkfs, ...]
  S1 --> S2[2. 检查 argv<br/>解释器 -c；shell=False 时的 shell 元字符]
  S2 --> S3[3. 通过 realpath 解析路径类参数<br/>与 project_root 比较]
  S3 --> S4[4. 启动子进程<br/>捕获输出、真实时间超时、清理环境]
  S4 --> S5[5. 将 stdout/stderr 截断至 max_output_bytes]
  S5 --> Result[SandboxResult<br/>exit_code, stdout, stderr,<br/>truncated, timed_out, denied, reason]
```

沙箱从四维度拒绝调调用:名称、参数、路径、结构──每个维度都是依赖于调用纯函数 (Pure Function),此时尚未启动子进程──只有全部检查通过后才创建子进程──

`SandboxResult`Utilize habituelles退出码:0 表示成功,非零表示失败,另有三种哨兵情形:denied(-100)、timed_out(-101) 和 truncated(保留真实退出码,另设标志)。后续课程读取这个结构化结果,而不是解析标准错输出──

```figure
cg-path-jail
```

## Arquitetura

```mermaid
flowchart LR
  Harness[AgentHarness<br/>第 20–25 课] -->|调用| Sandbox[Sandbox<br/>拒绝列表<br/>路径限制<br/>参数检查<br/>超时<br/>截断]
  Sandbox -->|执行| Popen[subprocess.Popen]
  Sandbox --> Result[SandboxResult]
```

拒绝列表是可执行文件基本名称的不可变集合(Frozenset) ・・・别名(`/bin/rm`- Não.`/usr/bin/rm`) são atribuídos ao mesmo nome básico.`-c`Ou `-e`开头时,拒绝调用──若未显式请求 shell,shell 元字符(`;`- Não.`|`- Não.`&`- Não.`>`- Não.`<`、反引号、`$()`) também vai sentir rejeição.

路径限制(Path Jail) mais necessária para o tratamento.`project_root`◊ parece que os parâmetros do caminho`/`Ou correspondência já existente`os.path.realpath`规范化,再与项目根目录的真实路径比较──解析目标不在根目录内便拒绝──检查真实路径而不是字面路径,可拦截符号链接(Cinema Link) fuga:

## 构建内容(O que você vai construir)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `main.py`Compreensão do seu currículo.

1. `SandboxResult`Número de dados: exit_code、stdout、stderr、truncated、timed_out、denied、reason、duration_ms。
2. `SandboxConfig`Número de dados:project_root、max_output_bytes、timeout_secondes、denylist、interpretor_block。
3. `Sandbox`类:`run(argv, *, shell=False, cwd=None)` Retorno `SandboxResult`- Não.
4. 内部拒绝检查辅助函数:`_check_executable_denylist`- Não.`_check_argv_interpreter`- Não.`_check_shell_metachars`- Não.`_check_path_jail`- Não.
5. 输出截断: configuração definida `truncated`O que é que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?
6. 文件末尾的演示:依次运行合法和对抗性调用,逐个展示结果──

沙箱使用 `subprocess.run`,默认 `shell=False`,并设置 `capture_output=True`◊ real tempo  超时通过 `timeout`参数实现; acontecer `TimeoutExpired`时,沙箱终止进程组并生成 SandboxResult。

## Por que não é uma caixa de areia real?

O sistema de controle é um sistema de controle de dados que é capaz de ser executado em silêncio.

O sistema de processamento central (CPU) vai fazer a limpeza do ambiente como um conhecido segredo branco.

## 运行(Forrendo-o)

```bash
cd phases/19-capstone-projects/26-sandbox-runner-denylist
python3 code/main.py
npx tsx code/main.ts
python3 -m pytest code/tests/ -v
```

演示 criar um directório temporário, colocar num documento inofensivo, re-运行一组调用;;`denied=True`超时返回                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         `timed_out=True`• Configuração de intervalo`truncated=True`◊ apresentação imprimir JSON format resultados de tabela, para sair do código zero

## Compartilha com o resto da pista A)

Seção 25                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `Sandbox.run`调用外创建 `gen_ai.tool.execution`跨度(Spanish); 第29 课的端到端演示让真实编码智能体经过这两层──
