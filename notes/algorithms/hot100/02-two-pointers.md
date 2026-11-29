---
title: Hot100 双指针专题
date: 2026-11-29
category: Algorithms
tags: [算法, Hot100, 双指针, Go]
summary: 双指针题型精讲：对撞/快慢/滑动三类模板，移动零、盛水容器、三数之和、接雨水四道代表题的 Go 实现与易错点。
---

# Hot100 双指针专题

> 🎯 **题型识别信号**：什么时候该想到双指针？
> - 数组**原地操作**（不允许额外空间）
> - 需要在**有序数组**里找配对/组合
> - 问题有「两端向中间收敛」或「一快一慢扫描」的结构

代码仓：[GoDailycode/problems/hot100/2_doublepoint](https://github.com/honlu/GoDailycode)

## 一、双指针的三种模式

```text
1. 对撞指针（两端向中间）
   left →        ← right
   适用：有序数组找和、盛水容器、接雨水

2. 快慢指针（同向不同速）
   slow →  fast → →
   适用：原地删除/移动、链表判环、找中点

3. 分离指针（两个数组各一个）
   nums1: i →
   nums2: j →
   适用：合并有序数组、求交集
```

**核心思想**：用指针的移动**代替嵌套循环**，把 O(n²) 暴力枚举降到 O(n)。

## 二、LC283 移动零（快慢指针）⭐

[LeetCode 283](https://leetcode.cn/problems/move-zeroes/)：把数组中的 0 移到末尾，**保持非零元素的相对顺序**，原地操作。

```text
输入: [0, 1, 0, 3, 12]
输出: [1, 3, 12, 0, 0]
```

### 思路

**快慢指针**：快指针 `j` 扫描所有元素，遇到非零就「搬运」到慢指针 `i` 的位置。`i` 始终指向下一个该放非零的槽位。

```go
func moveZeroes(nums []int) {
	slow := 0 // 指向下一个非零元素该放的位置
	for fast := 0; fast < len(nums); fast++ {
		if nums[fast] != 0 {
			// 把非零元素搬到 slow 位置（同位置时交换无影响）
			nums[slow], nums[fast] = nums[fast], nums[slow]
			slow++
		}
	}
}
```

**复杂度**：时间 O(n)、空间 O(1)。

**为什么相对顺序不变**：fast 从左到右扫描，非零元素按原顺序被搬到前面，顺序天然保持。

> 💡 **代码仓里的原版思路**：用 i 找零、j 找非零然后交换，逻辑等价但边界判断多。这个快慢指针版本更简洁，也是「LC27 移除元素」「LC26 删除有序数组重复项」的通用模板 —— **「保留符合条件的元素」类原地删除题都能套**。

## 三、LC11 盛最多水的容器（对撞指针）⭐⭐

[LeetCode 11](https://leetcode.cn/problems/container-with-most-water/)：数组每个值是柱子高度，选两根柱子围成容器，求最大盛水量。

### 思路

水量 = `min(左柱, 右柱) × 宽度`。从两端开始，**每次移动较矮的那根**。

**为什么移动矮的**（贪心正确性）：
- 如果移动高的那根：宽度变小，高度上限还是矮柱 → 水量只会变小，不可能更优
- 移动矮的那根：宽度变小，但**有可能**遇到更高的柱子，弥补宽度损失

```go
func maxArea(height []int) int {
	left, right := 0, len(height)-1
	res := 0
	for left < right {
		h := min(height[left], height[right])
		res = max(res, h*(right-left))
		// 贪心：只移动矮的一边
		if height[left] < height[right] {
			left++
		} else {
			right--
		}
	}
	return res
}
```

**复杂度**：时间 O(n)、空间 O(1)。

**易错点**：别想着「枚举所有配对取最大」的 O(n²) 暴力。对撞指针能一次扫描出答案，关键是理解「移动矮柱不丢失最优解」的贪心证明。

## 四、LC15 三数之和（排序 + 对撞）⭐⭐⭐

[LeetCode 15](https://leetcode.cn/problems/3sum/)：找出数组中所有和为 0 且不重复的三元组。**去重是本题真正的难点**。

### 思路

1. **先排序**：有序才能用对撞指针，也方便去重
2. 固定第一个数 `nums[i]`，问题退化为「在剩余部分找两数之和 = -nums[i]」（2Sum）
3. 2Sum 用对撞指针，和小则左移、和大则右移

```go
func threeSum(nums []int) [][]int {
	sort.Ints(nums) // 排序是去重和双指针的前提
	var res [][]int

	for i := 0; i < len(nums)-2; i++ {
		if nums[i] > 0 {
			break // 最小的数都大于 0，后面不可能凑出 0
		}
		// 去重 1：第一个数跳过重复（和前一个比，不是和后一个！）
		if i > 0 && nums[i] == nums[i-1] {
			continue
		}
		res = append(res, twoSum(nums[i+1:], -nums[i])...)
	}
	return res
}

// 在有序切片中找两数之和为 target 的所有不重复组合
func twoSum(arr []int, target int) [][]int {
	left, right := 0, len(arr)-1
	var res [][]int
	for left < right {
		a, b := arr[left], arr[right]
		sum := a + b
		if sum == target {
			res = append(res, []int{a, b, -target})
			// 去重 2：找到答案后，双指针都要跳过重复值
			for left < right && arr[left] == a {
				left++
			}
			for left < right && arr[right] == b {
				right--
			}
		} else if sum > target {
			right--
		} else {
			left++
		}
	}
	return res
}
```

**复杂度**：时间 O(n²)（外层 O(n) × 双指针 O(n)）、空间 O(log n)（排序栈）。

**三个去重细节**（面试必追问）：
1. 第一个数去重用 `nums[i] == nums[i-1]`（和前一个比）。如果写成和后一个比 `nums[i] == nums[i+1]`，会把 `[-1,-1,2]` 这种合法答案误删
2. 找到答案后，**left 和 right 都要**跳过重复，否则结果里会出现重复三元组
3. 去重的 `for` 循环同时承担了「移动指针」的职责，不会再死循环

## 五、LC42 接雨水（对撞指针 + 动态记录最值）⭐⭐⭐

[LeetCode 42](https://leetcode.cn/problems/trapping-rain-water/)：柱子围成的凹槽能接多少雨水。**Hot100 里最难的双指针题**。

### 思路

每个位置能接的水 = `min(左边最高柱, 右边最高柱) - 当前高度`。

暴力：每个位置向两边扫最高柱，O(n²)。
优化：对撞指针，用 `leftMax` / `rightMax` 边扫边记录两侧最高值。

**关键洞察**：
- 当 `height[left] < height[right]` 时，**左边的 `leftMax` 一定小于右边的 `rightMax`**（因为 right 那边至少有个 height[right] 更高）
- 此时 left 位置的接水量只由 `leftMax` 决定 → `ans += leftMax - height[left]`，然后左移
- 对称地处理 right

```go
func trap(height []int) int {
	left, right := 0, len(height)-1
	leftMax, rightMax := 0, 0
	ans := 0

	for left < right {
		leftMax = max(leftMax, height[left])
		rightMax = max(rightMax, height[right])

		if height[left] < height[right] {
			// 右侧必有更高的柱子挡水，左位置的接水量由 leftMax 决定
			ans += leftMax - height[left]
			left++
		} else {
			ans += rightMax - height[right]
			right--
		}
	}
	return ans
}
```

**复杂度**：时间 O(n)、空间 O(1)。

> 💡 代码仓笔记原话：「双指针理解有一点抽象，需要好好想和看梳理关系」—— 确实。这题建议配合画图理解「为什么 height[left] < height[right] 时左边的水位就确定了」。

**其他解法对比**（面试可能追问）：

| 方法 | 时间 | 空间 | 说明 |
|------|------|------|------|
| 暴力逐位置 | O(n²) | O(1) | 不可接受 |
| 预处理左右最值数组 | O(n) | O(n) | 最好理解，先想这个 |
| **双指针** | O(n) | O(1) | 最优 ✅ |
| 单调栈 | O(n) | O(n) | 按层计算，另一种视角 |

## 六、专题总结

| 题目 | 模式 | 核心技巧 | 难度 |
|------|------|---------|------|
| LC283 移动零 | 快慢 | slow 指向下一个有效槽位 | ⭐ |
| LC11 盛水容器 | 对撞 | 贪心：只移动矮的一边 | ⭐⭐ |
| LC15 三数之和 | 排序+对撞 | 三处去重细节 | ⭐⭐⭐ |
| LC42 接雨水 | 对撞 | 动态记录两侧最值 | ⭐⭐⭐ |

**通用做题流程**：
1. 看到「有序数组找配对」→ 对撞指针
2. 看到「原地删除/保留元素」→ 快慢指针
3. 需要先排序才能用双指针的，先 sort（排序的 O(n log n) 通常可接受）
4. 涉及「不重复」要求的，重点设计去重逻辑（三数之和是模板）

## 练习清单

- [LC283 移动零](https://leetcode.cn/problems/move-zeroes/) — 入门
- [LC11 盛最多水的容器](https://leetcode.cn/problems/container-with-most-water/) — 对撞贪心
- [LC15 三数之和](https://leetcode.cn/problems/3sum/) — 去重细节
- [LC42 接雨水](https://leetcode.cn/problems/trapping-rain-water/) — 综合难度
- 延伸：[LC16 最接近的三数之和](https://leetcode.cn/problems/3sum-closest/)、[LC18 四数之和](https://leetcode.cn/problems/4sum/)（三数之和变种）

## 参考

1. [GoDailycode 双指针源码](https://github.com/honlu/GoDailycode)
2. [代码随想录·双指针专题](https://www.programmercarl.com/)
