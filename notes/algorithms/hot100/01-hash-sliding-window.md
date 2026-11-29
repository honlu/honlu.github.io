---
title: Hot100 数组与字符串专题（哈希/滑窗/子串）
date: 2026-11-29
category: Algorithms
tags: [算法, Hot100, 哈希表, 滑动窗口, 前缀和, Go]
summary: 哈希表、滑动窗口、前缀和三大技巧精讲：两数之和/字母异位词/最长连续序列/无重复子串/和为K子数组/最小覆盖子串等 8 题。
---

# Hot100 数组与字符串专题（哈希/滑窗/子串）

> 🎯 这篇合并三个小专题：**哈希表**（O(1) 查找换空间）、**滑动窗口**（连续子串问题）、**前缀和**（区间和查询）。它们是数组字符串题的三大武器。

代码仓：[GoDailycode/problems/hot100](https://github.com/honlu/GoDailycode)

## 一、哈希表篇

### 题型识别

- 需要「**快速判断某值是否存在**」→ 哈希集合
- 需要「**按某个特征分组/计数**」→ 哈希 map
- 核心权衡：用 O(n) 空间换 O(1) 查找，把 O(n²) 暴力降到 O(n)

### LC1 两数之和 ⭐

[LeetCode 1](https://leetcode.cn/problems/two-sum/)：找数组中和为 target 的两个数的下标。

**思路**：遍历每个数 num 时，查哈希表有没有「补数 target-num」。有则配对成功，没有则把自己存入。

```go
func twoSum(nums []int, target int) []int {
	idx := make(map[int]int) // 值 → 下标
	for i, num := range nums {
		if j, ok := idx[target-num]; ok {
			return []int{j, i} // 补数存在，配对
		}
		idx[num] = i // 记录自己
	}
	return nil
}
```

**为什么边查边存**：保证配对的是「前面的数」，不会和自己配对，且一次遍历搞定。

### LC49 字母异位词分组 ⭐⭐

[LeetCode 49](https://leetcode.cn/problems/group-anagrams/)：把字母重排后相同的字符串分到一组。

**思路**：异位词的「排序后字符串」相同 → 用它做 map 的 key。

```go
func groupAnagrams(strs []string) [][]string {
	groups := make(map[string][]string)
	for _, s := range strs {
		b := []byte(s)
		sort.Slice(b, func(i, j int) bool { return b[i] < b[j] })
		key := string(b) // 排序后是异位词的「身份证」
		groups[key] = append(groups[key], s)
	}
	res := make([][]string, 0, len(groups))
	for _, g := range groups {
		res = append(res, g)
	}
	return res
}
```

**另一种 key**：26 字母计数数组（`"1,0,2,..."`）适合字母集固定的场景，省排序。

### LC128 最长连续序列 ⭐⭐

[LeetCode 128](https://leetcode.cn/problems/longest-consecutive-sequence/)：未排序数组，找最长连续数字序列的长度，**要求 O(n)**。

**思路**：先全部放入哈希集合去重。**只从「序列起点」（num-1 不存在的数）开始**向后数长度，避免重复扫描。

```go
func longestConsecutive(nums []int) int {
	set := make(map[int]bool)
	for _, v := range nums {
		set[v] = true // 去重 + O(1) 查询
	}
	res := 0
	for num := range set {
		if set[num-1] {
			continue // 不是序列起点，跳过（关键优化！）
		}
		// num 是起点，向后数连续长度
		length := 1
		for set[num+length] {
			length++
		}
		res = max(res, length)
	}
	return res
}
```

**为什么是 O(n)**：每个数最多被访问两次（一次判断起点、一次被起点扫描）。如果不去掉「非起点」的数，会退化成 O(n²)。

## 二、滑动窗口篇

### 通用模板

适用：**连续子串/子数组**的「最长/最短/计数」问题。

```go
left := 0
for right := 0; right < len(s); right++ {
	// 1. 右指针扩张：把 s[right] 加入窗口
	窗口状态更新(加入 s[right])

	// 2. 当窗口「不合法」时，左指针收缩
	for 窗口不合法 {
		窗口状态更新(移除 s[left])
		left++
	}
	// 3. 此时窗口合法，更新答案
	ans = max/min(ans, right-left+1)
}
```

**窗口区间约定**：建议用**左闭右开 `[left, right)`**（right 指向下一个待处理元素），长度就是 `right-left`，边界最不容易错。

### LC3 无重复字符的最长子串 ⭐⭐

[LeetCode 3](https://leetcode.cn/problems/longest-substring-without-repeating-characters/)：滑窗入门必做。

```go
func lengthOfLongestSubstring(s string) int {
	window := make(map[byte]int) // 窗口内各字符计数
	ans, left := 0, 0
	for right := 0; right < len(s); right++ {
		c := s[right]
		window[c]++
		// 有重复字符 → 收缩左边界直到合法
		for window[c] > 1 {
			window[s[left]]--
			left++
		}
		ans = max(ans, right-left+1)
	}
	return ans
}
```

**收缩条件**：`window[c] > 1` 说明新加入的 c 造成重复，一直缩到不重复。

### LC438 找到字符串中所有字母异位词 ⭐⭐

[LeetCode 438](https://leetcode.cn/problems/find-all-anagrams-in-a-string/)：找 s 中所有是 p 异位词的子串起点。

**思路**：固定窗口大小 = len(p)，比较窗口内字符计数和 p 是否一致。用「差异计数」优化比较。

```go
func findAnagrams(s, p string) []int {
	var ans []int
	if len(s) < len(p) {
		return ans
	}
	need := make(map[byte]int)
	for i := range p {
		need[p[i]]++ // p 的字符需求
	}
	window := make(map[byte]int)
	left := 0
	for right := 0; right < len(s); right++ {
		window[s[right]]++
		// 窗口超过 len(p) 就收缩（固定大小窗口）
		if right-left+1 > len(p) {
			window[s[left]]--
			if window[s[left]] == 0 {
				delete(window, s[left])
			}
			left++
		}
		// 窗口大小正好且字符计数完全匹配
		if right-left+1 == len(p) && equal(window, need) {
			ans = append(ans, left)
		}
	}
	return ans
}

func equal(a, b map[byte]int) bool {
	if len(a) != len(b) {
		return false
	}
	for k, v := range a {
		if b[k] != v {
			return false
		}
	}
	return true
}
```

### LC76 最小覆盖子串（滑窗天花板）⭐⭐⭐

[LeetCode 76](https://leetcode.cn/problems/minimum-window-substring/)：找 s 中包含 t 所有字符的最短子串。

**思路**：用 `need` 记录 t 的需求，窗口扩张找「包含全部字符」，然后收缩找「最小」。用 `valid` 计数器判断「是否覆盖完全」。

```go
func minWindow(s string, t string) string {
	need := make(map[byte]int)
	for i := range t {
		need[t[i]]++
	}
	window := make(map[byte]int)
	valid := 0 // 已满足数量要求的字符种数

	left := 0
	start, minLen := 0, len(s)+1

	for right := 0; right < len(s); right++ {
		c := s[right]
		if _, ok := need[c]; ok {
			window[c]++
			if window[c] == need[c] {
				valid++ // 该字符数量刚好达标
			}
		}

		// 已覆盖全部字符 → 尝试收缩
		for valid == len(need) {
			if right-left+1 < minLen {
				start, minLen = left, right-left+1
			}
			d := s[left]
			left++
			if _, ok := need[d]; ok {
				if window[d] == need[d] {
					valid-- // 移除后不再达标
				}
				window[d]--
			}
		}
	}
	if minLen > len(s) {
		return ""
	}
	return s[start : start+minLen]
}
```

**`valid` 计数器的作用**：避免每次比较两个 map（O(字符集)），用「达标的字符种数」一个整数判断，O(1)。

## 三、前缀和 + 子串技巧篇

### LC560 和为 K 的子数组 ⭐⭐⭐

[LeetCode 560](https://leetcode.cn/problems/subarray-sum/)：统计和为 k 的**连续**子数组个数。**字节、腾讯一面原题**。

**为什么不能用滑窗**：数组**有负数**，窗口和不满足单调性（左缩不一定让和变小）→ 滑窗失效。

**前缀和转化**：
- 子数组 `[i, j]` 的和 = `prefix[j] - prefix[i-1]`
- 问题变成：找多少对 `(i, j)` 使 `prefix[j] - prefix[i-1] = k`
- 即：遍历到 prefix[j] 时，查有多少个之前的前缀和 = `prefix[j] - k`

```go
func subarraySum(nums []int, k int) int {
	// sumCnt[前缀和] = 该前缀和出现的次数
	sumCnt := map[int]int{0: 1} // 空前缀和为 0，出现 1 次（关键初始化！）
	sum, ans := 0, 0
	for _, num := range nums {
		sum += num            // 当前前缀和
		ans += sumCnt[sum-k]  // 有多少个之前的前缀和能凑出 k
		sumCnt[sum]++         // 记录当前前缀和
	}
	return ans
}
```

**`sumCnt[0]=1` 的作用**：处理「从数组开头到当前位置」和恰好为 k 的情况（此时 sum-k=0，需要空前缀来配对）。

### LC239 滑动窗口最大值（单调队列）⭐⭐⭐

[LeetCode 239](https://leetcode.cn/problems/sliding-window-maximum/)：每个大小为 k 的窗口的最大值。

**朴素**：每窗口遍历求 max，O(nk)。
**单调队列**：维护一个「值单调递减」的双端队列，队首永远是窗口最大值。

```go
func maxSlidingWindow(nums []int, k int) []int {
	if len(nums) == 0 {
		return nil
	}
	var ans []int
	q := []int{} // 存下标，队列内对应的值单调递减

	for i := 0; i < len(nums); i++ {
		// 1. 移除队尾所有比 nums[i] 小的（它们不可能再成为最大值）
		for len(q) > 0 && nums[q[len(q)-1]] < nums[i] {
			q = q[:len(q)-1]
		}
		q = append(q, i)

		// 2. 队首滑出窗口就移除
		if q[0] <= i-k {
			q = q[1:]
		}
		// 3. 窗口形成后，队首就是最大值
		if i >= k-1 {
			ans = append(ans, nums[q[0]])
		}
	}
	return ans
}
```

**单调队列核心**：队列里只保留「有可能成为最大值」的元素，小的、旧的都被淘汰。每个元素最多进出一次 → O(n)。

## 四、专题总结

| 技巧 | 识别信号 | 代表题 | 核心 |
|------|---------|--------|------|
| 哈希表 | 快速判存在/分组 | LC1/49/128 | 空间换时间 |
| 滑动窗口 | 连续子串最值 | LC3/438/76 | 右扩左缩 + 合法性判断 |
| 前缀和 | 区间和（有负数） | LC560 | 和为k ⇔ 前缀差为k |
| 单调队列 | 窗口最值 | LC239 | 队列保持单调递减 |

**滑窗 vs 前缀和怎么选**：数组**全为正**且求「和」相关 → 滑窗可行；**含负数**的区间和问题 → 必须前缀和 + 哈希。

## 参考

1. [GoDailycode 源码](https://github.com/honlu/GoDailycode)
2. [代码随想录·哈希表专题](https://www.programmercarl.com/)
