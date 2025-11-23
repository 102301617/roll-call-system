# 算法说明文档

## 一、加权随机点名算法

### 1.1 算法原理

加权随机点名算法采用**反比例函数**实现加权随机选择，确保积分较低的学生有更高的被选中概率。

**核心思想**：
- 积分越低，权重越高
- 权重公式：`weight = 1 / (score + 1)`
- 使用加权随机选择算法从学生列表中抽取

### 1.2 算法流程图

```
开始
  ↓
获取所有学生列表
  ↓
检查学生列表是否为空
  ↓
  ├─ 是 → 抛出错误：学生列表为空
  ↓
  └─ 否
  ↓
计算每个学生的权重
  weight[i] = 1 / (student[i].total_score + 1)
  ↓
计算总权重
  totalWeight = Σ(weight[i])
  ↓
生成随机数
  random = Math.random() * totalWeight
  ↓
遍历学生列表，累减权重
  for i in students:
    random -= weight[i]
    if random <= 0:
      返回 students[i]
  ↓
返回选中的学生
  ↓
结束
```

### 1.3 关键实现代码

**文件位置**：`server/src/utils/randomCall.ts`

```typescript
export function weightedRandomSelect(students: Student[]): Student {
  if (students.length === 0) {
    throw new Error('学生列表为空');
  }

  // 计算每个学生的权重（积分越低，权重越高）
  const weights = students.map(student => {
    const score = Math.max(0, student.total_score); // 确保非负
    return 1 / (score + 1); // 反比例函数，积分越高权重越低
  });

  // 计算总权重
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);

  // 生成随机数
  let random = Math.random() * totalWeight;

  // 根据权重选择学生
  for (let i = 0; i < students.length; i++) {
    random -= weights[i];
    if (random <= 0) {
      return students[i];
    }
  }

  // 如果由于浮点数精度问题没有选中，返回最后一个
  return students[students.length - 1];
}
```

### 1.4 算法特点

- **公平性**：积分低的学生有更多被点到的机会
- **随机性**：使用随机数确保每次结果不同
- **权重计算**：使用反比例函数，积分为0时权重最高（1.0），积分越高权重越低
- **边界处理**：处理空列表和浮点数精度问题

---

## 二、积分计算算法

### 2.1 算法原理

积分计算算法根据学生的出勤情况、重复问题表现和回答问题表现，计算本次点名的积分变化。

**积分规则**：
1. 出勤加分：到达课堂 +1分
2. 重复问题：准确重复 +0.5分，不准确 -1分
3. 回答问题：根据表现加 0.5-3分

### 2.2 算法流程图

```
开始
  ↓
输入参数：
  - isPresent: 是否到达课堂
  - repeatQuestionCorrect: 是否准确重复问题
  - answerScore: 回答问题得分
  ↓
初始化 scoreChange = 0
  ↓
判断是否到达课堂
  ↓
  ├─ 是 → scoreChange += 1
  ↓
  └─ 否 → scoreChange += 0
  ↓
判断是否记录重复问题
  ↓
  ├─ 已记录
  │   ↓
  │   判断是否准确重复
  │   ↓
  │   ├─ 是 → scoreChange += 0.5
  │   ↓
  │   └─ 否 → scoreChange -= 1
  ↓
  └─ 未记录 → scoreChange += 0
  ↓
判断是否有回答问题得分
  ↓
  ├─ 有 (answerScore > 0) → scoreChange += answerScore
  ↓
  └─ 无 → scoreChange += 0
  ↓
返回 scoreChange
  ↓
结束
```

### 2.3 关键实现代码

**文件位置**：`server/src/utils/scoreCalculator.ts`

```typescript
export function calculateScoreChange(params: ScoreParams): number {
  let scoreChange = 0;

  // 1. 出勤加分：每点到一次且到达课堂，积分+1
  if (params.isPresent) {
    scoreChange += 1;
  }

  // 2. 重复问题得分
  if (params.repeatQuestionCorrect !== null) {
    if (params.repeatQuestionCorrect) {
      scoreChange += 0.5; // 准确重复问题+0.5分
    } else {
      scoreChange -= 1; // 否则-1分
    }
  }

  // 3. 回答问题得分（0.5-3分）
  if (params.answerScore > 0) {
    scoreChange += params.answerScore;
  }

  return scoreChange;
}
```

