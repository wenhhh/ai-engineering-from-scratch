# 超参数调优(Hyperparameter Tuning)

> Os superparâmetros são os principais elementos do processo de formação.

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 11 课：集成方法（Ensemble Methods）
**Time:** 约 90 分钟

## Objectivos de aprendizagem)

- Desde zero realização de redes de busca (Red Search) 随机搜索 (Random Search) e Bayesian Optimization (Beiesian Optimization), compare a eficiência de amostra delas
- Explicação quando a dimensão válida de um superparâmetro é menor, o que é melhor para pesquisar
- Utilize代理模型(Surgente Modelo) 和采集函数(Acquisition Function) Construir guia busca de abeias
- design superparâmetros                                                                                                                                                                                                                                                            

## 问题(O problema)

O seu modelo de escala de elevação contém a taxa de aprendizagem, o número de árvores, a maior profundidade, o menor número de amostras de cada ponto de folha, a proporção de sub-multiplicação e a proporção de colunação, com seis superparâmetros.$5^6 = 15{,}625$种组合── Cada treino leva 10 segundos, todas as tentativas necessitam de 43 horas de tempo de cálculo──

A pesquisa em rede é a mais intuitiva, mas também a pior, após a expansão de escala. À medida que a pesquisa com menos cálculos obtém melhores resultados, a optimização de Beyaz é melhorada através do estudo dos resultados de avaliação do passado.

## 核心概念 (O conceito)

### 参数与超参数(Parâmetros vs Hiperparâmetros)

参数(parameters) são aprendidos no treinamento, por exemplo, o peso, a posição e a divisão valor──超参数(Hyperparameters) são definidos no treinamento, controlando como o aprendizado é realizado──

| 超参数 | 控制什么 | 典型范围 |
|---------------|-----------------|---------------|
| 学习率（Learning Rate） | 每次更新的步长 | 0.001 到 1.0 |
| 树的数量 / 训练轮数（Epochs） | 训练多久 | 10 到 10,000 |
| 最大深度（Max Depth） | 模型复杂度 | 1 到 30 |
| 正则化（Regularization，$\lambda$） | 防止过拟合 | 0.0001 到 100 |
| 批大小（Batch Size） | 梯度估计噪声 | 16 到 512 |
| 丢弃率（Dropout Rate） | 丢弃的神经元比例 | 0.0 到 0.5 |

### 网格搜索(Reixa de Pesquisa)

网格搜索评估指定取值的每种组合──它穷尽一切情况,易于理解,但开销随着超参数数数呈指数增长──

```
两个超参数的网格：

  learning_rate: [0.01, 0.1, 1.0]
  max_depth:     [3, 5, 7]

  评估次数：3 x 3 = 9 种组合

  (0.01, 3)  (0.01, 5)  (0.01, 7)
  (0.1,  3)  (0.1,  5)  (0.1,  7)
  (1.0,  3)  (1.0,  5)  (1.0,  7)
```

A pesquisa em redes tem uma falha fundamental: se um superparâmetro é importante e outro não, a maioria das avaliações é desperdiçada.

### 随机搜索(Random Search)

随时搜索从分布中采采样超参数,而不是使用网格――, em igual modo, sob o orçamento de avaliação de 9 vezes, cada superparâmetro pode obter 9 valores diferentes――.

```mermaid
flowchart LR
    subgraph "Grid Search" ["网格搜索"]
        G1[3 个不同学习率]
        G2[3 个不同最大深度]
        G3[共 9 次评估]
    end

    subgraph "Random Search" ["随机搜索"]
        R1[9 个不同学习率]
        R2[9 个不同最大深度]
        R3[共 9 次评估]
    end
```

随机搜索胜过网格搜索的原因(Bergstra 与 Bengio,2012):

