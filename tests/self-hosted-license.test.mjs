import assert from "node:assert/strict";
import test from "node:test";
import { loadApp } from "./helpers/real-db.mjs";

const { app, newDatabase } = await loadApp(
	"self-hosted-license",
	`export { getLicenseStatus, getLicenseEntitlements, activateLicense, deactivateLicense } from "./src/lib/licenses/service.ts";
	 export { getAccountSeatError } from "./src/lib/licenses/seats.ts";
	 export { isTeamMailboxSharingEnabled } from "./src/lib/mailboxes/access-utils.ts";`,
);

test("self-hosted installs unlock Business features and unlimited seats without Paymug", async (t) => {
	const { env, db } = await newDatabase(t);
	const status = await app.getLicenseStatus(env);
	assert.equal(status.plan, "business");
	assert.equal(status.state, "active");
	assert.equal(status.active, true);
	assert.equal(status.seatLimit, null);

	const entitlements = await app.getLicenseEntitlements(env);
	assert.equal(entitlements.plan, "business");
	assert.equal(entitlements.canCustomizeBranding, true);
	assert.equal(entitlements.canManageAccounts, true);
	assert.equal(entitlements.canShareMailboxes, true);
	assert.equal(entitlements.canForwardEmail, true);
	assert.equal(entitlements.accountSeatLimit, null);

	assert.equal(await app.getAccountSeatError(env), null);
	assert.equal(await app.isTeamMailboxSharingEnabled(db), true);

	const activated = await app.activateLicense(env, "unused-key", "https://mail.example.com", "pro");
	assert.equal(activated.plan, "business");
	assert.equal(activated.active, true);

	const deactivated = await app.deactivateLicense(env);
	assert.equal(deactivated.plan, "business");
	assert.equal(deactivated.active, true);
	assert.equal(deactivated.seatLimit, null);
});