### 2.4 算法特点

- **模块化设计**：三个独立的加分项，互不干扰
- **灵活处理**：支持未记录的情况（null值）
- **规则清晰**：每个规则都有明确的数值定义
- **可扩展性**：易于添加新的积分规则

---

## 三、顺序点名算法

### 3.1 算法原理

顺序点名算法支持两种模式：
1. **索引模式**：按数组索引顺序点名
2. **学号模式**：从指定学号开始，连续选择多个学生

### 3.2 算法流程图

#### 3.2.1 索引模式流程图

```
开始
  ↓
输入参数：
  - students: 学生列表（已按学号排序）
  - currentIndex: 当前索引
  ↓
检查学生列表是否为空
  ↓
  ├─ 是 → 抛出错误
  ↓
  └─ 否
  ↓
计算当前索引（循环）
  index = currentIndex % students.length
  ↓
计算下一个索引
  nextIndex = (currentIndex + 1) % students.length
  ↓
返回当前学生和下一个索引
  ↓
结束
```

#### 3.2.2 学号模式流程图

```
开始
  ↓
输入参数：
  - students: 学生列表
  - startStudentId: 起始学号
  - count: 连续数量
  ↓
检查学生列表是否为空
  ↓
  ├─ 是 → 抛出错误
  ↓
  └─ 否
  ↓
查找起始学号在学生列表中的位置
  ↓
  ├─ 未找到 → 抛出错误：学号不存在
  ↓
  └─ 找到 → 记录位置 startIndex
  ↓
从 startIndex 开始，选择 count 个学生
  ↓
计算下一个学生的学号
  nextIndex = startIndex + count
  ↓
  ├─ nextIndex < students.length
  │   ↓
  │   返回下一个学号
  ↓
  └─ nextIndex >= students.length
      ↓
      返回 null（已到末尾）
  ↓
返回选中的学生列表和下一个学号
  ↓
结束
```

### 3.3 关键实现代码

**文件位置**：`server/src/utils/randomCall.ts`

```typescript
// 索引模式
export function sequentialSelect(students: Student[], currentIndex: number): { 
  student: Student; 
  nextIndex: number 
} {
  if (students.length === 0) {
    throw new Error('学生列表为空');
  }

  const index = currentIndex % students.length;
  const nextIndex = (currentIndex + 1) % students.length;

  return {
    student: students[index],
    nextIndex
  };
}

// 学号模式
export function sequentialSelectFromId(
  students: Student[], 
  startStudentId: string, 
  count: number = 1
): { students: Student[]; nextStudentId: string | null } {
  if (students.length === 0) {
    throw new Error('学生列表为空');
  }

  // 找到起始学号的位置
  let startIndex = -1;
  for (let i = 0; i < students.length; i++) {
    if (students[i].student_id === startStudentId) {
      startIndex = i;
      break;
    }
  }

  if (startIndex === -1) {
    throw new Error(`未找到学号为 ${startStudentId} 的学生`);
  }

  // 选择连续的学生
  const selectedStudents: Student[] = [];
  for (let i = 0; i < count && (startIndex + i) < students.length; i++) {
    selectedStudents.push(students[startIndex + i]);
  }

  // 计算下一个学生的学号
  const nextIndex = startIndex + count;
  const nextStudentId = nextIndex < students.length ? students[nextIndex].student_id : null;

  return {
    students: selectedStudents,
    nextStudentId
  };
}
```

### 3.4 算法特点

- **循环机制**：索引模式支持循环点名
- **批量选择**：学号模式支持一次选择多个学生
- **边界处理**：处理数组越界和学号不存在的情况
- **灵活性**：支持两种不同的使用场景

---

## 四、算法调用流程

### 4.1 随机点名完整流程

```
用户点击"随机点名"
  ↓
前端发送请求到后端
  ↓
后端调用 weightedRandomSelect()
  ↓
计算权重并选择学生
  ↓
返回选中的学生
  ↓
前端显示动画效果（2秒）
  ↓
显示选中的学生
  ↓
用户记录点名结果
  ↓
调用 calculateScoreChange() 计算积分
  ↓
更新学生积分到数据库
  ↓
完成
```