- Os superparâmetros geralmente têm uma dimensão eficaz menor. Para um determinado problema, apenas 1  2  são realmente importantes.
- 网格搜索在不重要维度上浪费评估──
- Em um mesmo orçamento, a procura pode cobrir mais intensamente dimensões importantes.
-  conduzir 60 vezes o teste randomizado, há 95% de probabilidade de encontrar pontos com o valor ideal de diferença de não mais do que 5%, desde que exista tal ponto no espaço de pesquisa.

### 贝叶斯优化(Optimização baionesa)

随机搜索忽略结果──它不会学到高学习率导致发散,也不会学到深度 3 持续优于深度 10──贝叶斯优化利用过去的评估决定下一步在哪里搜索──

```mermaid
flowchart TD
    A[定义搜索空间] --> B[评估初始随机点]
    B --> C[用结果拟合代理模型]
    C --> D[使用采集函数选择下一个点]
    D --> E[在该点评估模型]
    E --> F{预算耗尽？}
    F -->|否| C
    F -->|是| G[返回已找到的最佳超参数]
```

两个关键组成部分:

**代理模型（Surrogate Model）：**评估 low cost model, normalmente é o processo de Gauss), usado para aproximar-se de uma função de objetivo caro.

**采集函数（Acquisition Function）：**平衡利用(Exploitation,在已知好点附近搜索) 和探索(Exploração,在高不确定性区域搜索),决定下一次评估位置──常见选择包括:

- **期望改进（Expected Improvement，EI）：**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             
- **置信上界（Upper Confidence Bound，UCB）：**预测加上某倍数不确定性──较高的UCB表示该点有希望,或尚未充分探索──
- **改进概率（Probability of Improvement，PI）：**Qual é a probabilidade de um ponto superior ao resultado ideal?

Otimizar o Beyaz geralmente requer apenas pesquisas arbitrárias de 1/2 a 1/5 de vezes de avaliação, para encontrar um superparâmetro melhor. Comparado com o modelo real de treinamento, o custo do modelo de agente adequado pode ser ignorado.

### 早停 (Pára cedo)

Não é necessário completar todos os treinos. Se uma configuração tiver um desempenho evidente em 10 voltas, pare e continue tentando outras configurações.

策略incluem:
- **基于耐心值（Patience-Based）：**O processo de verificação de perdas continuou sem melhoria.
- **中位数剪枝（Median Pruning）：** O resultado intermediário de um teste é diferente do resultado concluído quando o teste termina em um mesmo passo.
- **Hyperband：**Dado que muitas dotações são atribuídas, o orçamento é reduzido, aumentando progressivamente a melhor dotação orçamental

A banda de hiperligação é especialmente eficaz. Primeiro permite que 81 tipos de configurações de cada treinamento exerçam 1 rodada, conservem o melhor 1/3 deles, dê-lhes 3 rodadas de orçamento, re-reservem o melhor 1/3 deles, de acordo com este tipo de recomendações. Comparado com permitir que todas as configurações usem o orçamento completo, encontrar uma boa configuração pode ser 1050 vezes mais rápida.

### O programa de aprendizagem é o seguinte:

A taxa de aprendizagem é quase sempre a superparâmetro mais importante.

| 调度器 | 公式 | 适用场景 |
|-----------|---------|-------------|
| 阶梯衰减（Step Decay） | 每 N 轮乘以 0.1 | 经典卷积神经网络（CNN）训练 |
| 余弦退火（Cosine Annealing） | $\text{lr} \cdot 0.5 \cdot (1 + \cos(\pi t / T))$ | 现代默认方案 |
| 预热加衰减（Warmup + Decay） | 线性增大后进行余弦衰减 | Transformer |
| 单周期（One-Cycle） | 在一个周期内先增大后减小 | 快速收敛 |
| 平台期降率（Reduce on Plateau） | 指标停滞时按系数降低 | 稳妥的默认方案 |

### 超参数重要性 (Importância de hiperparâmetro)

Não todos os superparâmetros são igualmente importantes.

**高重要性：**
- O que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?
- 估计器数量 / 训练轮数(使用早停代替调参)
- Força de regularização

