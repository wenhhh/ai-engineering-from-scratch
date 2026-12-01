`Resolve(layers []Layer) map[string]Effective`，其中 `Effective{Value any, History []Source}` 且 `Source{Layer string, Value any}`。空层列表会生成空映射。

在选用最后声明的值的同时保留所有被遮蔽的设置。