### 4.2 积分计算调用流程

```
用户填写点名结果表单
  ↓
提交表单数据
  ↓
后端接收数据：
  - is_present: 是否到达
  - repeat_question_correct: 是否准确重复
  - answer_score: 回答问题得分
  ↓
调用 calculateScoreChange()
  ↓
计算积分变化
  ↓
更新学生总积分
  ↓
创建点名记录
  ↓
返回更新后的学生信息
  ↓
前端刷新显示
  ↓
完成
```

---

## 五、算法复杂度分析

### 5.1 加权随机点名算法

- **时间复杂度**：O(n)，其中 n 为学生数量
  - 计算权重：O(n)
  - 计算总权重：O(n)
  - 选择学生：O(n)（最坏情况）
- **空间复杂度**：O(n)
  - 存储权重数组

### 5.2 积分计算算法

- **时间复杂度**：O(1)
  - 固定次数的条件判断和加法运算
- **空间复杂度**：O(1)
  - 只使用固定数量的变量

### 5.3 顺序点名算法

- **索引模式**：
  - **时间复杂度**：O(1)
  - **空间复杂度**：O(1)
- **学号模式**：
  - **时间复杂度**：O(n + m)，其中 n 为学生数量，m 为选择数量
    - 查找学号：O(n)
    - 选择学生：O(m)
  - **空间复杂度**：O(m)
    - 存储选中的学生列表

---

## 六、算法优化建议

1. **加权随机点名**：
   - 如果学生数量很大，可以考虑使用二分查找优化选择过程
   - 可以缓存权重数组，避免重复计算

2. **顺序点名**：
   - 学号查找可以使用哈希表优化，将时间复杂度降至 O(1)
   - 如果学生列表已排序，可以使用二分查找

3. **积分计算**：
   - 当前算法已经是最优的，无需优化

---

## 七、重要代码片段及解释

### 7.1 加权随机点名核心算法

**代码位置**：`server/src/utils/randomCall.ts`

```typescript
// 计算每个学生的权重（积分越低，权重越高）
const weights = students.map(student => {
  const score = Math.max(0, student.total_score); // 确保非负
  return 1 / (score + 1); // 反比例函数，积分越高权重越低
});

// 计算总权重
const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);

// 生成随机数
let random = Math.random() * totalWeight;

// 根据权重选择学生
for (let i = 0; i < students.length; i++) {
  random -= weights[i];
  if (random <= 0) {
    return students[i];
  }
}
```

**关键解释**：
- **权重计算**：使用反比例函数 `1/(score+1)`，确保积分为0时权重为1，积分越高权重越低
- **加权随机**：通过累减权重的方式实现加权随机选择，时间复杂度O(n)
- **边界处理**：`Math.max(0, score)` 确保积分非负，避免除零错误
- **精度处理**：如果由于浮点数精度问题没有选中，返回最后一个学生作为兜底

**价值**：这是系统的核心公平性保证，确保积分低的学生有更多被点到的机会。

---

### 7.2 积分计算核心逻辑

**代码位置**：`server/src/utils/scoreCalculator.ts`

```typescript
export function calculateScoreChange(params: ScoreParams): number {
  let scoreChange = 0;

  // 1. 出勤加分：每点到一次且到达课堂，积分+1
  if (params.isPresent) {
    scoreChange += 1;
  }

  // 2. 重复问题得分
  if (params.repeatQuestionCorrect !== null) {
    if (params.repeatQuestionCorrect) {
      scoreChange += 0.5; // 准确重复问题+0.5分
    } else {
      scoreChange -= 1; // 否则-1分
    }
  }

  // 3. 回答问题得分（0.5-3分）
  if (params.answerScore > 0) {
    scoreChange += params.answerScore;
  }

  return scoreChange;
}
```

**关键解释**：
- **模块化设计**：三个独立的加分项，互不干扰，易于维护和扩展
- **灵活处理**：使用 `null` 表示未记录重复问题，避免强制要求所有字段
- **规则清晰**：每个规则都有明确的数值定义，符合业务需求
- **可扩展性**：如果需要添加新的积分规则，只需添加新的判断分支

**价值**：这是积分系统的核心计算逻辑，所有积分变化都通过这个函数计算，保证了数据一致性。