**中等重要性：**
- Maxima profundidade / Número de níveis
- Cada um dos números mínimos de peso (Peso decadente)
- - proporção

**低重要性：**
- Maximum Features Number (para as florestas)
- 具体激活函数的选择
- 批大小(在合理范围内)

Primeiro, os elementos importantes, restantes, conservam o valor de referência.

### 实践策略 (Estratégia prática)

```mermaid
flowchart TD
    A[从默认值开始] --> B[粗粒度随机搜索：20–50 次试验]
    B --> C[识别重要超参数]
    C --> D[精细随机或贝叶斯搜索：在缩小的空间内试验 50–100 次]
    D --> E[采用最佳超参数的最终模型]
    E --> F[在完整训练数据上重新训练]
```

具体流程:

1. **从库的默认值开始。**São escolhidas por praticantes experientes, geralmente já completaram 80% dos objetivos.
2. **粗粒度随机搜索。**Utilize larga gama, experimento 2050 vezes.
3. **分析结果。** quais são os superparâmetros relacionados com a performance?
4. **精细搜索。**Em espaço reduzido para realizar otimizamento de dados ou pesquisa aleatória específica, experimentação 50100 vezes.
5. Utilize encontrar os melhores superparâmetros,**在全部训练数据上重新训练**- Não.

### 整合交叉验证(Integração de validação cruzada)

Em uma única prova, existe o risco de existirem superparâmetros, o melhor superparâmetro possível para essa prova ser ajustado.

- **外层循环**(avaliação): os dados serão divididos em parte de treinamento e de teste, o relatório não tem desempenho parcial.
- **内层循环**(调参):将训练加验证部分进一步分为训练与验证,寻找最佳超参数──

```mermaid
flowchart TD
    D[完整数据集] --> O1[外层第 1 折：测试]
    D --> O2[外层第 2 折：测试]
    D --> O3[外层第 3 折：测试]
    D --> O4[外层第 4 折：测试]
    D --> O5[外层第 5 折：测试]

    O1 --> I1[在其余数据上进行内层 5 折交叉验证]
    I1 --> T1[第 1 折的最佳超参数]
    T1 --> E1[在外层测试第 1 折上评估]

    O2 --> I2[在其余数据上进行内层 5 折交叉验证]
    I2 --> T2[第 2 折的最佳超参数]
    T2 --> E2[在外层测试第 2 折上评估]
```

Cada divisão externa procura independentemente a sua melhor superparâmetro.

Utilize sklearn:

```python
from sklearn.model_selection import cross_val_score, GridSearchCV
from sklearn.ensemble import GradientBoostingRegressor

inner_cv = GridSearchCV(
    GradientBoostingRegressor(),
    param_grid={
        "learning_rate": [0.01, 0.05, 0.1],
        "max_depth": [2, 3, 5],
        "n_estimators": [50, 100, 200],
    },
    cv=5,
    scoring="neg_mean_squared_error",
)

outer_scores = cross_val_score(
    inner_cv, X, y, cv=5, scoring="neg_mean_squared_error"
)

print(f"Nested CV MSE: {-outer_scores.mean():.4f} +/- {outer_scores.std():.4f}")
```

Assim, o custo é elevado: 5 个外层折 x 5 个内层折 x 27 网格点 = 675 个模型适合, mas pode obter uma estimativa de desempenho confiável.

### 实践建议 (consejos práticos)

**从学习率开始。**Para o método baseado em gradientes, ele sempre foi o superparâmetro mais importante.

**学习率和正则化使用对数均匀分布（Log-Uniform Distributions）。**A diferença entre 0,001 e 0,01 e entre 0,1 e 1,0 é igualmente importante.

**使用早停代替调整 n_estimators。**Para a elevação e a rede neuronal, os n_estimatores ou o número de rotas de treinamento são maiores, por um precoce parar de decidir quando parar.

