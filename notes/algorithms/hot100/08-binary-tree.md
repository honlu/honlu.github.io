---
title: Hot100 二叉树专题
date: 2026-11-29
category: Algorithms
tags: [算法, Hot100, 二叉树, 递归, Go]
summary: 二叉树题型精讲：递归三要素与遍历框架，反转/直径/层序/LCA/构造/最大路径和七道代表题的 Go 实现与递归思维训练。
---

# Hot100 二叉树专题

> 🎯 **二叉树 = 递归训练场**。绝大多数二叉树题都是「递归遍历 + 在合适的位置做事」。把递归想明白，二叉树题就是送分；想不明白，就是送命。

代码仓：[GoDailycode/problems/hot100/8_binarytree](https://github.com/honlu/GoDailycode)（15 题完整实现）

## 一、递归三要素（二叉树的万能钥匙）

写任何二叉树递归前，先回答三个问题：

```text
1. 这个函数做什么？（函数定义）
   例：invertTree(root) = 反转以 root 为根的树

2. 递归出口是什么？（base case）
   通常是 root == nil，返回某个零值

3. 递归式是什么？（如何利用子问题的答案）
   先假设左右子树已经搞定，当前节点该做什么？
```

**核心心法**：**不要钻进递归细节里**。相信「子树已经被正确处理」，只关心当前这一层怎么组合子结果。

## 二、遍历框架（一切的基础）

```go
// 前序：根 → 左 → 右
func preorder(root *TreeNode) {
	if root == nil {
		return
	}
	visit(root)          // 在「进入」时做事
	preorder(root.Left)
	preorder(root.Right)
}

// 后序：左 → 右 → 根（自底向上汇总信息时用）
func postorder(root *TreeNode) int {
	if root == nil {
		return 0
	}
	left := postorder(root.Left)   // 先拿子树结果
	right := postorder(root.Right)
	return combine(root, left, right) // 在「返回」时做事
}
```

**什么时候用哪种**：
- 需要**自顶向下**传信息 → 前序（如路径和、深度）
- 需要**自底向上**汇总子树结果 → 后序（如直径、最大路径和、LCA）

## 三、LC226 反转二叉树 ⭐

[LeetCode 226](https://leetcode.cn/problems/invert-binary-tree/)：把每个节点的左右子树交换。

**三要素**：
1. 定义：反转 root 这棵树
2. 出口：root == nil 返回 nil
3. 递归式：左右子树各自反转，然后交换

```go
func invertTree(root *TreeNode) *TreeNode {
	if root == nil {
		return nil
	}
	// 交换左右（Go 并行赋值，一行搞定）
	root.Left, root.Right = invertTree(root.Right), invertTree(root.Left)
	return root
}
```

**就这 4 行**。递归的美感：不用管整棵树多复杂，每个节点做好「交换左右」这一件事就够了。

## 四、LC104 最大深度 & LC543 直径 ⭐⭐

### 最大深度（LC104）

```go
func maxDepth(root *TreeNode) int {
	if root == nil {
		return 0
	}
	return 1 + max(maxDepth(root.Left), maxDepth(root.Right))
}
```

### 直径（LC543，重要进阶）

[LeetCode 543](https://leetcode.cn/problems/diameter-of-binary-tree/)：树中最长路径的边数（可以不经过根）。

**关键洞察**：直径 = 某个节点的「左子树高度 + 右子树高度」的最大值。**在求高度的过程中顺便更新答案**。

```go
func diameterOfBinaryTree(root *TreeNode) int {
	res := 0
	var height func(node *TreeNode) int
	height = func(node *TreeNode) int {
		if node == nil {
			return -1 // 空节点高度 -1，这样叶子高度 = 0（边数口径）
		}
		l := height(node.Left) + 1
		r := height(node.Right) + 1
		res = max(res, l+r) // 经过当前节点的路径 = 左高 + 右高
		return max(l, r)    // 返回给父节点的是单边高度
	}
	height(root)
	return res
}
```

> 💡 代码仓笔记：「nil 返回 -1 以及 +1 是很巧妙的公式」—— 对，这样叶子节点贡献 0 条边，直径口径正好是「边数」。这是「**后序遍历 + 全局变量记录答案**」的模板题。

## 五、LC102 层序遍历（BFS）⭐⭐

[LeetCode 102](https://leetcode.cn/problems/binary-tree-level-order-traversal/)：按层返回节点值。**BFS 用队列，Go 用切片模拟**。

```go
func levelOrder(root *TreeNode) [][]int {
	if root == nil {
		return nil
	}
	var res [][]int
	queue := []*TreeNode{root}
	for len(queue) > 0 {
		size := len(queue) // 当前层的节点数（关键！先固定）
		level := make([]int, 0, size)
		for i := 0; i < size; i++ {
			node := queue[0]
			queue = queue[1:] // 出队
			level = append(level, node.Val)
			if node.Left != nil {
				queue = append(queue, node.Left)
			}
			if node.Right != nil {
				queue = append(queue, node.Right)
			}
		}
		res = append(res, level)
	}
	return res
}
```

**分层的关键**：每轮开头 `size := len(queue)` 固定当前层大小，只处理 size 个节点 —— 这 size 个就是同一层。否则会把下一层混进来。

**变种**：锯齿形层序（LC103）、右视图（LC199，取每层最后一个）都是这个模板改几行。

## 六、LC236 最近公共祖先（LCA）⭐⭐⭐

[LeetCode 236](https://leetcode.cn/problems/lowest-common-ancestor-of-a-binary-tree/)：找两个节点 p、q 的最近公共祖先。**后序递归的经典应用**。

**思路**：
- 递归在每棵子树里找 p 或 q
- 如果当前节点**左右子树各找到一个** → 当前节点就是 LCA
- 如果只有一边找到 → 把那边结果往上返回

```go
func lowestCommonAncestor(root, p, q *TreeNode) *TreeNode {
	if root == nil || root == p || root == q {
		return root // 找到 p/q 或到底，直接返回
	}
	left := lowestCommonAncestor(root.Left, p, q)
	right := lowestCommonAncestor(root.Right, p, q)

	if left != nil && right != nil {
		return root // 左右各找到一个 → 当前节点是 LCA
	}
	if left != nil {
		return left // 只在左边找到，向上传递
	}
	return right // right 为 nil 时返回 nil，逻辑自洽
}
```

**妙处**：递归返回值同时承担「找没找到」和「找到了什么」两个职责。左右都非 nil 时当前节点就是分叉点。

## 七、LC105 从前序与中序构造二叉树 ⭐⭐⭐

[LeetCode 105](https://leetcode.cn/problems/construct-binary-tree-from-preorder-and-inorder-traversal/)：

```text
前序: [根, 左子树..., 右子树...]
中序: [左子树..., 根, 右子树...]
```

**思路**：前序第一个就是根 → 在中序里找到根的位置 → 左边是左子树、右边是右子树 → 递归构造。

```go
func buildTree(preorder []int, inorder []int) *TreeNode {
	if len(preorder) == 0 {
		return nil
	}
	rootVal := preorder[0] // 前序首元素 = 根

	// 在中序里定位根
	idx := 0
	for i, v := range inorder {
		if v == rootVal {
			idx = i
			break
		}
	}

	root := &TreeNode{Val: rootVal}
	// 中序左半部分是左子树（idx 个节点）
	root.Left = buildTree(preorder[1:1+idx], inorder[:idx])
	// 右半部分对应右子树
	root.Right = buildTree(preorder[1+idx:], inorder[idx+1:])
	return root
}
```

**切片对齐是易错点**：左子树有 idx 个节点，所以前序取 `[1 : 1+idx]`，中序取 `[:idx]`，两边数量必须一致。

**优化**：中序索引用 map 预存，避免每次 O(n) 查找。

## 八、LC124 二叉树最大路径和 ⭐⭐⭐

[LeetCode 124](https://leetcode.cn/problems/binary-tree-maximum-path-sum/)：路径可以是任意节点到任意节点，求最大路径和（节点值可为负）。**Hot100 二叉树最难**。

**和直径题同构**：后序遍历，每个节点算「经过我的最大路径和」，用全局变量更新答案。

**关键区分两个概念**：
- **贡献值**（返回给父节点）：只能选一边（左或右），因为父节点接上来后不能分叉
- **路径和**（更新答案）：可以同时用左右（当前节点是路径的转折点）

```go
func maxPathSum(root *TreeNode) int {
	res := math.MinInt
	var dfs func(node *TreeNode) int
	dfs = func(node *TreeNode) int {
		if node == nil {
			return 0
		}
		// 子树贡献为负就舍弃（取 0），不要拖累总和
		left := max(dfs(node.Left), 0)
		right := max(dfs(node.Right), 0)

		// 经过当前节点的最大路径和（可用左右两边）→ 更新答案
		res = max(res, node.Val+left+right)

		// 返回给父节点：只能选一边（不能分叉）
		return node.Val + max(left, right)
	}
	dfs(root)
	return res
}
```

**两个核心细节**：
1. `max(dfs(...), 0)`：负数子树直接不要
2. 返回值是 `node.Val + max(left, right)`（单边），更新答案用 `node.Val + left + right`（双边）—— **这两个式子的区别就是这题的全部考点**

## 九、专题总结

| 题目 | 递归模式 | 核心技巧 | 难度 |
|------|---------|---------|------|
| LC226 反转二叉树 | 前/后序皆可 | 相信递归，只交换左右 | ⭐ |
| LC104 最大深度 | 后序 | 1 + max(左, 右) | ⭐ |
| LC543 直径 | 后序 + 全局变量 | 高度计算中更新答案 | ⭐⭐ |
| LC102 层序遍历 | BFS | 队列 + size 分层 | ⭐⭐ |
| LC236 最近公共祖先 | 后序 | 左右都非 nil 即分叉点 | ⭐⭐⭐ |
| LC105 前序中序构造 | 分治 | 中序定位根、切片对齐 | ⭐⭐⭐ |
| LC124 最大路径和 | 后序 + 全局变量 | 贡献值(单边) vs 路径和(双边) | ⭐⭐⭐ |

**递归思维训练法**：做每道题先默念「函数是干嘛的？出口是什么？怎么组合子结果？」—— 三问想清楚了再写代码，比直接上手调试高效得多。

## 参考

1. [GoDailycode 二叉树源码](https://github.com/honlu/GoDailycode)
2. [代码随想录·二叉树专题](https://www.programmercarl.com/)
