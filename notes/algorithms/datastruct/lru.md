---
title: LRU 缓存淘汰（两种 Go 实现）
date: 2026-11-29
category: Algorithms
tags: [算法, LRU, 链表, 哈希表, Go, 面试高频]
summary: LRU 缓存从 O(n) 到 O(1) 的演进：纯双向链表实现 vs 哈希表+双向链表（LeetCode 146 标准解），讲透设计思路与优化路径。
---

# LRU 缓存淘汰（两种 Go 实现）

> 🎯 **这篇解决什么问题**：LRU 是面试手撕代码的顶流（LeetCode 146），也是缓存系统的核心淘汰策略。这篇用两种实现讲清楚：为什么纯链表是 O(n)、怎么优化到 O(1)，以及 Go 里怎么写干净的链表操作。

## 一、LRU 是什么

**LRU（Least Recently Used，最近最少使用）**：缓存满了时，淘汰「最久没被用过」的那个数据。

```text
容量 = 3
Put(A) Put(B) Put(C)     → 缓存: A B C（A 最久，C 最新）
Get(A)                   → 缓存: B C A（A 被用到，变最新）
Put(D)                   → 缓存满了，淘汰最久的 B → C A D
```

**核心要求**（面试考点）：
- `Get(key)`：有则返回并「提到最新」，无则返回 -1
- `Put(key, value)`：存在则更新并提到最新；不存在则插入，满了先淘汰最久项
- **两个操作都必须 O(1)** —— 这是题目的真正难点

## 二、实现一：纯双向链表（O(n) 版本）

先用最直接的思路：双向循环链表，头部是最新、尾部是最久。

```go
type Node struct {
	prev, next *Node
	key        string
	value      interface{}
}

type LRU struct {
	root *Node // 哨兵节点（不存数据），root.next 是头部，root.prev 是尾部
	cap  int
	len  int
}

func NewLRU(capacity int) *LRU {
	l := &LRU{root: &Node{}, cap: capacity}
	l.root.prev = l.root // 循环链表：初始自指
	l.root.next = l.root
	return l
}
```

**Get**：遍历链表找 key，找到后「摘除 + 移到头部」：

```go
func (l *LRU) Get(key string) interface{} {
	for n := l.root.next; n != l.root; n = n.next {
		if n.key == key {
			l.moveToHead(n)
			return n.value
		}
	}
	return nil
}

// 把节点从当前位置摘除，插到头部
func (l *LRU) moveToHead(n *Node) {
	// 1. 摘除
	n.prev.next = n.next
	n.next.prev = n.prev
	// 2. 插到 root 之后（头部）
	n.next = l.root.next
	l.root.next.prev = n
	l.root.next = n
	n.prev = l.root
}
```

**Put**：存在则更新；不存在时满了先删尾，再插入头：

```go
func (l *LRU) Put(key string, value interface{}) {
	// 已存在：更新值 + 提最新
	for n := l.root.next; n != l.root; n = n.next {
		if n.key == key {
			n.value = value
			l.moveToHead(n)
			return
		}
	}
	// 满了：淘汰尾部（最久未用）
	if l.len == l.cap {
		last := l.root.prev
		last.prev.next = l.root
		l.root.prev = last.prev
		last.prev, last.next = nil, nil // 防内存泄漏
		l.len--
	}
	// 新节点插入头部
	node := &Node{key: key, value: value}
	node.next = l.root.next
	node.prev = l.root
	l.root.next.prev = node
	l.root.next = node
	l.len++
}
```

**复杂度分析**：
- 链表插入/删除/移动都是 O(1) ✅
- 但「**按 key 找节点**」要遍历整个链表 → **O(n)** ❌

这就是瓶颈所在：**查找慢**。

## 三、实现二：哈希表 + 双向链表（O(1) 标准解）

**优化思路**：用哈希表记录 `key → 节点指针`，查找变成 O(1)。链表只负责维护「新旧顺序」，哈希负责「快速定位」。

```text
哈希表:  keyA ──→ 节点A
        keyB ──→ 节点B
                     ↕（指针直接跳转，O(1) 定位）
链表:    root ⇄ A ⇄ B ⇄ C（维护新旧顺序）
```

这就是 LeetCode 146 的标准解：