**预算分配。**Usar 60% do orçamento de ajuste para os dois superparâmetros mais importantes, o restante 40% para outros parâmetros. Os dois primeiros parâmetros explicam a maior parte das mudanças de desempenho.

**尺度很重要。**Não se preocupe em pesquisar em quantidades grandes (16、32、64), assim pode ser feito.

| 模型类型 | 最重要的超参数 | 推荐搜索方法 | 预算 |
|-----------|--------------------|--------------------|--------|
| 随机森林（Random Forest） | n_estimators, max_depth, min_samples_leaf | 随机搜索，50 次试验 | 低（训练快） |
| 梯度提升（Gradient Boosting） | learning_rate, n_estimators, max_depth | 贝叶斯优化，100 次试验加早停 | 中等 |
| 神经网络（Neural Network） | learning_rate, weight_decay, batch_size | 贝叶斯或随机搜索，100 次以上 | 高（训练慢） |
| 支持向量机（SVM） | C, gamma（径向基函数核，RBF Kernel） | 对数尺度网格搜索，25–50 次 | 低（2 个参数） |
| Lasso / 岭回归（Ridge） | alpha | 对数尺度一维搜索，20 次 | 很低 |
| XGBoost | learning_rate, max_depth, subsample, colsample | 贝叶斯优化，100–200 次试验加早停 | 中等 |

**不确定时：**Usar pesquisa casual, o número de testes pelo menos para o dobro do número de superparâmetros, por exemplo, 6 superparâmetros pelo menos o número de testes 12 vezes.

```figure
k-fold-cv
```

## 动手实现(Construir)

### 第 1 步: desde zero实现网格搜索(Relâmpago de busca do zero)

`code/tuning.py`O código central realizou a pesquisa de rede a partir de zero, pesquisa automática e um simples optimizador de base.

```python
def grid_search(model_fn, param_grid, X_train, y_train, X_val, y_val):
    keys = list(param_grid.keys())
    values = list(param_grid.values())
    best_score = -float("inf")
    best_params = None
    n_evals = 0

    for combo in itertools.product(*values):
        params = dict(zip(keys, combo))
        model = model_fn(**params)
        model.fit(X_train, y_train)
        score = evaluate(model, X_val, y_val)
        n_evals += 1

        if score > best_score:
            best_score = score
            best_params = params

    return best_params, best_score, n_evals
```

### 第 2 步: From零实现随机搜索(Random Search From Scratch)

```python
def random_search(model_fn, param_distributions, X_train, y_train,
                  X_val, y_val, n_iter=50, seed=42):
    rng = np.random.RandomState(seed)
    best_score = -float("inf")
    best_params = None

    for _ in range(n_iter):
        params = {k: sample(v, rng) for k, v in param_distributions.items()}
        model = model_fn(**params)
        model.fit(X_train, y_train)
        score = evaluate(model, X_val, y_val)

        if score > best_score:
            best_score = score
            best_params = params

    return best_params, best_score, n_iter
```

### 第 3 步:简化版贝叶斯优化(Optimização baionesa, simplificada)

O conceito central é: para os superparâmetros observados, os dados são dados para o processo de alta qualidade, e a função de captação determina o próximo passo da busca.

