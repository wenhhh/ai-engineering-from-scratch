# 在 Kubernetes 上运行 vLLM

> 在 vLLM 之上加一层编排可提供路由与扩缩容能力，你可以按所需特性来挑选这一层。

你需要在集群中运行多个 vLLM 服务器。读完本节后，你可以选出最适合自己场景的 Kubernetes 运行层。

## 先了解单个 Deployment 能提供什么 {#s-run-vllm-on-kubernetes-start-with-what-one-deployment-gives-you}

vLLM 官方文档给出了一套基础的 Kubernetes 部署方案：一个用于存放权重的卷、一个保存 Hugging Face 访问令牌的 Secret、一个运行 `vllm serve` 的 Deployment，以及一个 Service。vLLM 仓库中的一个小型 Helm chart 也打包了同样这些组件，并额外提供了一个用于下载模型的 Job 以及一个可选的 Kubernetes 自动扩缩器。

下面是我们按统一格式整理的极简版本，适用于单卡单模型场景，我们未在真实集群上运行过该配置。它要求集群中已部署提供 `nvidia.com/gpu` 资源的 NVIDIA 设备插件。对于受限访问的模型，请添加一个名为 `hf-token`、键为 `token` 的 Secret；同时创建一个名为 `vllm-api-key`、键为 `key` 的 Secret，使 `/v1` 路由启用密钥校验。

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: vllm-qwen3-8b
spec:
  replicas: 1
  selector:
    matchLabels:
      app: vllm-qwen3-8b
  template:
    metadata:
      labels:
        app: vllm-qwen3-8b
    spec:
      terminationGracePeriodSeconds: 120
      containers:
        - name: vllm
          image: vllm/vllm-openai:v0.31.0
          args: ["Qwen/Qwen3-8B", "--max-model-len", "8192", "--reasoning-parser", "qwen3"]
          ports:
            - containerPort: 8000
          env:
            - name: HF_TOKEN
              valueFrom:
                secretKeyRef:
                  name: hf-token
                  key: token
                  optional: true
            - name: VLLM_API_KEY
              valueFrom:
                secretKeyRef:
                  name: vllm-api-key
                  key: key
          resources:
            limits:
              nvidia.com/gpu: 1
          startupProbe:
            httpGet:
              path: /health
              port: 8000
            periodSeconds: 10
            failureThreshold: 90
          readinessProbe:
            httpGet:
              path: /health
              port: 8000
            periodSeconds: 10
          livenessProbe:
            httpGet:
              path: /health
              port: 8000
            periodSeconds: 30
            failureThreshold: 3
          volumeMounts:
            - name: hf-cache
              mountPath: /root/.cache/huggingface
            - name: shm
              mountPath: /dev/shm
      volumes:
        - name: hf-cache
          emptyDir: {}
        - name: shm
          emptyDir:
            medium: Memory
            sizeLimit: 2Gi
---
apiVersion: v1
kind: Service
metadata:
  name: vllm-qwen3-8b
spec:
  selector:
    app: vllm-qwen3-8b
  ports:
    - port: 8000
      targetPort: 8000
