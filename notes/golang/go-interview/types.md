---
title: Go 数据类型面试题：基础类型、Slice、Map 与 Channel
date: 2026-08-31
category: Golang
tags: [Go, 面试, 数据类型]
summary: Go 数据类型与底层结构面试题，覆盖类型转换、defer、Slice、Map、Channel 及参数传递。
---

# Go 数据类型面试题

> 整理自 Go-Interview 的 Go 基础模块。原迁移稿存在代码截断与题目粘连，本文按主题重新组织；示例以可理解的独立片段呈现。

## 基础类型与语言机制

### 1. Go 的主要特点

- 原生支持 goroutine 和 channel，便于编写并发程序
- 统一的标准格式与工具链，代码可读性较好
- 自动垃圾回收，减少手动内存管理成本
- 静态类型、编译型语言，部署产物通常不依赖额外运行时

### 2. Go 有哪些常见数据类型

基础类型包括布尔、整数、浮点数、复数和字符串；复合类型包括数组、切片、结构体、指针、map、channel、函数与接口。

```go
var (
    b     bool
    n     int
    f     float64
    text  string
    items []string
    m     map[string]int
    ch    chan int
)
```

### 3. Go 中的包是什么

包是组织 Go 源码的基本单位。同一目录中的 `.go` 文件通常属于同一个包，通过文件顶部的 `package` 声明包名，通过 `import` 引入其他包。

```go
package main

import (
    "fmt"
    "strings"
)
```

### 4. 如何进行类型转换

Go 使用显式类型转换，不支持不同数值类型之间的隐式转换。

```go
a := 15
b := float64(a)

fmt.Println(b)                // 15
fmt.Println(reflect.TypeOf(b)) // float64
```

转换并不总是安全，例如大整数转为较小整数可能截断，浮点数转整数会丢弃小数部分。

### 5. 如何停止 goroutine

不能从外部强制杀死 goroutine。通常通过 `context` 或 channel 发送取消信号，由 goroutine 自己退出。

```go
func worker(ctx context.Context, wg *sync.WaitGroup) {
    defer wg.Done()
    for {
        select {
        case <-ctx.Done():
            return
        default:
            // 执行可中断的任务
        }
    }
}
```

关键是发送方与接收方都要设计好退出路径，避免 goroutine 永久阻塞。

### 6. defer 的常见用途

defer 常用于成对操作：打开/关闭文件、加锁/解锁、建立/释放连接等。

```go
f, err := os.Open("data.txt")
if err != nil {
    return err
}
defer f.Close()
```

defer 应在资源获取成功并确认没有错误之后注册，否则可能对无效资源执行清理。

## Slice

### 7. Slice 的底层结构

切片是对底层数组的抽象，切片头主要包含三个字段：底层数组指针、长度和容量。

```text
slice
 ├── data：指向底层数组
 ├── len：当前可访问元素个数
 └── cap：从 data 开始到底层数组末尾的容量
```

切片赋值和传参会复制切片头，但默认仍共享底层数组。

### 8. Slice 的扩容机制

`append` 在容量不足时会分配更大的底层数组并复制原元素。扩容倍数不是跨 Go 版本固定不变的“1024 以下翻倍、以上固定 1.25 倍”，还会受到元素大小、内存对齐和 runtime 实现调整影响。

因此开发中应依赖语义，而不要依赖某次扩容后的精确容量。容量已知时可用 `make([]T, 0, n)` 减少重复分配。

### 9. 扩容前后的 Slice 是否共享底层数组

- 容量足够时，`append` 可能仍使用原底层数组，共享该数组的切片可能观察到元素变化。
- 容量不足并发生重新分配后，新切片指向新数组，与原切片不再共享这块底层数组。
- 需要独立副本时，应显式使用 `copy`，不要依赖 `append` 是否触发扩容。

```go
dst := make([]int, len(src))
copy(dst, src)
```

### 10. 切片传参和切片指针传参的区别

Go 只有值传递。传切片时会复制切片头，所以函数内修改 `s[i]` 通常会影响共享底层数组；但函数内对切片头本身的修改，例如重新赋值或改变 len，不会自动写回调用者。

若希望函数修改调用者的切片头，可传 `*[]T`；若仅需返回新切片，通常直接返回结果更清晰。

## Map 与哈希表

### 11. 哈希冲突是什么，如何处理

哈希函数可能把不同 key 映射到相同位置，这就是哈希冲突。常见解决方式包括拉链法和开放寻址法；Go map 使用桶及溢出桶等机制组织冲突元素。

### 12. Go Map 的底层结构

Go map 的核心结构可简化理解为 `hmap` 与 bucket（常见资料称 `bmap`）：

- 哈希值低位用于定位 bucket
- 哈希值高 8 位作为 tophash，辅助快速比较
- bucket 中保存多组 key/value，并通过溢出桶扩展
- 扩容期间会保留旧桶并逐步迁移数据

具体字段和实现细节可能随 Go 版本变化，应把它理解为帮助分析性能与行为的模型，而非稳定 API。

### 13. Map 为什么会扩容

负载因子过高时，为控制平均查找成本，map 会进行增长；溢出桶过多而键值对并不很多时，也可能进行等量重新整理。增长不是简单地按“每次固定翻倍”理解，具体策略以当前 Go runtime 实现为准。

### 14. Map 的查找过程

1. 对 key 计算哈希值。
2. 根据桶数量和哈希值定位 bucket。
3. 用高 8 位 tophash 缩小候选范围，再比较完整 key。
4. 必要时继续检查溢出桶；扩容期间还可能检查旧桶。
5. map 的遍历顺序不保证稳定，不应依赖它实现业务逻辑。

## Channel

### 15. Channel 的作用

channel 用于 goroutine 之间传递数据与同步信号，是 Go 实践 CSP 并发模型的重要工具。

```go
ch := make(chan int)    // 无缓冲
buffered := make(chan int, 8) // 有缓冲
```

无缓冲发送与接收会形成直接同步；有缓冲 channel 在缓冲区未满或未空时可减少阻塞，但不等于“完全异步”。

### 16. nil 和已关闭 Channel 的行为

| 操作 | nil channel | 已关闭 channel |
|---|---|---|
| 发送 | 永久阻塞 | panic |
| 接收 | 永久阻塞 | 缓冲区数据读完后返回零值，`ok=false` |
| 关闭 | panic | 再次关闭会 panic |

### 17. Channel 的环形缓冲区

有缓冲 channel 使用固定容量区域保存尚未接收的元素，并通过发送、接收位置记录读写进度。可把它简化为：

```text
buffer: [ A | B | C | ... ]
          ↑ recvx
                  ↑ sendx

接收后推进 recvx，发送后推进 sendx；到达末尾后回到开头。
```

这解释了固定容量 channel 为什么能按 FIFO 顺序循环使用缓冲区；无需依赖具体字段名编写业务代码。

## 参考资料

- [Go 语言规范](https://go.dev/ref/spec)
- [Go 面试题原始资料](https://www.cnblogs.com/mayanan/p/15836710.html)
