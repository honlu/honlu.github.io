---
title: Hot100 链表专题
date: 2026-11-29
category: Algorithms
tags: [算法, Hot100, 链表, Go]
summary: 链表题型精讲：虚拟头节点与反转模板，相交/反转/合并/环形/删除倒数/K组反转六道代表题的 Go 实现与技巧总结。
---

# Hot100 链表专题

> 🎯 **题型识别信号**：链表题的难点不在算法，在**指针操作不翻车**。掌握「虚拟头节点」「快慢指针」「反转三指针」三个武器，90% 的链表题都能拿下。

代码仓：[GoDailycode/problems/hot100/7_linkedlist](https://github.com/honlu/GoDailycode)（14 题完整实现）

## 一、链表题的两大通用技巧

### 1. 虚拟头节点（dummy node）

**什么时候用**：涉及**删除、合并、修改头节点**的操作 —— 没有 dummy 就要对头节点写一堆特判。

```go
dummy := &ListNode{}  // 虚拟头，Next 指向真正的头
dummy.Next = head
// ... 所有操作从 dummy 开始，不用管头节点特判
return dummy.Next     // 返回真正的头
```

> 💡 代码随想录二刷笔记原话：「链表的两种操作方式：直接在原来链表操作；设置虚拟头节点操作（重要）」—— 养成默认用 dummy 的习惯，能避免一半以上的边界 bug。

### 2. 反转链表（必须练到肌肉记忆）

**三指针迭代法**，反转类题目的总模板：

```go
func reverseList(head *ListNode) *ListNode {
	var prev *ListNode // 反转后的新头
	cur := head
	for cur != nil {
		next := cur.Next  // 1. 先存后继（防断链）
		cur.Next = prev   // 2. 反转指向
		prev = cur        // 3. prev 前进
		cur = next        // 4. cur 前进
	}
	return prev
}
```

**口诀**：存 next → 反转 → 双指针前进。这四行顺序错一个就断链。

## 二、LC160 相交链表（双指针浪漫相遇）⭐

[LeetCode 160](https://leetcode.cn/problems/intersection-of-two-linked-lists/)：找两个链表的第一个公共节点。

**思路**：两个指针分别走 `A→B` 和 `B→A` 的路线，**路程相等**，若有交点必在交点相遇。

```go
func getIntersectionNode(headA, headB *ListNode) *ListNode {
	a, b := headA, headB
	for a != b {
		if a == nil {
			a = headB // A 走完，换到 B 的头
		} else {
			a = a.Next
		}
		if b == nil {
			b = headA // B 走完，换到 A 的头
		} else {
			b = b.Next
		}
	}
	return a // 相遇于交点，或同时为 nil（无交点）
}
```

**为什么对**：a 走 `lenA + lenB`，b 走 `lenB + lenA`，步数相同。交点前两者长度差被「换头」消除，之后同步到达交点。

## 三、LC206 反转链表 ⭐

[LeetCode 206](https://leetcode.cn/problems/reverse-linked-list/)：就是上面模板的原题。补充**递归版**（面试可能要求）：

```go
func reverseList(head *ListNode) *ListNode {
	if head == nil || head.Next == nil {
		return head // 递归出口
	}
	newHead := reverseList(head.Next) // 先反转后面的
	head.Next.Next = head             // 后继节点指回来
	head.Next = nil                   // 原指向断开
	return newHead
}
```

**递归版关键**：`head.Next.Next = head` 这行最绕 —— 此时 `head.Next` 还是旧的后继（已是反转后子链表的尾），让它的 Next 指回自己。

## 四、LC21 合并两个有序链表 ⭐

[LeetCode 21](https://leetcode.cn/problems/merge-two-sorted-lists/)：dummy + 双指针的入门应用。

```go
func mergeTwoLists(list1, list2 *ListNode) *ListNode {
	dummy := &ListNode{} // 虚拟头，省掉头节点特判
	tail := dummy        // 始终指向合并链表的末尾

	for list1 != nil && list2 != nil {
		if list1.Val <= list2.Val {
			tail.Next = list1
			list1 = list1.Next
		} else {
			tail.Next = list2
			list2 = list2.Next
		}
		tail = tail.Next
	}
	// 剩余部分直接接上（链表的优势：不用逐个搬）
	if list1 != nil {
		tail.Next = list1
	} else {
		tail.Next = list2
	}
	return dummy.Next
}
```

> 💡 代码仓里的原版没用 dummy，对头节点单独处理。dummy 版明显更简洁，推荐这个。

## 五、LC141 / LC142 环形链表（快慢指针）⭐⭐

### 判环（LC141）

**Floyd 判环**：快慢指针，快的一次两步、慢的一次一步。有环则快指针终会追上慢指针。

```go
func hasCycle(head *ListNode) bool {
	slow, fast := head, head
	for fast != nil && fast.Next != nil {
		slow = slow.Next
		fast = fast.Next.Next
		if slow == fast {
			return true
		}
	}
	return false
}
```

### 找环入口（LC142）

**数学推导**：设头到入口距离 a，入口到相遇点距离 b，相遇点回入口距离 c。
相遇时：慢走 `a+b`，快走 `a+b+n(b+c)`（n 圈），且快的路程 = 慢的 2 倍：

```text
2(a+b) = a + b + n(b+c)
→ a + b = n(b+c)
→ a = (n-1)(b+c) + c
```

**结论**：相遇后，一个指针回到头节点，另一个留在相遇点，**同速前进，再次相遇即入口**。

```go
func detectCycle(head *ListNode) *ListNode {
	slow, fast := head, head
	for fast != nil && fast.Next != nil {
		slow = slow.Next
		fast = fast.Next.Next
		if slow == fast {
			// 相遇后：一个回头，同速走，再遇即入口
			p := head
			for p != slow {
				p = p.Next
				slow = slow.Next
			}
			return p
		}
	}
	return nil
}
```

> 💡 代码仓里这两题用的是哈希表记录访问节点（O(n) 空间），正确且好理解。快慢指针版是 O(1) 空间的最优解，面试加分项。

## 六、LC19 删除链表的倒数第 N 个节点 ⭐⭐

[LeetCode 19](https://leetcode.cn/problems/remove-nth-node-from-end-of-list/)：**一趟扫描**完成删除。

**思路**：快指针先走 n 步，然后快慢同速。快指针到末尾时，慢指针正好在「倒数第 n 个的前一个」位置。

```go
func removeNthFromEnd(head *ListNode, n int) *ListNode {
	dummy := &ListNode{Next: head} // 要删除的可能是头节点，dummy 必备
	fast, slow := dummy, dummy

	for i := 0; i < n; i++ {
		fast = fast.Next // 快指针先走 n 步
	}
	for fast.Next != nil {
		fast = fast.Next
		slow = slow.Next // 同速前进，fast 到尾时 slow 在目标前一位
	}
	slow.Next = slow.Next.Next // 删除
	return dummy.Next
}
```

**为什么 slow 从 dummy 开始**：保证删除头节点（倒数第 n = 链表长度）时也成立。

## 七、LC25 K 个一组反转链表 ⭐⭐⭐

[LeetCode 25](https://leetcode.cn/problems/reverse-nodes-in-k-group/)：反转模板的进阶应用，Hot100 链表天花板。

**思路分解**：
1. 每 k 个一组，先检查组内是否够 k 个（不够不反转）
2. 组内用三指针反转
3. 把反转后的组接回主链

```go
func reverseKGroup(head *ListNode, k int) *ListNode {
	dummy := &ListNode{Next: head}
	prev := dummy // 每组的前驱节点

	for {
		// 1. 找到本组的末尾（走 k 步）
		tail := prev
		for i := 0; i < k && tail != nil; i++ {
			tail = tail.Next
		}
		if tail == nil {
			break // 不足 k 个，剩余不反转
		}

		// 2. 记录下一组的头
		nextGroup := tail.Next

		// 3. 组内反转（三指针）
		groupHead := prev.Next
		var newPrev *ListNode = nextGroup // 反转后组尾要接 nextGroup
		cur := groupHead
		for cur != nextGroup {
			next := cur.Next
			cur.Next = newPrev
			newPrev = cur
			cur = next
		}

		// 4. 接回主链
		prev.Next = newPrev  // 前驱接新组头（原 tail）
		prev = groupHead     // 下一组的前驱是本组反转后的尾（原 groupHead）
	}
	return dummy.Next
}
```

**易错点**：反转时把 `cur.Next` 初始指向 `nextGroup`（而不是 nil），这样组尾自动接到下一组，省一步。

## 八、专题总结

| 题目 | 核心技巧 | 难度 |
|------|---------|------|
| LC160 相交链表 | 双指针换头消长度差 | ⭐ |
| LC206 反转链表 | 三指针模板（必背） | ⭐ |
| LC21 合并有序链表 | dummy + 双指针 | ⭐ |
| LC141/142 环形链表 | Floyd 快慢指针 + 数学推导 | ⭐⭐ |
| LC19 删除倒数第 N | 快慢指针间距 n + dummy | ⭐⭐ |
| LC25 K 组反转 | 分组 + 反转模板组合 | ⭐⭐⭐ |

**链表题通用 checklist**：
- [ ] 要不要 dummy？（删/改头节点 → 要）
- [ ] 指针操作前有没有存 next？（防断链）
- [ ] 空链表、单节点、两节点这几个边界测了吗？
- [ ] 操作完有没有成环？（打印验证）

## 参考

1. [GoDailycode 链表源码](https://github.com/honlu/GoDailycode)
2. [代码随想录·链表专题](https://www.programmercarl.com/)（虚拟头节点的系统讲解）