```

官方镜像会自动启动 `vllm serve`，因此 `args` 只需填写模型名和启动标志。启动探针（startupProbe）每 10 秒检查一次，最多允许 90 次，合计 15 分钟。我们的 DGX Spark 首次启动耗时约 8 分钟，请务必依据你自己实测的冷启动时间来设置上限。这些探针可以防止 Kubernetes 在权重尚未加载完成时就转发流量或重启 Pod。

生产中应将 `emptyDir` 缓存替换为 PersistentVolumeClaim，避免新 Pod 重建时重复下载权重。挂载在 `/dev/shm` 的内存卷用于为多进程提供共享内存，作用相当于 Docker 中的 `--ipc=host`。API 密钥并不保护 `/health` 和 `/metrics`，因此还需配合 NetworkPolicy 限制哪些 Pod 可以访问该 Service。

对于单模型的少量副本而言，这套方案已经足够。但普通 Service 会随机分发请求，导致用户下一轮对话可能被送到从未缓存其前几轮内容的副本上。此外，基于 CPU 使用率的自动扩缩器也会依据错误信号扩容，因为 GPU 负载并不等于 CPU 负载。

## 按所需特性选择上层编排层 {#s-run-vllm-on-kubernetes-pick-a-layer-for-the-features-you-need}

| 编排层 | 额外提供的能力 | 适用时机 |
|---|---|---|
| vLLM production stack | Helm chart、会话亲和路由（将同一会话固定到同一个副本）、通过 LMCache 实现 KV 缓存卸载，以及 Grafana 仪表盘 | 希望直接采用 vLLM 官方参考架构时 |
| llm-d | 读取 vLLM 指标和 KV 缓存事件来选择副本的路由器、预填充与解码分离、大规模专家并行 | 在集群上运行大模型或需要拆分预填充与解码时 |
| KServe | 带 vLLM 运行时的模型服务平台，以及基于 llm-d 构建的 LLM 资源抽象 | 团队已经在用 KServe 托管其他模型时 |
| AIBrix | 统一控制平面，提供路由、LoRA 管理以及基于引擎指标的自动扩缩容 | 需要在一个控制平面下管理大量模型与适配器时 |
| Ray Serve LLM | 在 Ray Serve 内部运行 vLLM，支持多模型服务 | 技术栈已经运行在 Ray 之上时 |

llm-d 已于 2026-10-20 发布 1.0 版本，并于 2026 年 3 月作为沙箱项目加入 CNCF。它的路由器遵循 Gateway API Inference Extension——一个用于向模型服务器路由的 Kubernetes 项目。

## 了解各编排层依赖哪些 vLLM 特性 {#s-run-vllm-on-kubernetes-know-which-vllm-features-the-layers-use}

这些编排层读取的都是同一套 vLLM 接口。请确认你的 vLLM 版本支持所选方案依赖的特性：

- **指标（Metrics）。** 路由器会读取 `vllm:num_requests_waiting`、`vllm:num_requests_running` 和 `vllm:kv_cache_usage_perc` 来挑选副本。
- **KV 缓存事件。** 配置 `--kv-events-config` 后，vLLM 会发布每个存储和淘汰的块事件，路由器据此将请求发送给持有对应前缀的副本。
- **KV 连接器。** 预填充与解码分离以及共享缓存功能依赖 `--kv-transfer-config`。
- **健康检查。** `/health` 同时服务于启动探针、存活探针和就绪探针。

这部分未在我们的硬件上实测。我们没有集群实操运行记录，也未实际应用上述清单。

```takeaways
- 先从单个 Deployment 起步，配置 GPU 资源上限，并将启动探针的容忍时长设得大于冷启动耗时。
- 普通 Deployment 适合少量副本，但它会随机路由请求，且默认按错误的信号做扩缩容。
- 按业务最需要的特性选择上层方案：会话路由、预填充解码分离或多适配器管理。
- 确认当前 vLLM 版本支持该编排层所读取的指标、事件与连接器接口。
```

Sources: vLLM v0.31.0 文档（docs/deployment/k8s.md、docs/deployment/frameworks/helm.md、docs/deployment/integrations/）、llm-d v1.0.0 发行说明与架构文档（2026-10-20）、CNCF 关于 llm-d 的公告（2026-03-24）、production-stack、AIBrix 与 KServe 文档（访问于 2026-10-21）、我们的 GB10 启动日志 capture/gpu/out-gb10/server-load-vllm.log（10:53:02 传入参数，11:00:59 服务就绪）、vLLM v0.31.0 源码 vllm/entrypoints/serve/middleware/authenticate.py（密钥仅保护 /v1、/v2、/inference 和 /cohere 下的路径）。
