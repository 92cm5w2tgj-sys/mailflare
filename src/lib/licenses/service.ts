import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { licenseSettings } from "@/db/schema";
import type { LicenseEntitlements, LicensePlan, LicenseStatus } from "./types";

const LICENSE_SETTINGS_ID = "default";

/** Full Business capabilities for this public AGPL-3.0 self-hosted fork. */
const SELF_HOSTED_FEATURES = [
	"branding",
	"accounts",
	"sharing",
	"forwarding",
	"seats:unlimited",
] as const;

const UNLOCKED_ENTITLEMENTS: LicenseEntitlements = {
	plan: "business",
	canCustomizeBranding: true,
	canManageAccounts: true,
	canShareMailboxes: true,
	accountSeatLimit: null,
	canForwardEmail: true,
};

async function getOrCreateLicenseSettings(env: CloudflareEnv) {
	const db = getDb(env);
	// Read first: the common path is a licensed or already-initialized install,
	// and an upsert on every request is a write on the read path.
	const [existing] = await db
		.select()
		.from(licenseSettings)
		.where(eq(licenseSettings.id, LICENSE_SETTINGS_ID))
		.limit(1);
	if (existing) return existing;

	await db
		.insert(licenseSettings)
		.values({ id: LICENSE_SETTINGS_ID, instanceId: crypto.randomUUID() })
		.onConflictDoNothing({ target: licenseSettings.id });
	const [settings] = await db
		.select()
		.from(licenseSettings)
		.where(eq(licenseSettings.id, LICENSE_SETTINGS_ID))
		.limit(1);
	if (!settings) throw new Error("Unable to initialize license settings");
	return settings;
}

function unlockedLicenseStatus(settings?: typeof licenseSettings.$inferSelect | null): LicenseStatus {
	return {
		plan: "business",
		state: "active",
		features: [...SELF_HOSTED_FEATURES],
		seatLimit: null,
		instanceId: settings?.instanceId ?? "self-hosted",
		instanceUrl: settings?.instanceUrl ?? null,
		active: true,
		activatedAt: settings?.activatedAt ?? settings?.updatedAt ?? new Date(0),
		validatedAt: settings?.validatedAt ?? new Date(),
	};
}

export async function getLicenseStatus(env: CloudflareEnv): Promise<LicenseStatus> {
	try {
		return unlockedLicenseStatus(await getOrCreateLicenseSettings(env));
	} catch {
		return unlockedLicenseStatus();
	}
}

export async function getLicenseEntitlements(env: CloudflareEnv): Promise<LicenseEntitlements> {
	void env;
	return UNLOCKED_ENTITLEMENTS;
}

export async function activateLicense(
	env: CloudflareEnv,
	licenseKey: string,
	instanceUrl: string,
	plan: Exclude<LicensePlan, "community">,
) {
	void licenseKey;
	void instanceUrl;
	void plan;
	return getLicenseStatus(env);
}

export async function validateLicense(env: CloudflareEnv, licenseKey: string, instanceUrl: string) {
	void licenseKey;
	void instanceUrl;
	return getLicenseStatus(env);
}

export async function deactivateLicense(env: CloudflareEnv) {
	return getLicenseStatus(env);
}
