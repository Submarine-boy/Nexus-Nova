export type QuestStatus = 'not-started' | 'active' | 'complete';

export class QuestSystem {
  private status: QuestStatus = 'not-started';
  private targetDefeated = false;

  start(): void {
    if (this.status === 'not-started') this.status = 'active';
  }

  recordTargetDefeated(): void {
    if (this.status === 'active') this.targetDefeated = true;
  }

  complete(): void {
    if (this.status === 'active' && this.targetDefeated) this.status = 'complete';
  }

  restore(status: QuestStatus, targetDefeated: boolean): boolean {
    if (!['not-started', 'active', 'complete'].includes(status) ||
      (status === 'not-started' && targetDefeated) ||
      (status === 'complete' && !targetDefeated)) return false;
    this.status = status;
    this.targetDefeated = targetDefeated;
    return true;
  }

  isStarted(): boolean { return this.status !== 'not-started'; }
  isComplete(): boolean { return this.status === 'complete'; }
  hasDefeatedTarget(): boolean { return this.targetDefeated; }
  getStatus(): QuestStatus { return this.status; }

  getObjective(): string {
    if (this.status === 'not-started') return 'Find Elder Mara';
    if (this.status === 'complete') return 'The Awakening — Complete';
    return this.targetDefeated ? 'Return to Elder Mara' : 'Defeat the Hollowed';
  }
}