```python
class SimpleBayesianOptimizer:
    def __init__(self, search_space, n_initial=5):
        self.search_space = search_space
        self.n_initial = n_initial
        self.X_observed = []
        self.y_observed = []

    def _kernel(self, x1, x2, length_scale=1.0):
        dists = np.sum((x1[:, None, :] - x2[None, :, :]) ** 2, axis=2)
        return np.exp(-0.5 * dists / length_scale ** 2)

    def _fit_gp(self, X_new):
        X_obs = np.array(self.X_observed)
        y_obs = np.array(self.y_observed)
        y_mean = y_obs.mean()
        y_centered = y_obs - y_mean

        K = self._kernel(X_obs, X_obs) + 1e-4 * np.eye(len(X_obs))
        K_star = self._kernel(X_new, X_obs)

        L = np.linalg.cholesky(K)
        alpha = np.linalg.solve(L.T, np.linalg.solve(L, y_centered))
        mu = K_star @ alpha + y_mean

        v = np.linalg.solve(L, K_star.T)
        var = 1.0 - np.sum(v ** 2, axis=0)
        var = np.maximum(var, 1e-6)

        return mu, var

    def _expected_improvement(self, mu, var, best_y):
        sigma = np.sqrt(var)
        z = (mu - best_y) / (sigma + 1e-10)
        ei = sigma * (z * norm_cdf(z) + norm_pdf(z))
        return ei

    def suggest(self):
        if len(self.X_observed) < self.n_initial:
            return sample_random(self.search_space)

        candidates = [sample_random(self.search_space) for _ in range(500)]
        X_cand = np.array([to_vector(c) for c in candidates])
        mu, var = self._fit_gp(X_cand)
        ei = self._expected_improvement(mu, var, max(self.y_observed))
        return candidates[np.argmax(ei)]

    def observe(self, params, score):
        self.X_observed.append(to_vector(params))
        self.y_observed.append(score)
```

