import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { heroMessages, sidebarItems } from "./utils";
import { getServerTranslator } from "@/lib/i18n/server";
import { getCurrentUser } from "@/lib/auth/cookies";
import { getEnv } from "@/lib/cloudflare";
import { getLandingPath } from "@/lib/apps/landing";
import { LanguageSelector } from "@/components/language-selector";
import { getHomeBranding } from "./home-server-utils";
import { HomeAuthProvider } from "./home-auth";
import { HomeHeaderActions } from "./home-header-actions";
import { HomeHeroActions } from "./home-hero-actions";
import { HomeMailPreview } from "./home-mail-preview";
import "./home-landing.css";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
	const branding = await getHomeBranding();
	return {
		title: branding.appName,
		icons: { icon: branding.hasCustomIcon ? "/api/branding/icon" : "/icon-96.png" },
	};
}

export default async function HomePage() {
	const [branding, t, sessionUser] = await Promise.all([
		getHomeBranding(),
		getServerTranslator(),
		// A session lookup failure must not take down the public landing page.
		getCurrentUser(getEnv()).catch(() => null),
	]);
	// Signed-in users skip the landing page; the inbox restores their last-used mailbox.
	if (sessionUser && !sessionUser.disabled) redirect(await getLandingPath(getEnv(), sessionUser));

	// Render the signed-in account from the server response so the header does not
	// wait for hydration and an /api/auth/me round trip before showing it.
	const initialUser = sessionUser
		? {
			id: sessionUser.id,
			email: sessionUser.email,
			name: sessionUser.name,
			role: sessionUser.role,
			hasAvatar: !!sessionUser.avatarKey,
			calendarEnabled: sessionUser.calendarEnabled,
			driveEnabled: sessionUser.driveEnabled,
		}
		: null;

	return (
		<HomeAuthProvider initialUser={initialUser}>
			<div className="home-landing safe-area min-h-dvh bg-canvas text-fg">
				<header className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
					<Link
						href="/"
						className="flex min-w-0 items-center gap-3"
						aria-label={t("home.homeLabel", { app: branding.appName })}
					>
						<img src={branding.hasCustomIcon ? "/api/branding/icon" : "/icon-96.png"} height={32} width={32} alt="" className="shrink-0" />
						<span className="truncate text-sm font-medium tracking-tight text-fg max-w-28 sm:max-w-none">
							{branding.appName}
						</span>
					</Link>

					<div className="flex shrink-0 items-center gap-2">
						<div className="home-language">
							<LanguageSelector variant="text" />
						</div>
						<HomeHeaderActions />
					</div>
				</header>

				<main>
					<section className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 pb-16 pt-10 sm:px-6 md:pt-16 lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-[0.92fr_1.08fr] lg:gap-16 lg:px-8 lg:pb-16 lg:pt-8">
						<div className="flex max-w-xl flex-col justify-center">
							<p className="mb-6 text-xs font-medium uppercase tracking-widest text-fg-muted">
								{t("home.badge")}
							</p>
							<h1 className="text-4xl font-medium leading-[1.05] tracking-tight text-fg sm:text-5xl lg:text-6xl">
								{t("home.headline")}
							</h1>
							<p className="mt-6 max-w-lg text-base leading-7 text-fg-secondary sm:text-lg sm:leading-8">
								{t("home.subheadline")}
							</p>
							<HomeHeroActions />
						</div>

						<HomeMailPreview t={t} sidebarItems={sidebarItems} heroMessages={heroMessages} />
					</section>
				</main>
			</div>
		</HomeAuthProvider>
	);
}
