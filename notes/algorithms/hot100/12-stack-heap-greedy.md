---
title: Hot100 栈、堆与贪心专题
date: 2026-11-29
category: Algorithms
tags: [算法, Hot100, 单调栈, 堆, 贪心, Go]
summary: 单调栈、堆（优先队列）、贪心三大技巧：有效括号/每日温度/柱状图矩形/第K大/数据流中位数/买卖股票/跳跃游戏等 9 题精讲。
---

# Hot100 栈、堆与贪心专题

> 🎯 三个「套路感」最强的技巧：**单调栈**（找下一个更大元素）、**堆**（动态维护最值）、**贪心**（每步选局部最优）。它们的模板性极强，学会识别题型就是送分。

代码仓：[GoDailycode/problems/hot100](https://github.com/honlu/GoDailycode)

## 一、栈篇

### LC20 有效的括号（栈的入门）⭐

[LeetCode 20](https://leetcode.cn/problems/valid-parentheses/)：判断括号字符串是否合法匹配。

**思路**：左括号入栈，右括号看栈顶是否匹配 —— 匹配则弹出，不匹配则非法。

```go
func isValid(s string) bool {
	stack := []byte{}
	pairs := map[byte]byte{')': '(', ']': '[', '}': '{'}
	for i := range s {
		c := s[i]
		if c == '(' || c == '[' || c == '{' {
			stack = append(stack, c) // 左括号入栈
		} else {
			// 右括号：栈空或不匹配都非法
			if len(stack) == 0 || stack[len(stack)-1] != pairs[c] {
				return false
			}
			stack = stack[:len(stack)-1] // 匹配，弹出
		}
	}
	return len(stack) == 0 // 最后栈必须空（无多余左括号）
}
```

**三个易错点**：栈空时遇到右括号、右括号类型不匹配、结尾栈非空。

### 单调栈：下一个更大元素类问题

**识别信号**：「每个元素**右边第一个比它大/小**的元素」→ 单调栈。

**核心**：栈内保持**单调性**，遇到破坏单调性的新元素时，栈顶元素的「答案」就确定了。

### LC739 每日温度（单调递减栈）⭐⭐

[LeetCode 739](https://leetcode.cn/problems/daily-temperatures/)：每天还要等几天才有更高温度。

**思路**：栈存**下标**，保持温度单调递减。遇到更高温度，栈顶那些「等待升温」的天数就确定答案了。

```go
func dailyTemperatures(temperatures []int) []int {
	answer := make([]int, len(temperatures)) // 默认 0（没有更高温度的天数）
	stack := []int{}                          // 存下标，对应温度单调递减

	for i, t := range temperatures {
		// 当前温度 > 栈顶温度 → 栈顶那天等到了升温
		for len(stack) > 0 && temperatures[stack[len(stack)-1]] < t {
			idx := stack[len(stack)-1]
			stack = stack[:len(stack)-1]
			answer[idx] = i - idx // 等待天数
		}
		stack = append(stack, i)
	}
	return answer // 栈里剩的没人管，就是 answer 默认的 0
}
```

**为什么对**：每个下标只入栈出栈一次 → O(n)。比暴力 O(n²) 优得多。

### LC84 柱状图中最大的矩形（单调递增栈）⭐⭐⭐

[LeetCode 84](https://leetcode.cn/problems/largest-rectangle-in-histogram/)：柱状图里能框出的最大矩形面积。**单调栈最难应用**。

**思路**：以每根柱子为高，向左右延伸到「比它矮」的边界。用单调递增栈，遇到更矮柱子时确定栈顶柱子的右边界。

```go
func largestRectangleArea(heights []int) int {
	// 末尾加 0 高度哨兵，保证最后栈能清空
	heights = append(heights, 0)
	stack := []int{-1} // 左边界哨兵
	res := 0

	for i, h := range heights {
		// 当前柱子更矮 → 栈顶柱子的右边界确定为 i
		for len(stack) > 1 && heights[stack[len(stack)-1]] > h {
			top := stack[len(stack)-1]
			stack = stack[:len(stack)-1]
			left := stack[len(stack)-1]        // 弹出后的新栈顶 = 左边界
			width := i - left - 1              // 矩形宽
			res = max(res, width*heights[top]) // 以 top 为高的面积
		}
		stack = append(stack, i)
	}
	return res
}
```

**两个哨兵的智慧**：
- `stack = [-1]` 开头：左边界统一处理，不用特判「栈空」
- 末尾补 `0`：强制所有柱子出栈结算，不用收尾循环

## 二、堆（优先队列）篇

**识别信号**：「动态数据流里反复取最值」「第 K 大/前 K 个」→ 堆。

**Go 里没有现成堆**，用 `container/heap` 需实现接口，或记住「**小顶堆存 K 个最大**」这个反直觉技巧。

### LC215 数组中第 K 个最大元素 ⭐⭐

[LeetCode 215](https://leetcode.cn/problems/kth-largest-element-in-an-array/)：

**最优思路**：维护一个**大小为 k 的小顶堆**，堆顶就是第 K 大。遍历数组，比堆顶大就替换并调整。

```go
import "container/heap"

// 小顶堆实现 container/heap 接口
type MinHeap []int

func (h MinHeap) Len() int           { return len(h) }
func (h MinHeap) Less(i, j int) bool { return h[i] < h[j] } // 小顶
func (h MinHeap) Swap(i, j int)      { h[i], h[j] = h[j], h[i] }
func (h *MinHeap) Push(x any)        { *h = append(*h, x.(int)) }
func (h *MinHeap) Pop() any {
	old := *h
	x := old[len(old)-1]
	*h = old[:len(old)-1]
	return x
}

func findKthLargest(nums []int, k int) int {
	h := &MinHeap{}
	heap.Init(h)
	for _, v := range nums {
		heap.Push(h, v)
		if h.Len() > k {
			heap.Pop(h) // 弹出最小，保持堆里是最大的 k 个
		}
	}
	return (*h)[0] // 堆顶 = 第 K 大
}
```

**为什么是小顶堆**：堆里只留 K 个最大元素，堆顶是这 K 个里最小的 = 全局第 K 大。复杂度 O(n log k)，优于全排序 O(n log n)。

### LC295 数据流的中位数（双堆）⭐⭐⭐

[LeetCode 295](https://leetcode.cn/problems/find-median-from-data-stream/)：数据流不断加数，随时求中位数。

**思路**：**两个堆把数据分成两半**：
- 大顶堆 `left`：存较小的一半（堆顶是左半最大）
- 小顶堆 `right`：存较大的一半（堆顶是右半最小）
- 中位数 = 两堆顶的均值 或 多一个元素那堆的堆顶

```go
type MedianFinder struct {
	left  *MaxHeap // 较小一半，大顶堆
	right *MinHeap // 较大一半，小顶堆
}

func (mf *MedianFinder) AddNum(num int) {
	// 先放大顶堆，再把大顶堆顶挪给小顶堆（保证有序划分）
	heap.Push(mf.left, num)
	heap.Push(mf.right, heap.Pop(mf.left))
	// 平衡：保持 left 比 right 多 0 或 1 个
	if mf.right.Len() > mf.left.Len() {
		heap.Push(mf.left, heap.Pop(mf.right))
	}
}

func (mf *MedianFinder) FindMedian() float64 {
	if mf.left.Len() > mf.right.Len() {
		return float64((*mf.left)[0]) // 奇数个：左堆顶
	}
	return float64((*mf.left)[0]+(*mf.right)[0]) / 2 // 偶数个：两堆顶均值
}
```

**双堆的精髓**：中位数只和「中间那一两个数」有关，两个堆正好把中间数顶到堆顶。

## 三、贪心篇

**识别信号**：问题能拆成「每步做当前最优选择，且不会导致后面更差」。**贪心的难点是证明正确性**，面试写出代码后要能说清「为什么局部最优 = 全局最优」。

### LC121 买卖股票的最佳时机 ⭐

[LeetCode 121](https://leetcode.cn/problems/best-time-to-buy-and-sell-stock/)：只能买卖一次，求最大利润。

**思路**：遍历中记录「历史最低价」，每天算「若今天卖出的利润」取最大。

```go
func maxProfit(prices []int) int {
	minPrice := prices[0] // 到目前为止的最低买入价
	maxProfit := 0
	for _, p := range prices[1:] {
		if p < minPrice {
			minPrice = p // 更新最低买入点
		} else if p-minPrice > maxProfit {
			maxProfit = p - minPrice // 今天卖出的利润
		}
	}
	return maxProfit
}
```

**贪心正确性**：每天的最优卖出决策只依赖「之前的最低价」，而最低价一定在历史中出现，所以一次遍历就够。

### LC55 跳跃游戏 ⭐⭐

[LeetCode 55](https://leetcode.cn/problems/jump-game/)：每格最多跳 nums[i] 步，能否跳到最后一格。

**思路**：维护「**当前能到达的最远下标** maxReach」，遍历能覆盖的范围，不断更新它。

```go
func canJump(nums []int) bool {
	maxReach := 0 // 能到达的最远位置
	for i, jump := range nums {
		if i > maxReach {
			return false // 当前位置都到不了，失败
		}
		maxReach = max(maxReach, i+jump) // 更新最远可达
		if maxReach >= len(nums)-1 {
			return true // 已能到终点
		}
	}
	return true
}
```

**关键判断 `i > maxReach`**：当前下标超出可达范围，说明有「断层」，永远到不了后面。

### LC763 划分字母区间 ⭐⭐

[LeetCode 763](https://leetcode.cn/problems/partition-labels/)：把字符串分成尽量多的片段，同一字母只出现在一个片段。

**思路**：先记录**每个字母最后出现的下标**。遍历时维护「当前片段必须延伸到的最远位置 end」，到达 end 就可以切一刀。

```go
func partitionLabels(s string) []int {
	last := make(map[byte]int)
	for i := range s {
		last[s[i]] = i // 每个字母的最后位置
	}
	var ans []int
	start, end := 0, 0
	for i := range s {
		end = max(end, last[s[i]]) // 当前片段至少要延伸到这
		if i == end {
			ans = append(ans, end-start+1) // 可以切分
			start = i + 1
		}
	}
	return ans
}
```

**贪心正确性**：片段要保证字母不跨段，就必须延伸到「段内字母的最远出现位置」。每次到达这个最远位置就切，片段数最多。

## 四、专题总结

| 技巧 | 识别信号 | 代表题 | 模板要点 |
|------|---------|--------|---------|
| 栈（括号匹配） | 配对/嵌套结构 | LC20 | 左入右出配栈顶 |
| **单调栈** | 下一个更大/小元素 | LC739/84 | 栈存下标保持单调，出栈时定答案 |
| **堆** | 第K大/动态最值 | LC215 | 小顶堆存 K 个最大 |
| 双堆 | 数据流中位数 | LC295 | 大顶存左半、小顶存右半 |
| **贪心** | 局部最优推全局 | LC121/55/763 | 记录最值/最远可达/最后位置 |

**单调栈 vs 单调队列**（易混）：
- 单调栈：找「下一个更大元素」，从右往左或左往右扫，如每日温度
- 单调队列：找「滑动窗口最值」，窗口平移，如 LC239（见数组字符串篇）

## 参考

1. [GoDailycode 栈/堆/贪心灵码](https://github.com/honlu/GoDailycode)
2. [代码随想录·单调栈专题](https://www.programmercarl.com/)
3. [labuladong 贪心框架](/notes/algorithms/labuladong/)（本站配套）
