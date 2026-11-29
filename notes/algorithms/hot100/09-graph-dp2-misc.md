---
title: Hot100 图论、多维 DP 与技巧专题
date: 2026-11-29
category: Algorithms
tags: [算法, Hot100, 图论, 动态规划, 位运算, Go]
summary: Hot100 收官篇：岛屿/课程表（拓扑排序）、不同路径/LCS/编辑距离（二维DP）、位运算与数学技巧题精讲。
---

# Hot100 图论、多维 DP 与技巧专题

> 🎯 Hot100 收官篇。图论考「建模」（把问题看成图）、多维 DP 考「二维状态定义」、技巧题考「特定数学性质」—— 都是见多识广型的题目。

代码仓：[GoDailycode/problems/hot100](https://github.com/honlu/GoDailycode)

## 一、图论篇

### LC200 岛屿数量（Flood Fill）⭐⭐

[LeetCode 200](https://leetcode.cn/problems/number-of-islands/)：01 矩阵里有多少个岛屿（上下左右连通的 1 是一块）。

**思路**：遍历每个格子，遇到 1 就「洪水填充」把整块岛淹掉（置 0），岛屿计数 +1。DFS 或 BFS 都行。

```go
func numIslands(grid [][]byte) int {
	m, n := len(grid), len(grid[0])
	dirs := [][2]int{{-1, 0}, {1, 0}, {0, -1}, {0, 1}} // 四方向

	var dfs func(x, y int)
	dfs = func(x, y int) {
		grid[x][y] = '0' // 淹没当前格，避免重复访问
		for _, d := range dirs {
			nx, ny := x+d[0], y+d[1]
			if nx >= 0 && nx < m && ny >= 0 && ny < n && grid[nx][ny] == '1' {
				dfs(nx, ny)
			}
		}
	}

	count := 0
	for i := 0; i < m; i++ {
		for j := 0; j < n; j++ {
			if grid[i][j] == '1' {
				dfs(i, j) // 发现新岛，整块淹掉
				count++
			}
		}
	}
	return count
}
```

**核心**：「访问过就置 0」免去额外的 visited 数组。岛屿系列（最大面积、封闭岛屿、飞地数量）都是这个模板。

### LC994 腐烂的橘子（多源 BFS）⭐⭐

[LeetCode 994](https://leetcode.cn/problems/rotting-oranges/)：腐烂橘子每分钟传染上下左右的新鲜橘子，求全烂的最少分钟数。

**思路**：**多源 BFS** —— 所有初始腐烂橘子同时入队，一层层向外扩散，层数就是分钟数。

```go
func orangesRotting(grid [][]int) int {
	m, n := len(grid), len(grid[0])
	queue := [][2]int{}
	fresh := 0
	// 初始：所有烂橘子入队（多源），数新鲜橘子
	for i := 0; i < m; i++ {
		for j := 0; j < n; j++ {
			if grid[i][j] == 2 {
				queue = append(queue, [2]int{i, j})
			} else if grid[i][j] == 1 {
				fresh++
			}
		}
	}
	if fresh == 0 {
		return 0
	}

	minutes := 0
	dirs := [][2]int{{-1, 0}, {1, 0}, {0, -1}, {0, 1}}
	for len(queue) > 0 {
		size := len(queue) // 当前这一层的烂橘子
		for i := 0; i < size; i++ {
			x, y := queue[i][0], queue[i][1]
			for _, d := range dirs {
				nx, ny := x+d[0], y+d[1]
				if nx >= 0 && nx < m && ny >= 0 && ny < n && grid[nx][ny] == 1 {
					grid[nx][ny] = 2 // 传染
					fresh--
					queue = append(queue, [2]int{nx, ny})
				}
			}
		}
		queue = queue[size:]
		minutes++ // 一层 = 一分钟
	}
	if fresh > 0 {
		return -1 // 有新鲜橘子永远烂不了
	}
	return minutes
}
```

**为什么 BFS 不能换成 DFS**：传染是「同时向外扩散」的过程，只有 BFS 的「逐层推进」能对应「分钟数」。DFS 是一条路走到黑，时间轴对不上。

### LC207 课程表（拓扑排序）⭐⭐⭐

[LeetCode 207](https://leetcode.cn/problems/course-schedule/)：课程有先修依赖，判断能否学完（**有向图是否有环**）。

**思路**：拓扑排序（Kahn 算法）—— 不断把「入度为 0」的课拿出来上，能上完全部课 = 无环。

```go
func canFinish(numCourses int, prerequisites [][]int) bool {
	graph := make([][]int, numCourses)
	indegree := make([]int, numCourses)
	for _, p := range prerequisites {
		course, pre := p[0], p[1]
		graph[pre] = append(graph[pre], course) // pre → course 的边
		indegree[course]++                      // course 的入度 +1
	}

	// 入度为 0 的课程入队（可以直接上）
	queue := []int{}
	for i := 0; i < numCourses; i++ {
		if indegree[i] == 0 {
			queue = append(queue, i)
		}
	}

	finished := 0
	for len(queue) > 0 {
		course := queue[0]
		queue = queue[1:]
		finished++
		// 上完后，后续课程入度 -1
		for _, next := range graph[course] {
			indegree[next]--
			if indegree[next] == 0 {
				queue = append(queue, next)
			}
		}
	}
	return finished == numCourses // 全上完 = 无环
}
```

**判断依据**：有环时环上的课程入度永远不为 0，进不了队列，`finished < numCourses`。

## 二、多维 DP 篇

### LC62 不同路径 ⭐⭐

[LeetCode 62](https://leetcode.cn/problems/unique-paths/)：m×n 网格从左上到右下，只能向右/向下，多少条路径。

**二维 DP**：`dp[i][j]` = 到达 (i,j) 的路径数 = 上方 + 左方。

```go
func uniquePaths(m int, n int) int {
	dp := make([][]int, m)
	for i := range dp {
		dp[i] = make([]int, n)
		dp[i][0] = 1 // 第一列只有一条路径
	}
	for j := 0; j < n; j++ {
		dp[0][j] = 1 // 第一行只有一条路径
	}
	for i := 1; i < m; i++ {
		for j := 1; j < n; j++ {
			dp[i][j] = dp[i-1][j] + dp[i][j-1] // 从上方来 + 从左方来
		}
	}
	return dp[m-1][n-1]
}
```

### LC1143 最长公共子序列（LCS）⭐⭐⭐

[LeetCode 1143](https://leetcode.cn/problems/longest-common-subsequence/)：两字符串的最长公共子序列长度。**双序列 DP 的母题**。

**状态**：`dp[i][j]` = text1 前 i 个字符 与 text2 前 j 个字符的 LCS 长度。

```go
func longestCommonSubsequence(text1 string, text2 string) int {
	m, n := len(text1), len(text2)
	dp := make([][]int, m+1)
	for i := range dp {
		dp[i] = make([]int, n+1)
	}
	for i := 1; i <= m; i++ {
		for j := 1; j <= n; j++ {
			if text1[i-1] == text2[j-1] {
				dp[i][j] = dp[i-1][j-1] + 1 // 字符匹配，LCS +1
			} else {
				// 不匹配：舍弃其中一个字符，取较大（注意不 +1！）
				dp[i][j] = max(dp[i-1][j], dp[i][j-1])
			}
		}
	}
	return dp[m][n]
}
```

> ⚠️ **易错点**：不匹配时 `max(dp[i-1][j], dp[i][j-1])` **不能 +1**。因为当前两字符不相等，对 LCS 没有贡献，只能继承之前的最大值。代码仓原版这里多了个 +1，是笔误。

### LC72 编辑距离 ⭐⭐⭐

[LeetCode 72](https://leetcode.cn/problems/edit-distance/)：word1 变 word2 最少需要几次插入/删除/替换。**双序列 DP 最难**。

**状态**：`dp[i][j]` = word1 前 i 字符 → word2 前 j 字符的最少操作数。

```go
func minDistance(word1 string, word2 string) int {
	m, n := len(word1), len(word2)
	dp := make([][]int, m+1)
	for i := 0; i <= m; i++ {
		dp[i] = make([]int, n+1)
		dp[i][0] = i // word2 为空：全删，i 次
	}
	for j := 0; j <= n; j++ {
		dp[0][j] = j // word1 为空：全插，j 次
	}
	for i := 1; i <= m; i++ {
		for j := 1; j <= n; j++ {
			if word1[i-1] == word2[j-1] {
				dp[i][j] = dp[i-1][j-1] // 相等，不用操作
			} else {
				dp[i][j] = min(
					dp[i-1][j-1], // 替换
					min(dp[i-1][j], // 删除
						dp[i][j-1]), // 插入
				) + 1
			}
		}
	}
	return dp[m][n]
}
```

**三种操作的对应关系**：
- 替换 `word1[i-1]` → `dp[i-1][j-1] + 1`
- 删除 `word1[i-1]` → `dp[i-1][j] + 1`
- 插入 `word2[j-1]` → `dp[i][j-1] + 1`

**双序列 DP 通用套路**：`dp[i][j]` 表示「A 前 i 个 与 B 前 j 个」的某种最优值，根据最后一个字符的关系转移。LCS、编辑距离、正则匹配都是这个家族。

## 三、技巧篇

### LC136 只出现一次的数字（位运算）⭐

[LeetCode 136](https://leetcode.cn/problems/single-number/)：数组里只有出现一次的数，其余都出现两次。O(n) 时间 O(1) 空间。

**思路**：**异或** —— 相同数异或为 0，0 异或任何数不变。全部异或一遍，剩下的就是落单的那个。

```go
func singleNumber(nums []int) int {
	res := 0
	for _, v := range nums {
		res ^= v // a^a=0，成对的都抵消
	}
	return res
}
```

**异或的三大性质**：`a^a=0`、`a^0=a`、满足交换律结合律（顺序无关）。

### LC169 多数元素（摩尔投票）⭐⭐

[LeetCode 169](https://leetcode.cn/problems/majority-element/)：找出现次数超过 ⌊n/2⌋ 的元素。

**思路**：**摩尔投票** —— 「同则加、异则减」，多数派一定能笑到最后。

```go
func majorityElement(nums []int) int {
	candidate, count := 0, 0
	for _, v := range nums {
		if count == 0 {
			candidate = v // 换候选人
		}
		if v == candidate {
			count++
		} else {
			count-- // 不同就抵消
		}
	}
	return candidate
}
```

**直觉**：多数派超过一半，它和所有「反对派」一一抵消后，必然还有剩余。

### LC75 颜色分类（三指针）⭐⭐

[LeetCode 75](https://leetcode.cn/problems/sort-colors/)：只有 0/1/2 三种值，原地排序（荷兰国旗问题）。

**思路**：三个指针把数组分成「0 区 | 1 区 | 未处理 | 2 区」。

```go
func sortColors(nums []int) {
	p0, p2 := 0, len(nums)-1 // p0: 0区右边界, p2: 2区左边界
	cur := 0
	for cur <= p2 {
		if nums[cur] == 0 {
			nums[cur], nums[p0] = nums[p0], nums[cur]
			p0++
			cur++
		} else if nums[cur] == 2 {
			nums[cur], nums[p2] = nums[p2], nums[cur]
			p2--
			// 注意：cur 不动！换过来的可能是 0，要重新检查
		} else {
			cur++
		}
	}
}
```

**易错点**：遇到 2 交换后 `cur` **不能前进**，因为从 p2 换过来的值还没检查过。遇到 0 则可以前进（p0 左侧一定是已处理的 1 或 0）。

### LC31 下一个排列 ⭐⭐

[LeetCode 31](https://leetcode.cn/problems/next-permutation/)：求字典序的下一个排列，没有则升序重排。

**思路**（三步）：
1. 从右往左找第一个「降序点」`nums[i] < nums[i+1]`
2. 从右往左找第一个比 nums[i] 大的数，交换
3. 反转 i 之后的部分（变成最小排列）

```go
func nextPermutation(nums []int) {
	n := len(nums)
	// 1. 找降序点
	i := n - 2
	for i >= 0 && nums[i] >= nums[i+1] {
		i--
	}
	if i >= 0 {
		// 2. 找比 nums[i] 大的最右边的数，交换
		j := n - 1
		for nums[j] <= nums[i] {
			j--
		}
		nums[i], nums[j] = nums[j], nums[i]
	}
	// 3. 反转 i 之后（此时是降序，反转成升序 = 最小）
	for l, r := i+1, n-1; l < r; l, r = l+1, r-1 {
		nums[l], nums[r] = nums[r], nums[l]
	}
}
```

**直觉**：要让排列「刚好大一点」，就得从**最靠右能变大的位置**动手，且变动后后缀要最小。

## 四、Hot100 全系列总结

至此 Hot100 全部 17 个专题整理完毕。回顾整个知识地图：

| 类别 | 专题 | 核心武器 |
|------|------|---------|
| 数组字符串 | 哈希/滑窗/前缀和/双指针 | 空间换时间、窗口伸缩 |
| 链表 | 虚拟头节点/反转/快慢指针 | 指针操作规范 |
| 树 | 递归三要素/遍历框架 | 相信递归、后序汇总 |
| 回溯 | 排列 used、组合 start | 选择-递归-撤销 |
| DP | 状态定义/背包/双序列 | dp[i] 含义优先 |
| 栈堆 | 单调栈/单调队列/双堆 | 维护单调性 |
| 图论 | Flood Fill/BFS/拓扑排序 | 建图 + 遍历 |
| 技巧 | 位运算/摩尔投票/三指针 | 利用数学性质 |

## 参考

1. [GoDailycode 图论/DP/技巧源码](https://github.com/honlu/GoDailycode)
2. [代码随想录](https://www.programmercarl.com/)
