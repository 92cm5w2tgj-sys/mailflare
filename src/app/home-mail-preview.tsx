import { Inbox, Mail, Search } from "@/components/icons";
import type { Translator } from "@/lib/i18n/utils";
import type { MailPreview, SidebarItem } from "./types";

export function HomeMailPreview({
	t,
	sidebarItems,
	heroMessages,
}: {
	t: Translator;
	sidebarItems: SidebarItem[];
	heroMessages: MailPreview[];
}) {
	return (
		<div className="home-preview relative overflow-hidden rounded-3xl">
			<div className="grid grid-cols-1 sm:grid-cols-[11rem_1fr]">
				<aside className="hidden flex-col gap-1 border-r border-line px-3 py-5 sm:flex">
					<div className="mb-5 flex items-center gap-3 px-3 text-fg-secondary">
						<Inbox className="h-4 w-4" />
						<span className="text-sm font-medium tracking-tight">{t("home.mockMail")}</span>
					</div>
					<div className="mb-3 flex h-10 w-fit items-center gap-2 rounded-full border border-line px-4 text-sm font-medium text-fg">
						<Mail className="h-4 w-4" />
						{t("navigation.compose")}
					</div>
					{sidebarItems.map((item) => {
						const Icon = item.icon;
						return (
							<div
								key={item.labelKey}
								className={`flex h-9 items-center justify-between rounded-xl px-3 text-sm ${
									item.active ? "bg-surface-muted font-medium text-fg" : "text-fg-muted"
								}`}
							>
								<span className="flex items-center gap-3">
									<Icon className="h-4 w-4" />
									{t(item.labelKey)}
								</span>
								{item.count && <span className="text-xs text-fg-subtle">{item.count}</span>}
							</div>
						);
					})}
				</aside>

				<div className="flex min-w-0 flex-col">
					<div className="flex h-16 items-center gap-3 px-4">
						<div className="flex h-10 flex-1 items-center gap-3 rounded-full border border-line bg-surface-subtle px-4 text-fg-muted">
							<Search className="h-4 w-4" />
							<span className="truncate text-sm">{t("search.mail")}</span>
						</div>
					</div>

					<div className="flex min-h-0 flex-1 flex-col overflow-hidden">
						<div className="home-preview-rule flex h-14 items-center justify-between border-y px-5">
							<div className="flex items-center gap-3">
								<h2 className="text-base font-medium tracking-tight text-fg">
									{t("home.mockPriority")}
								</h2>
								<span className="text-xs text-fg-subtle">18</span>
							</div>
							<span className="hidden text-xs text-fg-muted md:inline">
								{t("home.mockUpdated")}
							</span>
						</div>
						<div className="divide-y divide-line-subtle">
							{heroMessages.map((message) => (
								<div key={message.sender} className="px-5 py-3 text-sm">
									<div className="flex items-baseline justify-between gap-3">
										<span className="truncate font-medium text-fg">{message.sender}</span>
										<span className="shrink-0 text-xs tracking-wide text-fg-subtle">
											{t(message.badgeKey)}
										</span>
									</div>
									<p className="mt-1 truncate text-fg-muted">
										<span className="text-fg-secondary">{t(message.subjectKey)}</span>
										<span className="hidden md:inline">
											{" "}
											· {t(message.previewKey)}
										</span>
									</p>
								</div>
							))}
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
