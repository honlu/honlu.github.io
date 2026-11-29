---
title: Hot100 回溯专题
date: 2026-11-29
category: Algorithms
tags: [算法, Hot100, 回溯, DFS, Go]
summary: 回溯算法精讲：选择-递归-撤销三步模板，全排列/子集/组合总和/括号生成/N皇后五道代表题，讲透排列与组合的本质区别。
---

# Hot100 回溯专题

> 🎯 **为什么回溯容易忘**：因为每题长得不一样，但**骨架完全相同**。记住「做选择 → 递归 → 撤销选择」三步模板，再搞清楚「排列 vs 组合」的区别，回溯就通关了。

代码仓：[GoDailycode/problems/hot100/10_backtrack](https://github.com/honlu/GoDailycode)

## 一、回溯万能模板

回溯 = 暴力枚举 + 剪枝。在「决策树」上 DFS，每条路径是一种可能。

```go
func backtrack(状态...) {
	if 到达目标 {
		记录答案（注意：要拷贝 path，不能直接 append）
		return
	}
	for 选择 := range 所有可选项 {
		if 选择不合法 {
			continue // 剪枝
		}
		// 1. 做选择
		path = append(path, 选择)
		标记已选
		// 2. 递归进入下一层
		backtrack(新状态)
		// 3. 撤销选择（回溯，恢复现场）
		取消标记
		path = path[:len(path)-1]
	}
}
```

**两个血泪细节**：
1. **记录答案必须拷贝**：`res = append(res, append([]int{}, path...))`。直接 append path 会因为共享底层数组，后续修改把已存答案全改掉
2. **撤销选择不能漏**：递归回来必须恢复 path 和标记，否则状态污染

## 二、排列 vs 组合（回溯题的总分类）

这是理解所有回溯题的钥匙：

| 类型 | 特征 | 选择方式 | 代表题 |
|------|------|---------|--------|
| **排列**（顺序有关） | [1,2] 和 [2,1] 是不同答案 | 每层从**所有元素**里选，用 `used[]` 标记已选 | 全排列 LC46 |
| **组合**（顺序无关） | [1,2] 和 [2,1] 是同一答案 | 每层从 **start 下标之后**选，天然去重 | 子集 LC78、组合总和 LC39 |

**一句话**：排列用 `used` 数组管「谁被选过」，组合用 `start` 下标管「从哪开始选」。

## 三、LC46 全排列（排列模板）⭐⭐

[LeetCode 46](https://leetcode.cn/problems/permutations/)：不重复数组的所有排列。

```go
func permute(nums []int) [][]int {
	used := make([]bool, len(nums)) // 按下标标记是否已选
	var res [][]int
	var path []int

	var dfs func()
	dfs = func() {
		if len(path) == len(nums) {
			res = append(res, append([]int{}, path...)) // 拷贝！
			return
		}
		for i := 0; i < len(nums); i++ {
			if used[i] {
				continue // 已选过，跳过
			}
			used[i] = true
			path = append(path, nums[i])
			dfs()
			used[i] = false               // 撤销标记
			path = path[:len(path)-1]     // 撤销选择
		}
	}
	dfs()
	return res
}
```

**排列特征**：每一层都从头遍历所有元素（`i := 0`），靠 `used` 排除已选 —— 所以 [1,2] 和 [2,1] 都会出现。

## 四、LC78 子集（组合模板）⭐⭐

[LeetCode 78](https://leetcode.cn/problems/subsets/)：返回所有子集（含空集和自身）。

**组合的关键**：用 `start` 下标保证「只能往后选」，避免 [1,2] [2,1] 重复。

```go
func subsets(nums []int) [][]int {
	var res [][]int
	var path []int

	var dfs func(start int)
	dfs = func(start int) {
		// 每个节点都是一个合法子集（不只叶子！）
		res = append(res, append([]int{}, path...))

		for i := start; i < len(nums); i++ {
			path = append(path, nums[i])
			dfs(i + 1) // 从下一个位置开始选（组合去重）
			path = path[:len(path)-1]
		}
	}
	dfs(0)
	return res
}
```

**和排列的两个区别**：
1. 循环从 `start` 开始而不是 0（顺序无关）
2. **每个递归节点都收答案**（不只叶子），因为任意长度的前缀都是子集

> 💡 代码仓笔记原话：「子集问题是从哪个位置选的问题，不是用不用的问题」—— 非常精辟。

## 五、LC39 组合总和（可重复选取）⭐⭐

[LeetCode 39](https://leetcode.cn/problems/combination-sum/)：数组元素**可重复使用**，凑 target 的所有组合。

**变化点**：递归时 `start` 传 `i` 而不是 `i+1` —— 允许继续选自己。

```go
func combinationSum(candidates []int, target int) [][]int {
	var res [][]int
	var path []int

	var dfs func(remain, start int)
	dfs = func(remain, start int) {
		if remain == 0 {
			res = append(res, append([]int{}, path...))
			return
		}
		for i := start; i < len(candidates); i++ {
			if candidates[i] > remain {
				continue // 剪枝：超了不选（排序后可用 break）
			}
			path = append(path, candidates[i])
			dfs(remain-candidates[i], i) // 传 i：可重复选自己
			path = path[:len(path)-1]
		}
	}
	dfs(target, 0)
	return res
}
```

**可重复 vs 不可重复**：
- 不可重复（组合总和 II）：`dfs(remain-x, i+1)` + 同层去重
- 可重复（本题）：`dfs(remain-x, i)`

## 六、LC22 括号生成（带约束的回溯）⭐⭐

[LeetCode 22](https://leetcode.cn/problems/generate-parentheses/)：生成 n 对合法括号的全部组合。

**合法性约束**（剪枝条件）：
- 左括号：只要没用完 n 个就能放
- 右括号：只有当「已放右括号 < 已放左括号」才能放

```go
func generateParenthesis(n int) []string {
	var res []string
	var path []byte

	var dfs func(open, close int)
	dfs = func(open, close int) {
		if len(path) == 2*n {
			res = append(res, string(path))
			return
		}
		if open < n { // 还能放左括号
			path = append(path, '(')
			dfs(open+1, close)
			path = path[:len(path)-1]
		}
		if close < open { // 右括号不能超过左括号
			path = append(path, ')')
			dfs(open, close+1)
			path = path[:len(path)-1]
		}
	}
	dfs(0, 0)
	return res
}
```

**这题的价值**：展示回溯不只有「排列组合」，**任何「带约束的逐位决策」都能套模板**。约束条件就是剪枝。

## 七、LC51 N 皇后（回溯天花板）⭐⭐⭐

[LeetCode 51](https://leetcode.cn/problems/n-queens/)：n×n 棋盘放 n 个皇后，互不攻击（不同行、不同列、不同对角线）。

**思路**：逐行放置，每行选一个合法的列。用三个集合记录「已占用的列、主对角线、副对角线」。

**对角线的数学技巧**：
- 主对角线（左上→右下）：`row - col` 恒定
- 副对角线（右上→左下）：`row + col` 恒定

```go
func solveNQueens(n int) [][]string {
	var res [][]string
	board := make([][]byte, n)
	for i := range board {
		board[i] = make([]byte, n)
		for j := range board[i] {
			board[i][j] = '.'
		}
	}
	cols := make(map[int]bool)     // 已占列
	diag1 := make(map[int]bool)    // 主对角线 row-col
	diag2 := make(map[int]bool)    // 副对角线 row+col

	var dfs func(row int)
	dfs = func(row int) {
		if row == n { // n 行都放好了
			solution := make([]string, n)
			for i := range board {
				solution[i] = string(board[i])
			}
			res = append(res, solution)
			return
		}
		for col := 0; col < n; col++ {
			if cols[col] || diag1[row-col] || diag2[row+col] {
				continue // 冲突，剪枝
			}
			// 做选择
			board[row][col] = 'Q'
			cols[col], diag1[row-col], diag2[row+col] = true, true, true
			dfs(row + 1)
			// 撤销
			board[row][col] = '.'
			cols[col], diag1[row-col], diag2[row+col] = false, false, false
		}
	}
	dfs(0)
	return res
}
```

**N 皇后的地位**：把回溯的「逐层决策 + 约束剪枝 + 状态恢复」三要素全部用到，是会者不难的典型。

## 八、专题总结

| 题目 | 类型 | 关键技巧 | 难度 |
|------|------|---------|------|
| LC46 全排列 | 排列 | used[] 标记 + 每层全遍历 | ⭐⭐ |
| LC78 子集 | 组合 | start 下标 + 每节点收答案 | ⭐⭐ |
| LC39 组合总和 | 可重复组合 | 递归传 i 允许重选 | ⭐⭐ |
| LC22 括号生成 | 约束决策 | close < open 剪枝 | ⭐⭐ |
| LC51 N 皇后 | 约束决策 | 对角线 row±col 判冲突 | ⭐⭐⭐ |

**回溯自查清单**（针对易忘）：
- [ ] 排列还是组合？（决定用 used 还是 start）
- [ ] 记录答案时拷贝 path 了吗？
- [ ] 撤销选择恢复完整吗？（path、标记、其他状态）
- [ ] 什么时候收答案：叶子节点还是每个节点？（子集是后者）
- [ ] 元素可重复选吗？（决定 start 传 i 还是 i+1）

## 参考

1. [GoDailycode 回溯源码](https://github.com/honlu/GoDailycode)
2. [代码随想录·回溯专题](https://www.programmercarl.com/)
3. [labuladong 回溯框架](/notes/algorithms/labuladong/backtrack.html)（本站配套框架文）
