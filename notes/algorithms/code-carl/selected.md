---
title: 代码随想录精选专题
date: 2026-11-29
category: Algorithms
tags: [算法, 代码随想录, 双指针, 链表, Go]
summary: 代码随想录二刷精华：与 Hot100 不重叠的经典题，含虚拟头节点两种写法对比、有序数组平方、长度最小子数组、哈希设计题。
---

# 代码随想录精选专题

> 🎯 代码随想录和 Hot100 有部分重叠（两数之和、三数之和、反转链表等已在 Hot100 篇讲过）。**这篇只选不重叠的经典题**，重点是二刷时沉淀的「题型心得」。
>
> 代码仓：[GoDailycode/problems/code_carl](https://github.com/honlu/GoDailycode)

## 一、数组篇

### LC977 有序数组的平方（对撞指针的妙用）⭐

[LeetCode 977](https://leetcode.cn/problems/squares-of-a-sorted-array/)：非递减有序数组（含负数），平方后仍有序输出。

**关键观察**：数组有序但含负数，**平方后最大值一定在两端**（负得最多的或正得最多的），中间反而小。

**思路**：对撞指针，每次取两端平方较大的，从后往前填结果。

```go
func sortedSquares(nums []int) []int {
	n := len(nums)
	res := make([]int, n)
	left, right := 0, n-1
	pos := n - 1 // 从结果末尾开始填（最大的先填）

	for left <= right {
		lSq := nums[left] * nums[left]
		rSq := nums[right] * nums[right]
		if lSq > rSq {
			res[pos] = lSq
			left++
		} else {
			res[pos] = rSq
			right--
		}
		pos--
	}
	return res
}
```

**为什么从后往前填**：每次选出的是当前最大值，放末尾，逐步向前。O(n) 一趟搞定，避免「平方后再排序」的 O(n log n)。

> 💡 二刷心得：对撞指针不只是「找配对」，还能「按某种顺序构造结果」。这题是构造型的典型。

### LC209 长度最小的子数组（滑动窗口）⭐⭐

[LeetCode 209](https://leetcode.cn/problems/minimum-size-subarray-sum/)：**正整数**数组，找和 ≥ target 的最短连续子数组长度。

**思路**：滑动窗口 —— 右扩累加，和够了就左缩找最短。**正整数是滑窗成立的前提**（和单调递增）。

```go
func minSubArrayLen(target int, nums []int) int {
	n := len(nums)
	left, sum := 0, 0
	minLen := n + 1 // 初始化为不可能的大值

	for right := 0; right < n; right++ {
		sum += nums[right] // 右扩
		// 和已达标，尝试左缩找更短
		for sum >= target {
			minLen = min(minLen, right-left+1)
			sum -= nums[left] // 左缩
			left++
		}
	}
	if minLen == n+1 {
		return 0 // 没找到
	}
	return minLen
}
```

**关键细节**：内层收缩用 `for` 而不是 `if` —— 要**一直缩到不达标**，才能保证当前 right 下得到的是最短窗口。用 if 只缩一次会漏掉更优解。

> 💡 代码仓笔记原话：「for 循环关键，若使用 if 就不能一直更新最佳滑动窗口」。这是滑窗求「最短」和求「最长」的写法差异点。

### LC59 螺旋矩阵 II（构造版）⭐⭐

[LeetCode 59](https://leetcode.cn/problems/spiral-matrix-ii/)：生成 n×n 的螺旋矩阵，填入 1 到 n²。

**思路**：和螺旋遍历（LC54）对称 —— 用四边界一圈圈填数。

```go
func generateMatrix(n int) [][]int {
	matrix := make([][]int, n)
	for i := range matrix {
		matrix[i] = make([]int, n)
	}
	top, bottom, left, right := 0, n-1, 0, n-1
	num := 1

	for top <= bottom && left <= right {
		for j := left; j <= right; j++ { matrix[top][j] = num; num++ }
		top++
		for i := top; i <= bottom; i++ { matrix[i][right] = num; num++ }
		right--
		if top <= bottom {
			for j := right; j >= left; j-- { matrix[bottom][j] = num; num++ }
			bottom--
		}
		if left <= right {
			for i := bottom; i >= top; i-- { matrix[i][left] = num; num++ }
			left++
		}
	}
	return matrix
}
```

**循环不变量**：每一圈都遵循「左闭右开」或「左闭右闭」的统一约定，是螺旋题不乱的关键。

## 二、链表篇（虚拟头节点的完整对比）

你的二刷重点：**「链表的两种操作方式：直接在原链表操作 vs 虚拟头节点（重要）」**。用 LC203 完整对比。

### LC203 移除链表元素 ⭐

[LeetCode 203](https://leetcode.cn/problems/remove-linked-list-elements/)：删除链表中所有值等于 val 的节点。

**写法一：直接操作原链表**（要单独处理头节点）

```go
func removeElements(head *ListNode, val int) *ListNode {
	// 先处理头节点（可能要连续删多个）
	for head != nil && head.Val == val {
		head = head.Next
	}
	// 再处理非头节点
	cur := head
	for cur != nil && cur.Next != nil {
		if cur.Next.Val == val {
			cur.Next = cur.Next.Next // 删除后继
		} else {
			cur = cur.Next
		}
	}
	return head
}
```

**写法二：虚拟头节点**（统一处理，推荐）

```go
func removeElements(head *ListNode, val int) *ListNode {
	dummy := &ListNode{Next: head} // 虚拟头，把头节点变成「普通节点」
	cur := dummy
	for cur.Next != nil {
		if cur.Next.Val == val {
			cur.Next = cur.Next.Next // 删除逻辑统一
		} else {
			cur = cur.Next
		}
	}
	return dummy.Next
}
```

**对比结论**：
- 写法一：头节点要单独循环处理，代码重复
- 写法二：dummy 让头节点也有「前驱」，删除逻辑完全统一，**代码量少、不易错**
- **经验法则**：凡是「可能删除/修改头节点」的题，一律用 dummy

### LC24 两两交换链表中的节点 ⭐⭐

[LeetCode 24](https://leetcode.cn/problems/swap-nodes-in-pairs/)：相邻两个节点交换，不能改值只能改指针。

**思路**：dummy + 每组三个指针操作。

```go
func swapPairs(head *ListNode) *ListNode {
	dummy := &ListNode{Next: head}
	prev := dummy // 每组的前驱

	for prev.Next != nil && prev.Next.Next != nil {
		first := prev.Next       // 组内第一个
		second := prev.Next.Next // 组内第二个

		// 三步交换（顺序不能乱）
		prev.Next = second       // 前驱指向 second
		first.Next = second.Next // first 接到 second 后面
		second.Next = first      // second 指向 first（完成交换）

		prev = first // 下一组的前驱是交换后的 second 位置（即原 first）
	}
	return dummy.Next
}
```

**指针操作口诀**：先接前驱 → 再接后继 → 最后互指。画图一遍就懂，纯想容易乱。

## 三、哈希篇（不重叠的设计型题目）

### LC202 快乐数（哈希判循环）⭐

[LeetCode 202](https://leetcode.cn/problems/happy-number/)：反复把数替换成「各位数字平方和」，若能到 1 就是快乐数，否则会进入循环。

**思路**：用哈希集合记录出现过的数，重复出现说明进入循环（不是快乐数）。

```go
func isHappy(n int) bool {
	seen := make(map[int]bool)
	for n != 1 && !seen[n] {
		seen[n] = true
		n = digitSquareSum(n)
	}
	return n == 1 // 到 1 是快乐数；重复则退出循环返回 false
}

func digitSquareSum(n int) int {
	sum := 0
	for n > 0 {
		d := n % 10
		sum += d * d
		n /= 10
	}
	return sum
}
```

**为什么一定会循环或到 1**：数位平方和有上界（大数会迅速变小），有限状态内必然重复。**「判循环」类问题（快乐数、环形链表）都能用哈希集合或快慢指针**。

### LC349 两个数组的交集 ⭐

[LeetCode 349](https://leetcode.cn/problems/intersection-of-two-arrays/)：求交集，结果去重。

```go
func intersection(nums1 []int, nums2 []int) []int {
	set := make(map[int]bool)
	for _, v := range nums1 {
		set[v] = true // 第一个数组建集合
	}
	var res []int
	seen := make(map[int]bool) // 结果去重
	for _, v := range nums2 {
		if set[v] && !seen[v] {
			res = append(res, v)
			seen[v] = true
		}
	}
	return res
}
```

**注意点**：结果要求去重，所以要第二个 `seen` 集合，或者用一个 set 记录后从 set 删除已取的。

## 四、二刷心得汇总（真实笔记精华）

经过一刷二刷，这些是最值得记住的：

| 专题 | 核心心得 |
|------|---------|
| 数组 | 双指针不只是找配对，还能「构造结果」（977）；滑窗求最短用 for 收缩（209） |
| 链表 | **虚拟头节点**统一删除逻辑，是「重要」级的习惯 |
| 哈希 | key 存什么、value 存什么先想清楚；判循环用集合或快慢指针 |
| 字符串 | strings 包要熟；KMP 是硬骨头但考频不高 |
| 回溯/贪心/DP | **易忘三巨头**，建议每月重刷一次代表题保持手感 |

## 五、与 Hot100 的配合使用

```text
Hot100 篇          → 高频面试题，追求「覆盖 + 深度」
代码随想录精选篇   → 补充不重叠题，追求「题型广度 + 心得」
两者交集题        → 以 Hot100 篇为准（讲得更细）
```

**刷题路线**：Hot100 主线 → 用代码随想录补薄弱题型 → 定期回顾这篇的「心得表」。

## 参考

1. [GoDailycode code_carl 源码](https://github.com/honlu/GoDailycode)
2. [代码随想录](https://www.programmercarl.com/)