---

### 7.3 数据库事务处理

**代码位置**：`server/src/models/Student.ts`

```typescript
static async updateScore(studentId: string, scoreChange: number, isRandomCall: boolean = false) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    
    // 更新积分
    await connection.query(
      'UPDATE students SET total_score = total_score + ? WHERE student_id = ?',
      [scoreChange, studentId]
    );
    
    // 如果是随机点名，增加随机点名次数
    if (isRandomCall) {
      await connection.query(
        'UPDATE students SET random_call_count = random_call_count + 1 WHERE student_id = ?',
        [studentId]
      );
    }
    
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
```

**关键解释**：
- **事务保证**：使用数据库事务确保积分更新和计数更新的原子性
- **错误处理**：如果任何操作失败，自动回滚，保证数据一致性
- **资源管理**：使用 `finally` 确保连接总是被释放，避免连接泄漏
- **条件更新**：根据点名类型决定是否更新随机点名次数

**价值**：这是数据一致性的关键保证，确保积分和统计数据的准确性。

---

### 7.4 点名结果记录完整流程

**代码位置**：`server/src/controllers/rollCallController.ts`

```typescript
// 计算积分变化
const scoreChange = calculateScoreChange({
  isPresent: is_present || false,
  repeatQuestionCorrect: repeat_question_correct !== undefined ? repeat_question_correct : null,
  answerScore: answer_score || 0
});

// 更新学生积分
await StudentModel.updateScore(
  student_id, 
  scoreChange, 
  call_type === 'random'
);

// 创建点名记录
const recordId = await RollCallRecordModel.createRecord({
  student_id,
  call_type: call_type as 'random' | 'sequential',
  is_present: is_present || false,
  repeat_question_score: repeat_question_correct === true ? 0.5 : (repeat_question_correct === false ? -1 : 0),
  answer_question_score: answer_score || 0,
  total_score_change: scoreChange
});
```

**关键解释**：
- **流程清晰**：先计算积分，再更新学生表，最后创建记录，逻辑清晰
- **数据一致性**：积分变化值同时保存在学生表和记录表中，便于追溯
- **类型安全**：使用 TypeScript 类型断言确保 `call_type` 的类型正确
- **默认值处理**：使用 `||` 和三元运算符处理可能的 undefined 值

**价值**：这是业务逻辑的核心流程，将前端输入转换为数据库记录，保证了数据的完整性和可追溯性。

---

### 7.5 顺序点名双模式支持

**代码位置**：`server/src/controllers/rollCallController.ts`

```typescript
// 支持两种模式：
// 1. 传统模式：使用 index 参数
// 2. 新模式：使用 startStudentId 和 count 参数
const startStudentId = req.query.startStudentId as string;
const count = parseInt(req.query.count as string) || 1;

if (startStudentId) {
  // 新模式：从指定学号开始，连续选择多个学生
  const { students: selectedStudents, nextStudentId } = sequentialSelectFromId(
    students, 
    startStudentId, 
    count
  );
  
  res.json({ 
    success: true, 
    data: selectedStudents.length === 1 ? selectedStudents[0] : selectedStudents,
    students: selectedStudents,
    nextStudentId,
    count: selectedStudents.length
  });
} else {
  // 传统模式：使用索引
  const currentIndex = parseInt(req.query.index as string) || 0;
  const { student, nextIndex } = sequentialSelect(students, currentIndex);
  
  res.json({ 
    success: true, 
    data: student,
    nextIndex 
  });
}
```

**关键解释**：
- **向后兼容**：同时支持新旧两种模式，不影响现有功能
- **灵活响应**：根据参数自动选择使用哪种模式
- **统一接口**：两种模式使用同一个API端点，简化前端调用
- **响应格式**：根据选择的学生数量返回不同的数据结构（单个对象或数组）

**价值**：这是系统灵活性的体现，既保持了原有功能的兼容性，又提供了新的批量选择功能。

---

### 7.6 数据空值处理

**代码位置**：`server/src/controllers/rollCallController.ts`

```typescript
// 确保 total_score 不为 null
const studentsWithScore = students.map(student => ({
  ...student,
  total_score: student.total_score ?? 0,
  random_call_count: student.random_call_count ?? 0
}));
```

