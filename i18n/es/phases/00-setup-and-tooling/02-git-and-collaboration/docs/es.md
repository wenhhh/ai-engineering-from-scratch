# Git 与协作(Git & Colaboración)

> 版本控制(Version Control) no es una opción. Aquí, cada experimento, cada modelo, así como el contenido de cada clase que se realiza, deben incorporarse al control de versión.

**Type:** Learn
**Languages:** --
**Prerequisites:** 第 0 阶段，第 01 课
**Time:** ~30 分钟

## 学习目标 (Objetivos de aprendizaje)

- 配置 git 用户身份,并掌握暂存(add) 、提交(commit) y推送(push) del proceso de trabajo diario
- 创建并合并分支 (Rango), llevar a cabo experimentos de separación entre sí sin destruir el principal
- 编写 `.gitignore`, excluir modelos de control y grandes documentos de control
- Uso `git log`浏览提交历史, conocer el proceso de desarrollo del proyecto

## 问题(El problema)

Usted escribirá cientos de documentos de código en 20 fases. Si no tiene control de versión, puede perder el resultado del trabajo, causar daños irrevocables y no puede colaborar con otros.

Git es un instrumento de control de versión, GitHub es un lugar donde se administra el código.

## 核心概念 (El concepto)

```mermaid
sequenceDiagram
    participant WD as 工作目录（Working Directory）
    participant SA as 暂存区（Staging Area）
    participant LR as 本地仓库（Local Repo）
    participant R as 远程仓库（Remote，GitHub）
    WD->>SA: git add
    SA->>LR: git commit
    LR->>R: git push
    R->>LR: git fetch
    LR->>WD: git pull
```

记住三件事:
1. 经常保存(`git commit`(en inglés)
2. 推送到远程仓库(`git push`(en inglés)
3. Para experimentar la creación de la sección`git checkout -b experiment`(en inglés)

```figure
s0-commit-dag
```

## 动手实现(Construirlo)

### 步骤 1: configurar git(Pase 1: Configurar git)

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

### 步骤 2: el flujo de trabajo diario

```bash
git status
git add file.py
git commit -m "Add perceptron implementation"
git push origin main
```

### Paso 3: para experimentar crear un equipo de experimentación

En el experimento se realizan modificaciones y se envían, luego se vuelve a la parte principal.

```bash
git checkout -b experiment/new-optimizer

# ... make changes, commit ...

git checkout main
git merge experiment/new-optimizer
```

### 步骤 4: usar este curso depósito(Pase 4: Trabajar con este curso repo)

Usted no puede enviar directamente a la almacén de los cursos, porque sólo los mantenedores tienen derecho a escribir.`origin`Te diría a tu propia copia:

En su propio progreso, dividen clases por clases, y envíen su código.

```bash
git clone https://github.com/YOUR-USERNAME/ai-engineering-from-scratch.git
cd ai-engineering-from-scratch

git checkout -b my-progress
# work through lessons, commit your code
git push origin my-progress
```

## 实际应用(Use It)

El curso de aprendizaje sólo requiere los siguientes mandamientos:

| 命令 | 使用场景 |
|---------|------|
| `git clone` | 获取课程仓库 |
| `git add` + `git commit` | 保存工作成果 |
| `git push` | 将工作成果备份到 GitHub |
| `git checkout -b` | 在不破坏 main 主分支的情况下尝试新想法 |
| `git log --oneline` | 查看自己做过哪些修改 |

Estos ya están suficientes. Este curso no necesita cambiar.

## 练习(Ejercicios)

1. 派生本仓库,克隆(Clone) 你派生副本,创建名为 `my-progress`Ya está en el centro de la ciudad.
2.  Crear `.gitignore`, excluir el modelo de control de los documentos`.pt`¿Qué es esto?`.pth`¿Qué es esto?`.safetensors`(en inglés)
3. Uso `git log --oneline`Consulte la historia de los archivos de la biblioteca, comprenda cómo se añade cada clase.

### 提示(Intigo)

**练习 1。**En GitHub arriba haga clic en la tenedor, entonces `git clone`Tu propio correo de almacén URL.`git push -u origin my-progress`Después, en GitHub, abrí tu almacén de envíos, confirmó que apareció en la lista de divisiones.`my-progress`Y tu archivo.

**练习 2。**En el registro de los almacenes`.gitignore`文件中为每种扩展名各添加一行模式, por ejemplo `*.pt`◊ para cada extensión crear un archivo vacío después de la operación `git status`No deben aparecer en la lista de documentos no seguidos.

**练习 3。**运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `git log --oneline`, re运行 `git log --oneline -- phases/00-setup-and-tooling`Solo muestra la modificación de la presentación de esta etapa.`git show --stat <hash>`, Mira qué documentos de curso ha añadido.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 提交（Commit） | “保存” | 整个项目在某个时间点的快照 |
| 分支（Branch） | “一个副本” | 指向某次提交的指针，会随着你的工作推进而向前移动 |
| 合并（Merge） | “组合代码” | 将一个分支中的修改应用到另一个分支 |
| 远程仓库（Remote） | “云端” | 托管在其他地方（GitHub、GitLab）的仓库副本 |