高斯过程(GP) Modelo de agente em cada candidato fornece duas informações: pré-estimação de resultados ((mu) e incerteza ((var) ⋅ expectativa de melhorar o equilíbrio entre os dois, preferição pré-estimação de resultados altos ou incertezas de alto ponto.

### 第 4 步: Compare todos os métodos

Em um mesmo objetivo de composição, executar três métodos e comparar. Aqui, usando um embalagem simplificado, você pode usar os optimizadores diretamente com funções de objetivo, não treinando o modelo, portanto, a API é diferente da implementação baseada no modelo acima:

```python
def synthetic_objective(params):
    lr = params["learning_rate"]
    depth = params["max_depth"]
    return -(np.log10(lr) + 2) ** 2 - (depth - 4) ** 2 + 10

param_grid = {
    "learning_rate": [0.001, 0.01, 0.1, 1.0],
    "max_depth": [2, 3, 4, 5, 6, 7, 8],
}

grid_best = None
grid_score = -float("inf")
grid_history = []
for combo in itertools.product(*param_grid.values()):
    params = dict(zip(param_grid.keys(), combo))
    score = synthetic_objective(params)
    grid_history.append((params, score))
    if score > grid_score:
        grid_score = score
        grid_best = params

param_dist = {
    "learning_rate": ("log_float", 0.001, 1.0),
    "max_depth": ("int", 2, 8),
}

rand_best = None
rand_score = -float("inf")
rand_history = []
rng = np.random.RandomState(42)
for _ in range(28):
    params = {k: sample(v, rng) for k, v in param_dist.items()}
    score = synthetic_objective(params)
    rand_history.append((params, score))
    if score > rand_score:
        rand_score = score
        rand_best = params

optimizer = SimpleBayesianOptimizer(param_dist, n_initial=5)
bayes_history = []
for _ in range(28):
    params = optimizer.suggest()
    score = synthetic_objective(params)
    optimizer.observe(params, score)
    bayes_history.append((params, score))
bayes_score = max(s for _, s in bayes_history)

print(f"{'Method':<20} {'Best Score':>12} {'Evaluations':>12}")
print("-" * 50)
print(f"{'Grid Search':<20} {grid_score:>12.4f} {len(grid_history):>12}")
print(f"{'Random Search':<20} {rand_score:>12.4f} {len(rand_history):>12}")
print(f"{'Bayesian Opt':<20} {bayes_score:>12.4f} {len(bayes_history):>12}")
```

Sob o mesmo orçamento, a optimização de Bayes geralmente encontra o melhor resultado mais rápido, pois não avalia os desperdícios regionais de uma diferença evidente.

## 实际应用(Use It)

### Optuna 实践(Optuna na prática)

                                                                                                                                                                                                                                                              

```python
import optuna

def objective(trial):
    lr = trial.suggest_float("learning_rate", 1e-4, 1e-1, log=True)
    n_est = trial.suggest_int("n_estimators", 50, 500)
    max_depth = trial.suggest_int("max_depth", 2, 10)

    model = GradientBoostingRegressor(
        learning_rate=lr,
        n_estimators=n_est,
        max_depth=max_depth,
    )
    model.fit(X_train, y_train)
    return mean_squared_error(y_val, model.predict(X_val))

study = optuna.create_study(direction="minimize")
study.optimize(objective, n_trials=100)

print(f"Best params: {study.best_params}")
print(f"Best MSE: {study.best_value:.4f}")
```

Optuna's principais funções:
- `suggest_float(..., log=True)`Utilizado para se adequar a parâmetros de pesquisa em quantidades, como a taxa de aprendizagem e a normalização
- `suggest_int`Utilizando para parâmetros inteiros
- `suggest_categorical`Usado para separar
- Introdução MedianPruner,提前停止表现差的试验
- `study.trials_dataframe()`Usado para análise

### Use Optuna 剪枝(Optuna com poda)

剪枝提前停止希望不大试验,节省大量计算──

```python
import optuna
from sklearn.model_selection import cross_val_score

def objective(trial):
    params = {
        "learning_rate": trial.suggest_float("lr", 1e-4, 0.5, log=True),
        "max_depth": trial.suggest_int("max_depth", 2, 10),
        "n_estimators": trial.suggest_int("n_estimators", 50, 500),
        "subsample": trial.suggest_float("subsample", 0.5, 1.0),
    }

    model = GradientBoostingRegressor(**params)
    scores = cross_val_score(model, X_train, y_train, cv=3,
                             scoring="neg_mean_squared_error")
    mean_score = -scores.mean()

    trial.report(mean_score, step=0)
    if trial.should_prune():
        raise optuna.TrialPruned()

    return mean_score

pruner = optuna.pruners.MedianPruner(n_startup_trials=10, n_warmup_steps=5)
study = optuna.create_study(direction="minimize", pruner=pruner)
study.optimize(objective, n_trials=200)
```

Se o valor médio de um teste for inferior a todos os valores médios do teste concluído no mesmo passo,`MedianPruner`Vamos parar de cortar os ramos.`trial.report()` relatório intermediário, re调用 `trial.should_prune()`检查是否应该停止试验──`n_startup_trials=10` assegure que existam pelo menos 10 vezes de teste completos e que só comecem a cortar ramos

### sklearn 内置调优器(sklearn's Tuners embutidos)

Para experiências rápidas, aprenda a oferecer.`GridSearchCV`- Não.`RandomizedSearchCV`和 `HalvingRandomSearchCV`- Não .

```python
from sklearn.model_selection import RandomizedSearchCV
from scipy.stats import loguniform, randint

param_dist = {
    "learning_rate": loguniform(1e-4, 0.5),
    "max_depth": randint(2, 10),
    "n_estimators": randint(50, 500),
}

search = RandomizedSearchCV(
    GradientBoostingRegressor(),
    param_dist,
    n_iter=100,
    cv=5,
    scoring="neg_mean_squared_error",
    random_state=42,
    n_jobs=-1,
)
search.fit(X_train, y_train)
print(f"Best params: {search.best_params_}")
print(f"Best CV MSE: {-search.best_score_:.4f}")
```

Taxa de aprendizagem e normalização do uso de aprendizagem`loguniform`,整数超参数使用 `randint`- Não.`n_jobs=-1`O sinal irá funcionar em todos os núcleos da CPU.

### 超参数调优的常见错误(Erros comuns na sintonização de hiperparâmetros)

**预处理造成数据泄漏。**Se, antes de ser verificado, o conjunto de dados completo for utilizado em um envelopeador, a informação da verificação será divulgada para o treinamento.`Pipeline`, assegurem-se de que apenas se encaixam no treino.

**对验证集过拟合。** realizar milhares de experiências é praticamente equivalente a treinar em um conjunto de testes                                                                                                                                                                                                                                                     

**搜索范围太窄。**Se o melhor valor cair na margem do espaço de busca, indique que a busca não é ampla o melhor valor pode estar fora do alcance.

**忽略交互效应。**Em ascensão, a taxa de aprendizagem e o número de estimadores estão fortemente interligados.

**迭代模型不使用早停。**Para a escala de elevação e rede neuronal, os n_estimatores ou o número de rotas de treinamento são de maior valor, reutilizar-se antes de parar.

## 练习(Exercícios)

1. Com o mesmo orçamento total, por exemplo, 50 avaliações, pesquisas em rede e pesquisas em casal, comparar os melhores resultados encontrados por cada um.

2. A partir de zero, a hiperbanda é implementada. A partir de 81 tipos de configuração, cada tipo de configuração é de 1 rodada, cada rodada é melhor de 1/3, e o seu orçamento aumenta até três vezes.

3. Para a 11a classe, o aumento da graduação em relação à taxa fixa de aprendizagem é útil?

4. Usar Optuna em real dados de configuração RandomForestClassifier, por exemplo, sklearn's breast cancer data collection.`optuna.visualization.plot_param_importances(study)`查看哪些超参数最重要──与本课的重要性排序一致吗?

5.  realizar uma função simples de captação (expectativa de melhoria), demonstrar exploração e utilização, desenhar o valor médio e a incerteza do modelo de agência, e mostrar a próxima posição de avaliação da EI 选择,

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 超参数（Hyperparameter） | “你选择的设置” | 训练前设定、控制学习过程的值，不从数据中学习 |
| 网格搜索（Grid Search） | “尝试所有组合” | 穷尽指定参数网格，成本呈指数增长 |
| 随机搜索（Random Search） | “随机采样就行” | 从分布采样超参数，比网格搜索更好地覆盖重要维度 |
| 贝叶斯优化（Bayesian Optimization） | “智能搜索” | 用目标函数的代理模型决定下一次评估位置，平衡探索与利用 |
| 代理模型（Surrogate Model） | “低成本近似” | 根据已有评估近似昂贵目标函数的模型，通常是高斯过程 |
| 采集函数（Acquisition Function） | “下一步看哪里” | 平衡期望改进与不确定性，为候选点评分；常用 EI 和 UCB |
| 早停（Early Stopping） | “别再浪费时间” | 验证性能停止改善时提前终止训练 |
| Hyperband | “配置的淘汰赛” | 自适应资源分配：让许多配置以小预算开始，保留最佳配置并增加预算 |
| 学习率调度器（Learning Rate Scheduler） | “训练中改变 lr” | 在训练期间调整学习率以改善收敛的函数 |

## 延伸阅读(Ler mais)

- [Bergstra 与 Bengio：超参数优化的随机搜索（Random Search for Hyper-Parameter Optimization，2012）](https://jmlr.org/papers/v13/bergstra12a.html)Probabilidade de um processo de pesquisa
- [Snoek 等：机器学习算法的实用贝叶斯优化（Practical Bayesian Optimization of Machine Learning Algorithms，2012）](https://arxiv.org/abs/1206.2944)Otimizar a aprendizagem de máquina
- [Li 等：Hyperband：一种新型多臂老虎机方法（Hyperband: A Novel Bandit-Based Approach，2018）](https://jmlr.org/papers/v18/16-558.html): Hiperbanda 论文
- [Optuna：下一代超参数优化框架（A Next-generation Hyperparameter Optimization Framework）](https://arxiv.org/abs/1907.10902)Optuna 论文
- [Probst 等：可调性：超参数的重要性（Tunability: Importance of Hyperparameters，2019）](https://jmlr.org/papers/v20/18-444.html): quais são os super-parâmetros importantes
