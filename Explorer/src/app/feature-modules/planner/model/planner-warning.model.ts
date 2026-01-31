export interface PlannerWarning {
  type: string;
  message: string;
  affectedBlockIds: number[];
}