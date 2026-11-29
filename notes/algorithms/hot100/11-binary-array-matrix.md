---
title: Hot100 二分查找与数组矩阵专题
date: 2026-11-29
category: Algorithms
tags: [算法, Hot100, 二分查找, 矩阵, Go]
summary: 二分查找的边界艺术、旋转数组系列、最大子数组和、除自身乘积、矩阵旋转与螺旋遍历等 10 题精讲。
---

# Hot100 二分查找与数组矩阵专题

> 🎯 **二分查找**是「会者 5 分钟、不会卡一下午」的典型 —— 难点全在边界。**数组矩阵**题则考验「找规律 + 边界控制」的基本功。

代码仓：[GoDailycode/problems/hot100](https://github.com/honlu/GoDailycode)

## 一、二分查找篇

### 二分为何总写错

二分逻辑简单，但**边界细节**决定成败：

```text
三个灵魂问题：
1. 区间是 [left, right] 闭区间 还是 [left, right) 左闭右开？
   → 决定循环条件是 <= 还是 <
2. mid 取到了，right = mid 还是 mid-1？left = mid 还是 mid+1？
   → 取决于「mid 是否还可能是答案」
3. 会不会死循环？
   → 当 left/right 更新不能缩小区间时就会
```

**建议**：固定用**左闭右开 `[left, right)`**，全站统一，减少心智负担。

### LC35 搜索插入位置（标准模板）⭐

[LeetCode 35](https://leetcode.cn/problems/search-insert-position/)：有序数组找 target，找不到返回该插入的位置。

```go
func searchInsert(nums []int, target int) int {
	left, right := 0, len(nums) // 左闭右开 [left, right)
	for left < right {
		mid := left + (right-left)/2 // 防溢出写法
		if nums[mid] == target {
			return mid
		} else if nums[mid] > target {
			right = mid // mid 已检查，右边界收缩到 mid（不含）
		} else {
			left = mid + 1 // mid 已检查，左边界跳过 mid
		}
	}
	return left // left 就是插入位置
}
```

**为什么返回 left**：循环结束时 left == right，且 left 左侧都 < target、右侧都 >= target，正好是要插入的位置。

### LC153 寻找旋转排序数组中的最小值 ⭐⭐

[LeetCode 153](https://leetcode.cn/problems/find-minimum-in-rotated-sorted-array/)：旋转数组如 `[4,5,6,7,0,1,2]`，找最小值。

**思路**：比较 `nums[mid]` 和 `nums[right]`，判断最小值在哪半边。

```go
func findMin(nums []int) int {
	left, right := 0, len(nums)-1
	for left < right {
		mid := left + (right-left)/2
		if nums[mid] < nums[right] {
			right = mid // 最小值在左半（含 mid），mid 可能是答案所以不 -1
		} else {
			left = mid + 1 // 最小值在右半，mid 不是答案
		}
	}
	return nums[left]
}
```

**关键判断**：`nums[mid] < nums[right]` 说明 mid 到 right 是**连续递增**的，最小值只可能在 mid 或其左边。这是「利用旋转数组的局部有序性」。

### LC33 搜索旋转排序数组 ⭐⭐

[LeetCode 33](https://leetcode.cn/problems/search-in-rotated-sorted-array/)：旋转数组里找 target 下标。

**思路**：每次二分，**至少有一半是有序的**。先判断哪半有序，再看 target 在不在有序那半的范围里。

```go
func search(nums []int, target int) int {
	left, right := 0, len(nums)-1
	for left <= right {
		mid := left + (right-left)/2
		if nums[mid] == target {
			return mid
		}
		if nums[left] <= nums[mid] { // 左半有序
			if nums[left] <= target && target < nums[mid] {
				right = mid - 1 // target 在左半
			} else {
				left = mid + 1
			}
		} else { // 右半有序
			if nums[mid] < target && target <= nums[right] {
				left = mid + 1 // target 在右半
			} else {
				right = mid - 1
			}
		}
	}
	return -1
}
```

**核心**：先定位「哪半有序」，再判断 target 是否落在有序区间的值域内，据此缩区间。

### LC34 查找元素的第一个和最后一个位置 ⭐⭐

[LeetCode 34](https://leetcode.cn/problems/find-first-and-last-position-of-element-in-sorted-array/)：找 target 的起止下标。

**思路**：写两个二分 —— 一个找**左边界**（第一个 >= target），一个找**右边界**（最后一个 <= target）。

```go
func searchRange(nums []int, target int) []int {
	left := lowerBound(nums, target) // 第一个 >= target
	// 不存在
	if left == len(nums) || nums[left] != target {
		return []int{-1, -1}
	}
	right := lowerBound(nums, target+1) - 1 // 第一个 > target 的前一个
	return []int{left, right}
}

// 第一个 >= target 的下标
func lowerBound(nums []int, target int) int {
	left, right := 0, len(nums)
	for left < right {
		mid := left + (right-left)/2
		if nums[mid] < target {
			left = mid + 1
		} else {
			right = mid // nums[mid] >= target，mid 可能是答案，保留
		}
	}
	return left
}
```

**`lowerBound` 是最通用的二分**：找「第一个满足条件的」，掌握它，左右边界问题都是调用两次的事。

> 💡 代码仓笔记提到「先找到某个元素再往前后遍历会超时」—— 对，那样最坏退化成 O(n)。正解就是两次二分。

## 二、普通数组篇

### LC53 最大子数组和（Kadane 算法）⭐⭐

[LeetCode 53](https://leetcode.cn/problems/maximum-subarray/)：连续子数组的最大和。

**DP 思路**：`dp[i]` = 以 nums[i] 结尾的最大子数组和。转移：前面的和为负就重新开始。

```go
func maxSubArray(nums []int) int {
	dp := nums[0] // 以当前元素结尾的最大和
	res := dp
	for i := 1; i < len(nums); i++ {
		dp = max(dp+nums[i], nums[i]) // 延续 or 重新开始
		res = max(res, dp)
	}
	return res
}
```

**直觉**：`dp+nums[i]` 是「接着前面的子数组」，`nums[i]` 是「从自己重新开始」。如果前面的和是负数，不如丢弃（dp+nums[i] < nums[i]）。

### LC238 除自身以外数组的乘积 ⭐⭐

[LeetCode 238](https://leetcode.cn/problems/product-of-array-except-self/)：不能用除法，O(n)。

**思路**：每个位置的结果 = **左边所有数的积 × 右边所有数的积**（前缀积 × 后缀积）。

```go
func productExceptSelf(nums []int) []int {
	n := len(nums)
	res := make([]int, n)

	// 先算前缀积：res[i] = nums[0..i-1] 的积
	res[0] = 1
	for i := 1; i < n; i++ {
		res[i] = res[i-1] * nums[i-1]
	}
	// 再乘后缀积：从右往左，用变量滚动
	suffix := 1
	for i := n - 1; i >= 0; i-- {
		res[i] *= suffix // 乘上右边的积
		suffix *= nums[i]
	}
	return res
}
```

**空间优化**：结果数组直接存前缀积，后缀积用一个变量滚动，省掉单独的后缀数组。

### LC56 合并区间 ⭐⭐

[LeetCode 56](https://leetcode.cn/problems/merge-intervals/)：合并所有重叠区间。

**思路**：按起点排序，遍历合并 —— 当前区间起点 <= 上一结果终点就合并。

```go
func merge(intervals [][]int) [][]int {
	sort.Slice(intervals, func(i, j int) bool {
		return intervals[i][0] < intervals[j][0] // 按起点排序
	})
	var res [][]int
	for _, cur := range intervals {
		if len(res) == 0 || cur[0] > res[len(res)-1][1] {
			res = append(res, cur) // 不重叠，新增
		} else {
			// 重叠，扩展终点
			res[len(res)-1][1] = max(res[len(res)-1][1], cur[1])
		}
	}
	return res
}
```

## 三、矩阵篇

### LC48 旋转图像 ⭐⭐

[LeetCode 48](https://leetcode.cn/problems/rotate-image/)：n×n 矩阵原地顺时针旋转 90°。

**思路**：**转置 + 每行翻转** = 顺时针 90°。不用额外空间。

```go
func rotate(matrix [][]int) {
	n := len(matrix)
	// 1. 转置：沿主对角线翻转
	for i := 0; i < n; i++ {
		for j := i + 1; j < n; j++ {
			matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]
		}
	}
	// 2. 每行左右翻转
	for i := 0; i < n; i++ {
		for j := 0; j < n/2; j++ {
			matrix[i][j], matrix[i][n-1-j] = matrix[i][n-1-j], matrix[i][j]
		}
	}
}
```

**记忆**：顺时针 = 转置后行翻转；逆时针 = 转置后列翻转。比一圈圈交换好记。

### LC54 螺旋矩阵 ⭐⭐

[LeetCode 54](https://leetcode.cn/problems/spiral-matrix/)：顺时针螺旋顺序输出所有元素。

**思路**：维护四个边界 `top/bottom/left/right`，一圈圈剥洋葱。

```go
func spiralOrder(matrix [][]int) []int {
	if len(matrix) == 0 {
		return nil
	}
	var res []int
	top, bottom := 0, len(matrix)-1
	left, right := 0, len(matrix[0])-1

	for top <= bottom && left <= right {
		for j := left; j <= right; j++ { // 上行左→右
			res = append(res, matrix[top][j])
		}
		top++
		for i := top; i <= bottom; i++ { // 右列上→下
			res = append(res, matrix[i][right])
		}
		right--
		if top <= bottom { // 防重复（单行情况）
			for j := right; j >= left; j-- { // 下行右→左
				res = append(res, matrix[bottom][j])
			}
			bottom--
		}
		if left <= right { // 防重复（单列情况）
			for i := bottom; i >= top; i-- { // 左列下→上
				res = append(res, matrix[i][left])
			}
			left++
		}
	}
	return res
}
```

**易错点**：剥到最后可能只剩一行或一列，后两个循环要加 `if` 判断，否则重复输出。

## 四、专题总结

| 技巧 | 核心 | 代表题 |
|------|------|--------|
| 二分模板 | 左闭右开 + lowerBound 通用化 | LC35/34 |
| 旋转数组 | 利用「一半有序」定位 | LC153/33 |
| 子数组最值 | Kadane：负和就重启 | LC53 |
| 前后缀分解 | 左积 × 右积 | LC238 |
| 区间合并 | 排序后贪心合并 | LC56 |
| 矩阵旋转 | 转置 + 翻转 | LC48 |
| 螺旋遍历 | 四边界剥洋葱 + 防重 | LC54 |

**二分的终极建议**：把 `lowerBound`（第一个 >= target）练熟，90% 的二分题都是它的变体。

## 参考

1. [GoDailycode 二分/数组/矩阵源码](https://github.com/honlu/GoDailycode)
2. [labuladong 二分搜索框架](/notes/algorithms/labuladong/binary-search.html)（本站配套）
