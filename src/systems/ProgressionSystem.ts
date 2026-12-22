export interface ProgressionState {
  level: number;
  experience: number;
  totalExperience: number;
}

export class ProgressionSystem {
  private state: ProgressionState = { level: 1, experience: 0, totalExperience: 0 };

  /** XP required to advance from the supplied level. */
  static experienceToNextLevel(level: number): number {
    return 100 + Math.max(0, level - 1) * 50;
  }

  awardExperience(amount: number): number {
    if (!Number.isInteger(amount) || amount < 0) throw new Error('Experience must be a non-negative integer.');
    this.state.totalExperience += amount;
    this.state.experience += amount;
    let levelsGained = 0;
    while (this.state.experience >= ProgressionSystem.experienceToNextLevel(this.state.level)) {
      this.state.experience -= ProgressionSystem.experienceToNextLevel(this.state.level);
      this.state.level += 1;
      levelsGained += 1;
    }
    return levelsGained;
  }

  getState(): ProgressionState {
    return { ...this.state };
  }

  restore(state: ProgressionState): boolean {
    if (!state || !Number.isInteger(state.level) || state.level < 1 ||
      !Number.isInteger(state.experience) || state.experience < 0 ||
      !Number.isInteger(state.totalExperience) || state.totalExperience < 0 ||
      state.experience >= ProgressionSystem.experienceToNextLevel(state.level)) return false;
    this.state = { ...state };
    return true;
  }
}