```go
type LRUCache struct {
	len  int
	cap  int
	hmap map[int]*Node // key → 节点，O(1) 定位
	list *Node         // 双向循环链表的哨兵节点
}

type Node struct {
	key, value int
	prev, next *Node
}

func Constructor(capacity int) LRUCache {
	list := &Node{}
	list.next = list // 循环链表初始化
	list.prev = list
	return LRUCache{
		cap:  capacity,
		hmap: make(map[int]*Node, capacity),
		list: list,
	}
}

// 移动到头部（先摘除再插入）
func (c *LRUCache) moveToHead(n *Node) {
	if n.prev != nil {
		n.prev.next = n.next
	}
	if n.next != nil {
		n.next.prev = n.prev
	}
	n.next = c.list.next
	n.prev = c.list
	n.next.prev = n
	n.prev.next = n
}

func (c *LRUCache) Get(key int) int {
	n, ok := c.hmap[key] // O(1) 查找
	if !ok {
		return -1
	}
	c.moveToHead(n) // O(1) 提最新
	return n.value
}

func (c *LRUCache) Put(key int, value int) {
	// 已存在：更新 + 提最新
	if n, ok := c.hmap[key]; ok {
		n.value = value
		c.moveToHead(n)
		return
	}

	var n *Node
	if c.len == c.cap {
		// 满了：复用尾部节点（最久项），从哈希表删除旧 key
		n = c.list.prev
		delete(c.hmap, n.key)
	} else {
		n = &Node{}
		c.len++
	}

	// 写入新值并移动到头部
	n.key = key
	n.value = value
	c.hmap[key] = n
	c.moveToHead(n)
}
```

**这个版本的亮点**：
- **节点复用**：满了时不新建节点，直接拿尾部节点改 key/value 复用，省一次内存分配
- `moveToHead` 统一处理「摘除 + 插入头部」，Get/Put 都复用

**复杂度**：Get / Put 都是 **O(1)** ✅

## 四、两种实现对比

| 维度 | 纯链表版 | 哈希+链表版 |
|------|---------|------------|
| Get | O(n)（遍历查找） | **O(1)** ✅ |
| Put | O(n) | **O(1)** ✅ |
| 空间 | O(n) | O(n)（多一个哈希表） |
| 代码量 | 较少 | 略多 |
| 面试认可度 | 不及格（不达标） | 标准答案 ✅ |

**演进的核心洞察**：链表的短板是「按值查找」，哈希表的短板是「不维护顺序」— 两者组合正好互补。这种「**两个数据结构互补短板**」的思路在设计题里非常通用（如 LFU 缓存、O(1) 时间的数据流中位数等）。

## 五、面试追问与扩展

| 追问 | 应对 |
|------|------|
| 并发安全？ | 当前实现不是。加 `sync.RWMutex`：Get 也要写锁（因为会移动节点），或用 `sync.Map` + 分段锁 |
| 为什么用双向链表不用单向？ | 删除节点时要拿到前驱。单向链表删节点 O(n)，双向 O(1) |
| 哨兵节点的作用？ | 消除「头/尾为空」的特判，所有节点操作统一，不易错 |
| LFU 怎么做？ | 在 LRU 基础上加频次维度：哈希 + 频次分桶 + 每桶一个双向链表 |
| Go 标准库有吗？ | 没有。生产用 `golang-lru`（hashicorp 出品）或 ristretto（带 TTL 和 LFU 的 TinyLFU） |

## 六、链表操作的 Go 代码规范

手写链表最容易挂在「指针顺序」上，几个规范：

1. **删除节点**：先接前后，再清自身
   ```go
   n.prev.next = n.next
   n.next.prev = n.prev
   n.prev, n.next = nil, nil // 防泄漏
   ```
2. **插入到 head 之后**：顺序错了会断链
   ```go
   n.next = head.next   // 先接后
   n.prev = head
   head.next.prev = n   // 再接前
   head.next = n
   ```
3. **调试技巧**：打印链表时顺手断言 `n.next.prev == n`，能快速发现断链

## 参考

1. [GoDailycode/datastruct/lru 源码](https://github.com/honlu/GoDailycode)
2. [LeetCode 146. LRU 缓存](https://leetcode.cn/problems/lru-cache/)
3. [hashicorp/golang-lru](https://github.com/hashicorp/golang-lru)
4. [LeetCode 460. LFU 缓存（进阶）](https://leetcode.cn/problems/lfu-cache/)
