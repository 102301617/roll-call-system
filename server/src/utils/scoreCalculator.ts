/**
 * 积分计算工具
 */

export interface ScoreParams {
  isPresent: boolean; // 是否到达课堂
  repeatQuestionCorrect: boolean | null; // 是否准确重复问题（null表示未记录）
  answerScore: number; // 回答问题得分（0.5-3分，0表示未回答）
}

/**
 * 计算本次点名的积分变化
 */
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

