import type { AppDatabase } from "@/db";

export async function isTeamMailboxSharingEnabled(db: AppDatabase): Promise<boolean> {
	void db;
	// This public AGPL-3.0 self-hosted fork ships with Team/Business mailbox sharing unlocked.
	return true;
}
