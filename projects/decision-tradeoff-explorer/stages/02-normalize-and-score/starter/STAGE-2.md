`normalize(c:Criterion,v:number):number`；`score(data,weights={}):Row[]` 按得分降序、随后按 ID 排序。每行包含 `{id,label,score,missing,violations,normalized}`。权重覆盖值为原始非负幅度；无效或全零权重会抛出错误。

在不隐藏缺失值或硬性约束的前提下对单位进行归一化。
