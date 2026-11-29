---
title: 十大排序算法（Go 实现）
date: 2026-11-29
category: Algorithms
tags: [算法, 排序, Go, 数据结构]
summary: 十大排序算法完整实现与对比：冒泡/选择/插入/希尔/归并/快排/堆排/计数/桶/基数，附复杂度分析与稳定性说明。
---

# 十大排序算法（Go 实现）

> 🎯 **这篇解决什么问题**：排序是算法的基础功，面试「手写快排/归并」是常客。这篇基于 [GoDailycode/datastruct/sort](https://github.com/honlu/GoDailycode) 的实现，每个算法讲清「核心思想 + 代码 + 复杂度 + 稳定性」。

## 一、总览对比表

| 算法 | 最好时间 | 平均时间 | 最坏时间 | 空间 | 稳定性 | 类别 |
|------|---------|---------|---------|------|--------|------|
| 冒泡排序 | O(n) | O(n²) | O(n²) | O(1) | 稳定 | 比较排序 |
| 选择排序 | O(n²) | O(n²) | O(n²) | O(1) | **不稳定** | 比较排序 |
| 插入排序 | O(n) | O(n²) | O(n²) | O(1) | 稳定 | 比较排序 |
| 希尔排序 | O(n log n) | O(n^1.3) | O(n²) | O(1) | 不稳定 | 比较排序 |
| 归并排序 | O(n log n) | O(n log n) | O(n log n) | O(n) | 稳定 | 比较排序·分治 |
| 快速排序 | O(n log n) | O(n log n) | O(n²) | O(log n) | 不稳定 | 比较排序·分治 |
| 堆排序 | O(n log n) | O(n log n) | O(n log n) | O(1) | 不稳定 | 比较排序 |
| 计数排序 | O(n+k) | O(n+k) | O(n+k) | O(k) | 稳定 | 非比较排序 |
| 桶排序 | O(n+k) | O(n+k) | O(n²) | O(n+k) | 稳定 | 非比较排序 |
| 基数排序 | O(n·k) | O(n·k) | O(n·k) | O(n+k) | 稳定 | 非比较排序 |

**记忆锚点**：
- 「快归堆」是工程三剑客 —— 平均 O(n log n)，面试必考
- 「计桶基」是非比较三兄弟 —— 利用数据分布特征突破比较排序 O(n log n) 下界
- 稳定性只有「冒泡、插入、归并、计数、桶、基数」是稳定的

## 二、冒泡排序

**思想**：相邻元素两两比较，大的「冒泡」到末尾。每轮把当前最大值推到位。

```go
func BubbleSort(nums []int) []int {
	for i := 0; i < len(nums); i++ {
		// 每轮结束后，末尾 i 个已有序，所以内层到 len-1-i
		for j := 0; j < len(nums)-1-i; j++ {
			if nums[j] > nums[j+1] {
				nums[j], nums[j+1] = nums[j+1], nums[j]
			}
		}
	}
	return nums
}
```

**优化**：加 `swapped` 标志，一轮无交换说明已有序，提前退出（这就是最好 O(n) 的来源）。

## 三、选择排序

**思想**：分「有序区 / 无序区」，每轮从无序区选最小值，放到有序区末尾。**比较次数多、交换次数少**。

```go
func selectionSort(arr []int) []int {
	for i := 0; i < len(arr)-1; i++ {
		minIdx := i // 无序区最小值索引
		for j := i + 1; j < len(arr); j++ {
			if arr[j] < arr[minIdx] {
				minIdx = j
			}
		}
		arr[i], arr[minIdx] = arr[minIdx], arr[i]
	}
	return arr
}
```

**为什么不稳定**：`a = b > c` 且顺序为 a, b, c 时，第一轮 c 会和 a 交换，a 跑到 b 后面，相对顺序被破坏。

## 四、插入排序

**思想**：像抓扑克牌，把新牌插入已 sorted 的手牌合适位置。**比较得少、移动得多**。

```go
func insertionSort(arr []int) []int {
	for i := 1; i < len(arr); i++ {
		// 把 arr[i] 插入到前面的有序区：从后往前找位置，边找边交换
		for j := i - 1; j >= 0 && arr[j] > arr[j+1]; j-- {
			arr[j], arr[j+1] = arr[j+1], arr[j]
		}
	}
	return arr
}
```

**工程价值**：**近乎有序的小数组上插入排序极快**（接近 O(n)），所以 Go 标准库 `sort` 在小区间（<12 个元素）就是用插入排序。

## 五、希尔排序

**思想**：插入排序的升级版。按「间隔 gap」分组做插入排序，gap 逐渐缩小到 1。利用插入排序「近乎有序时很快」的特性。

```go
func shellSort(arr []int) []int {
	for gap := len(arr) / 2; gap > 0; gap /= 2 {
		// 对每个分组做插入排序
		for i := gap; i < len(arr); i++ {
			for j := i - gap; j >= 0 && arr[j] > arr[j+gap]; j -= gap {
				arr[j], arr[j+gap] = arr[j+gap], arr[j]
			}
		}
	}
	return arr
}
```

**为什么比插入快**：普通插入每次只能移动一位；希尔先大跨度交换，快速减少无序程度，最后 gap=1 时数组已近有序。

## 六、归并排序（面试高频）

**思想**：分治 —— 递归拆成两半，分别排序，再合并两个有序序列。

```go
func mergeSort(arr []int) []int {
	if len(arr) < 2 {
		return arr // 拆到单个元素，天然有序
	}
	mid := len(arr) / 2
	left := mergeSort(arr[:mid])
	right := mergeSort(arr[mid:])
	return merge(left, right)
}

// 合并两个有序切片
func merge(left, right []int) []int {
	var result []int
	i, j := 0, 0
	for i < len(left) && j < len(right) {
		if left[i] < right[j] {
			result = append(result, left[i])
			i++
		} else {
			result = append(result, right[j])
			j++
		}
	}
	result = append(result, left[i:]...) // 剩余部分直接拼接
	result = append(result, right[j:]...)
	return result
}
```

**要点**：「拆」是递归的事，「并」才是核心逻辑。归并是**稳定**的 —— 相等元素取左边先放即可保持原顺序。

## 七、快速排序（面试最高频）

**思想**：选基准 pivot，把比它小的放左边、大的放右边（partition），再递归处理左右两个子区间。

```go
func quickSort(arr []int, left, right int) []int {
	if left < right {
		idx := partition(arr, left, right)
		quickSort(arr, left, idx-1)  // 基准左边
		quickSort(arr, idx+1, right) // 基准右边
	}
	return arr
}

// 分区：返回基准最终位置（闭区间 [left, right]）
func partition(arr []int, left, right int) int {
	pivot := left      // 选最左元素作基准
	index := pivot + 1 // 小于基准区的右边界
	for i := index; i <= right; i++ {
		if arr[i] < arr[pivot] {
			arr[i], arr[index] = arr[index], arr[i]
			index++
		}
	}
	// 基准归位：交换到小于区的最后一个位置
	arr[pivot], arr[index-1] = arr[index-1], arr[pivot]
	return index - 1
}
```

**易错点**（手写时最常翻车）：
- 区间定义要统一：这里用**闭区间 `[left, right]`**，所以循环是 `i <= right`
- 递归边界是 `idx-1` 和 `idx+1`（基准已就位，不再参与）
- 最坏 O(n²) 出现在**数组已有序**且总选端点做基准时 → 优化：随机选 pivot 或三数取中

## 八、堆排序

**思想**：利用大顶堆。先建堆（堆顶是最大值），再反复「堆顶与末尾交换 + 重新调整堆」，有序区从后往前扩大。

数组表示完全二叉树：节点 i 的左孩子在 `2i+1`，右孩子在 `2i+2`。

```go
func heapSort(arr []int) []int {
	n := len(arr)
	// 1. 建大顶堆：从最后一个非叶子节点开始，自底向上逐个下沉
	for i := n/2 - 1; i >= 0; i-- {
		siftDown(arr, i, n)
	}
	// 2. 逐个取出堆顶（最大值）放到末尾
	for i := n - 1; i > 0; i-- {
		arr[0], arr[i] = arr[i], arr[0]
		siftDown(arr, 0, i) // 对前 i 个元素重新调整堆
	}
	return arr
}

// 下沉调整：让节点 i 在 [0, n) 范围内满足大顶堆性质
func siftDown(arr []int, i, n int) {
	for {
		largest := i
		left, right := 2*i+1, 2*i+2
		if left < n && arr[left] > arr[largest] {
			largest = left
		}
		if right < n && arr[right] > arr[largest] {
			largest = right
		}
		if largest == i {
			break // 已满足堆性质
		}
		arr[i], arr[largest] = arr[largest], arr[i]
		i = largest // 继续向下调整（关键！交换后子树可能被破坏）
	}
}
```

> ⚠️ **易错点**：下沉必须是**循环过程** —— 交换后子树可能违反堆性质，要继续往下调。只在当前层交换一次就返回，建出来的不一定是合法堆。这是堆排序最容易写错的地方。

## 九、计数排序（非比较）

**思想**：统计每个值出现次数，再按值从小到大回填。适合**值域范围小**的整数排序。

```go
func countSort(arr []int, maxVal int) []int {
	bucket := make([]int, maxVal+1) // bucket[v] = 值 v 出现的次数
	for _, v := range arr {
		bucket[v]++
	}
	idx := 0
	for v := 0; v <= maxVal; v++ {
		for bucket[v] > 0 {
			arr[idx] = v
			idx++
			bucket[v]--
		}
	}
	return arr
}
```

**前提**：非负整数、maxVal 不能太大（值域 k 很大时空间 O(k) 爆炸）。适合「年龄排序」「成绩排序」这类场景。

## 十、桶排序（非比较）

**思想**：把数据按区间分到若干桶，每个桶内部单独排序（常用插入），最后按桶顺序合并。

```go
func bucketSort(arr []int, bucketSize int) []int {
	minVal, maxVal := arr[0], arr[0]
	for _, v := range arr {
		if v < minVal {
			minVal = v
		} else if v > maxVal {
			maxVal = v
		}
	}
	// 按 bucketSize 划分桶
	bucketCount := (maxVal-minVal)/bucketSize + 1
	buckets := make([][]int, bucketCount)
	for _, v := range arr {
		idx := (v - minVal) / bucketSize // 映射到桶
		buckets[idx] = append(buckets[idx], v)
	}
	// 桶内排序 + 依次合并
	pos := 0
	for _, b := range buckets {
		if len(b) == 0 {
			continue
		}
		insertionSort(b) // 复用插入排序
		copy(arr[pos:], b)
		pos += len(b)
	}
	return arr
}
```

**适用**：数据**均匀分布**时接近 O(n)；分布不均（全挤一个桶）退化为 O(n²)。

## 十一、基数排序（非比较）

**思想**：按「个位 → 十位 → 百位」逐位做计数排序（LSD 低位优先）。每一位的排序必须**稳定**，最终结果才有序。

```go
func radixSort(arr []int) []int {
	// 找最大值，确定要处理几位
	maxVal := arr[0]
	for _, v := range arr {
		if v > maxVal {
			maxVal = v
		}
	}
	// 每一位做一轮计数排序（exp = 1, 10, 100...）
	for exp := 1; maxVal/exp > 0; exp *= 10 {
		countingSortByDigit(arr, exp)
	}
	return arr
}

// 按 arr[i]/exp%10 这一位做稳定的计数排序
func countingSortByDigit(arr []int, exp int) {
	n := len(arr)
	output := make([]int, n)
	count := make([]int, 10)

	for _, v := range arr {
		count[(v/exp)%10]++
	}
	// 累加计数：count[d] 变为「数字 ≤ d 的元素个数」，即位置信息
	for d := 1; d < 10; d++ {
		count[d] += count[d-1]
	}
	// 逆序遍历保证稳定性（相同数字保持原先后顺序）
	for i := n - 1; i >= 0; i-- {
		d := (arr[i] / exp) % 10
		output[count[d]-1] = arr[i]
		count[d]--
	}
	copy(arr, output)
}
```

**三个非比较排序的桶用法差异**（经典对比题）：
- 计数排序：每个桶只存**一个值**的计数
- 桶排序：每个桶存**一个区间**的值
- 基数排序：按**每一位数字**分配桶

## 十二、工程实战怎么选

```text
通用排序           → Go 标准库 sort.Ints()（内省排序：快排+堆排+插入混合）
面试手写           → 快排 > 归并 > 堆排（按考察频率）
需要稳定排序        → 归并 / sort.SliceStable()
近乎有序的小数组     → 插入排序
值域小的整数        → 计数排序（O(n) 突破比较下界）
外部排序（放不进内存）→ 归并（分块读入 + 多路归并）
```

## 参考

1. [GoDailycode/datastruct/sort 源码](https://github.com/honlu/GoDailycode)
2. [十大排序算法（菜鸟教程）](https://www.runoob.com/w3cnote/ten-sorting-algorithm.html)
3. [Go sort 包源码：内省排序实现](https://github.com/golang/go/blob/master/src/sort/zsortinterface.go)