**关键解释**：
- **空值合并**：使用 `??` 运算符处理 null 和 undefined
- **数据规范化**：确保所有学生都有有效的积分值，避免后续计算错误
- **扩展运算符**：使用 `...student` 保留原有属性，只覆盖需要处理的字段
- **防御性编程**：在数据进入算法前进行预处理，提高系统健壮性

**价值**：这是数据安全性的关键保证，防止空值导致的运行时错误。

---

### 7.7 Excel 文件解析

**代码位置**：`server/src/utils/excelParser.ts`

```typescript
export function parseExcelFile(buffer: Buffer): ExcelStudent[] {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  
  // 转换为JSON格式
  const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];
  
  // 获取表头
  const headers = data[0].map((h: any) => String(h).trim().toLowerCase());
  
  // 查找列索引
  const studentIdIndex = findColumnIndex(headers, ['学号', 'student_id', 'studentid', 'id']);
  const nameIndex = findColumnIndex(headers, ['姓名', 'name', '名字']);
  const majorIndex = findColumnIndex(headers, ['专业', 'major', '专业名称']);
  
  // 解析数据
  const students: ExcelStudent[] = [];
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    if (!row || row.length === 0) continue;
    
    const studentId = String(row[studentIdIndex] || '').trim();
    const name = String(row[nameIndex] || '').trim();
    
    if (studentId && name) {
      students.push({
        student_id: studentId,
        name: name,
        major: majorIndex !== -1 ? String(row[majorIndex] || '').trim() : undefined
      });
    }
  }

  return students;
}
```

**关键解释**：
- **灵活解析**：支持多种表头名称（中英文），提高用户体验
- **容错处理**：跳过空行，处理缺失字段，确保解析的健壮性
- **数据清洗**：使用 `trim()` 去除空格，`String()` 确保类型转换
- **验证机制**：只添加学号和姓名都存在的记录，保证数据质量

**价值**：这是数据导入的核心功能，支持灵活的Excel格式，降低了用户的使用门槛。

---

### 7.8 前端动画效果实现

**代码位置**：`client/src/pages/HomePage.tsx`

```typescript
// 开始动画
setIsRandomCalling(true);
setSelectedStudent(null);

// 创建动画效果：快速切换显示不同的学生名字
const animationDuration = 2000; // 动画持续2秒
const interval = 50; // 每50ms切换一次
const steps = animationDuration / interval;
let currentStep = 0;

const animationInterval = setInterval(() => {
  if (currentStep < steps) {
    // 随机选择一个学生显示（仅用于动画效果）
    const randomIndex = Math.floor(Math.random() * students.length);
    setRandomCallAnimation(students[randomIndex].name);
    currentStep++;
  } else {
    clearInterval(animationInterval);
  }
}, interval);

// 在动画进行的同时请求API
const res = await rollCallAPI.randomCall();

// 等待动画结束后显示结果
setTimeout(() => {
  if (res.data.success) {
    setSelectedStudent(res.data.data);
    setRecordModalVisible(true);
  }
  setIsRandomCalling(false);
  setRandomCallAnimation('');
}, animationDuration);
```

**关键解释**：
- **异步处理**：动画和API请求并行进行，提高用户体验
- **定时器管理**：使用 `setInterval` 和 `setTimeout` 精确控制动画时长
- **状态管理**：通过多个状态变量控制动画和结果的显示
- **资源清理**：动画结束后清理定时器和状态，避免内存泄漏

**价值**：这是用户体验的关键优化，增加了点名的趣味性和悬念感。

---

## 八、总结

本系统实现了三个核心算法：

1. **加权随机点名算法**：确保公平性，积分低的学生有更多机会
2. **积分计算算法**：根据多维度表现计算积分变化
3. **顺序点名算法**：支持灵活的按学号顺序点名

这些算法共同构成了课堂点名系统的核心功能，实现了公平、灵活、高效的点名机制。

### 代码设计亮点

1. **模块化设计**：每个功能独立封装，易于测试和维护
2. **错误处理**：完善的异常处理和边界条件检查
3. **数据一致性**：使用事务保证数据库操作的原子性
4. **用户体验**：前端动画和交互优化提升使用体验
5. **可扩展性**：代码结构清晰，易于添加新功能

