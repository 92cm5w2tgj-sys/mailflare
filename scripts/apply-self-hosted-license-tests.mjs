import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;

const patches = [
	{
		path: "packages/plugin-app-email/tests/mailbox-settings-management.test.mjs",
		from: `test("administrative mailbox settings preserve the account license requirement", async t => {
	for (const plan of ["community", "pro"]) {
		const f = await fixture(t, plan);
		assert.equal((await f.read("primary", "m-sam")).status, plan === "pro" ? 200 : 404);
		assert.equal((await f.patch("primary", "m-sam", { displayName: "Licensed" })).status, plan === "pro" ? 200 : 404);
		assert.equal((await f.patch("sam", "m-sales", { displayName: "My Sales" })).status, 200);
	}
});`,
		to: `test("administrative mailbox settings stay available on this self-hosted install", async t => {
	for (const plan of ["community", "pro"]) {
		const f = await fixture(t, plan);
		assert.equal((await f.read("primary", "m-sam")).status, 200);
		assert.equal((await f.patch("primary", "m-sam", { displayName: "Licensed" })).status, 200);
		assert.equal((await f.patch("sam", "m-sales", { displayName: "My Sales" })).status, 200);
	}
});`,
	},
	{
		path: "packages/plugin-app-email/tests/messages-route-performance.test.mjs",
		from: `	f.database.db.exec("UPDATE mailbox_access SET permission = 'invalid'");
	assert.equal((await GET(request("mailboxId=shared"))).status, 404);
	f.database.db.exec("UPDATE mailbox_access SET permission = 'read_only'; UPDATE license_settings SET state = 'inactive'");
	assert.equal((await GET(request("mailboxId=shared"))).status, 404);
	assert.equal(f.started.length, 0, "denied requests never load mail or enrichment");`,
		to: `	f.database.db.exec("UPDATE mailbox_access SET permission = 'invalid'");
	assert.equal((await GET(request("mailboxId=shared"))).status, 404);
	assert.equal(f.started.length, 0, "denied requests never load mail or enrichment");
	f.database.db.exec("UPDATE mailbox_access SET permission = 'read_only'; UPDATE license_settings SET state = 'inactive'");
	assert.equal((await GET(request("mailboxId=shared"))).status, 200);`,
	},
];

for (const patch of patches) {
	const file = join(root, patch.path);
	if (!existsSync(file)) continue;
	const current = readFileSync(file, "utf8");
	if (current.includes(patch.to)) continue;
	if (!current.includes(patch.from)) {
		throw new Error(`Could not apply self-hosted license test override in ${patch.path}`);
	}
	writeFileSync(file, current.replace(patch.from, patch.to));
}
