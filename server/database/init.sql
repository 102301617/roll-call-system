-- 创建数据库
CREATE DATABASE IF NOT EXISTS roll_call_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE roll_call_db;

-- 学生表
CREATE TABLE IF NOT EXISTS students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id VARCHAR(50) UNIQUE NOT NULL COMMENT '学号',
    name VARCHAR(100) NOT NULL COMMENT '姓名',
    major VARCHAR(100) COMMENT '专业',
    total_score DECIMAL(10, 2) DEFAULT 0 COMMENT '总积分',
    random_call_count INT DEFAULT 0 COMMENT '随机点名次数',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_student_id (student_id),
    INDEX idx_total_score (total_score)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 点名记录表
CREATE TABLE IF NOT EXISTS roll_call_records (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id VARCHAR(50) NOT NULL COMMENT '学号',
    call_type ENUM('random', 'sequential') NOT NULL COMMENT '点名类型：random-随机，sequential-顺序',
    is_present BOOLEAN DEFAULT FALSE COMMENT '是否到达课堂',
    repeat_question_score DECIMAL(3, 1) DEFAULT 0 COMMENT '重复问题得分：0.5或-1',
    answer_question_score DECIMAL(3, 1) DEFAULT 0 COMMENT '回答问题得分：0.5-3',
    total_score_change DECIMAL(5, 2) DEFAULT 0 COMMENT '本次积分变化',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE,
    INDEX idx_student_id (student_id),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

