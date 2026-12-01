`group(&[Record])->Vec<Group>`；`Group{level,template,count,first,last,example}`。按 level/template 的字典序返回分组。来源范围包含中间空隙，并不代表区间内的每一行都属于该分组。

统计重复次数，同时不丢弃其来源行范围。
