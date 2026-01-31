import { pgTable, foreignKey, text, boolean, integer, timestamp, index, unique, uniqueIndex } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"



export const projects = pgTable("projects", {
	id: text().primaryKey().notNull(),
	name: text().notNull(),
	ownerId: text("owner_id").notNull(),
	active: boolean().default(false).notNull(),
	aiCredits: integer("ai_credits").default(100).notNull(),
	submitted: boolean().default(false).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	storedDesigns: text("stored_designs").default('[]'),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.ownerId],
			foreignColumns: [user.id],
			name: "projects_owner_id_user_id_fk"
		}).onDelete("cascade"),
]);

export const newsletterSubscribers = pgTable("newsletter_subscribers", {
	id: text().primaryKey().notNull(),
	email: text().notNull(),
	name: text(),
	subscribed: boolean().default(true).notNull(),
	subscribedAt: timestamp("subscribed_at", { mode: 'string' }).defaultNow().notNull(),
	lastEmailSent: timestamp("last_email_sent", { mode: 'string' }),
	unsubscribedAt: timestamp("unsubscribed_at", { mode: 'string' }),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("newsletter_email_idx").using("btree", table.email.asc().nullsLast().op("text_ops")),
	index("newsletter_subscribed_idx").using("btree", table.subscribed.asc().nullsLast().op("bool_ops")),
	unique("newsletter_subscribers_email_unique").on(table.email),
]);

export const projectDescriptions = pgTable("project_descriptions", {
	id: text().primaryKey().notNull(),
	projectId: text("project_id").notNull(),
	description: text(),
	files: text().default('[]'),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	uniqueIndex("project_descriptions_projectId_uq").using("btree", table.projectId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.projectId],
			foreignColumns: [projects.id],
			name: "project_descriptions_project_id_projects_id_fk"
		}).onDelete("cascade"),
]);

export const projectInvites = pgTable("project_invites", {
	id: text().primaryKey().notNull(),
	projectId: text("project_id").notNull(),
	inviterEmail: text("inviter_email").notNull(),
	inviteeEmail: text("invitee_email").notNull(),
	status: text().default('pending').notNull(),
	token: text().notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	acceptedAt: timestamp("accepted_at", { mode: 'string' }),
	expiresAt: timestamp("expires_at", { mode: 'string' }).notNull(),
}, (table) => [
	index("project_invites_inviteeEmail_idx").using("btree", table.inviteeEmail.asc().nullsLast().op("text_ops")),
	index("project_invites_projectId_idx").using("btree", table.projectId.asc().nullsLast().op("text_ops")),
	index("project_invites_token_idx").using("btree", table.token.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.projectId],
			foreignColumns: [projects.id],
			name: "project_invites_project_id_projects_id_fk"
		}).onDelete("cascade"),
	unique("project_invites_token_unique").on(table.token),
]);

export const projectPages = pgTable("project_pages", {
	id: text().primaryKey().notNull(),
	projectId: text("project_id").notNull(),
	name: text().notNull(),
	slug: text().notNull(),
	isHome: boolean("is_home").default(false).notNull(),
	data: text().default('{"content":[],"root":{}}').notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("project_pages_projectId_idx").using("btree", table.projectId.asc().nullsLast().op("text_ops")),
	uniqueIndex("project_pages_projectId_slug_uq").using("btree", table.projectId.asc().nullsLast().op("text_ops"), table.slug.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.projectId],
			foreignColumns: [projects.id],
			name: "project_pages_project_id_projects_id_fk"
		}).onDelete("cascade"),
]);

export const promptLogs = pgTable("prompt_logs", {
	id: text().primaryKey().notNull(),
	pageId: text("page_id").notNull(),
	userId: text("user_id").notNull(),
	message: text().notNull(),
	inputTokens: integer("input_tokens").notNull(),
	outputTokens: integer("output_tokens").notNull(),
	creditsUsed: integer("credits_used").notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("prompt_logs_createdAt_idx").using("btree", table.createdAt.asc().nullsLast().op("timestamp_ops")),
	index("prompt_logs_pageId_idx").using("btree", table.pageId.asc().nullsLast().op("text_ops")),
	index("prompt_logs_userId_idx").using("btree", table.userId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.pageId],
			foreignColumns: [projectPages.id],
			name: "prompt_logs_page_id_project_pages_id_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "prompt_logs_user_id_user_id_fk"
		}).onDelete("cascade"),
]);

export const session = pgTable("session", {
	id: text().primaryKey().notNull(),
	expiresAt: timestamp("expires_at", { mode: 'string' }).notNull(),
	token: text().notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
	ipAddress: text("ip_address"),
	userAgent: text("user_agent"),
	userId: text("user_id").notNull(),
}, (table) => [
	index("session_userId_idx").using("btree", table.userId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "session_user_id_user_id_fk"
		}).onDelete("cascade"),
	unique("session_token_unique").on(table.token),
]);

export const account = pgTable("account", {
	id: text().primaryKey().notNull(),
	accountId: text("account_id").notNull(),
	providerId: text("provider_id").notNull(),
	userId: text("user_id").notNull(),
	accessToken: text("access_token"),
	refreshToken: text("refresh_token"),
	idToken: text("id_token"),
	accessTokenExpiresAt: timestamp("access_token_expires_at", { mode: 'string' }),
	refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { mode: 'string' }),
	scope: text(),
	password: text(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("account_userId_idx").using("btree", table.userId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "account_user_id_user_id_fk"
		}).onDelete("cascade"),
]);

export const submissionLogs = pgTable("submission_logs", {
	id: text().primaryKey().notNull(),
	projectId: text("project_id").notNull(),
	userId: text("user_id").notNull(),
	action: text().notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("submission_logs_createdAt_idx").using("btree", table.createdAt.asc().nullsLast().op("timestamp_ops")),
	index("submission_logs_projectId_idx").using("btree", table.projectId.asc().nullsLast().op("text_ops")),
	index("submission_logs_userId_idx").using("btree", table.userId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.projectId],
			foreignColumns: [projects.id],
			name: "submission_logs_project_id_projects_id_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "submission_logs_user_id_user_id_fk"
		}).onDelete("cascade"),
]);

export const user = pgTable("user", {
	id: text().primaryKey().notNull(),
	name: text().notNull(),
	email: text().notNull(),
	role: text().default('user').notNull(),
	emailVerified: boolean("email_verified").default(false).notNull(),
	image: text(),
	stripeCustomerId: text("stripe_customer_id"),
	maxProjects: integer("max_projects").default(2).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
	twoFactorEnabled: boolean("two_factor_enabled").default(false),
}, (table) => [
	unique("user_email_unique").on(table.email),
]);

export const verification = pgTable("verification", {
	id: text().primaryKey().notNull(),
	identifier: text().notNull(),
	value: text().notNull(),
	expiresAt: timestamp("expires_at", { mode: 'string' }).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("verification_identifier_idx").using("btree", table.identifier.asc().nullsLast().op("text_ops")),
]);

export const userSettings = pgTable("user_settings", {
	id: text().primaryKey().notNull(),
	userId: text("user_id").notNull(),
	language: text().default('nl').notNull(),
	emailNotifications: boolean("email_notifications").default(true).notNull(),
	projectUpdates: boolean("project_updates").default(true).notNull(),
	marketingEmails: boolean("marketing_emails").default(false).notNull(),
	twoFactorEnabled: boolean("two_factor_enabled").default(false).notNull(),
	sessionTimeout: integer("session_timeout").default(30).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("user_settings_userId_idx").using("btree", table.userId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "user_settings_user_id_user_id_fk"
		}).onDelete("cascade"),
	unique("user_settings_user_id_unique").on(table.userId),
]);

export const projectCollaborators = pgTable("project_collaborators", {
	id: text().primaryKey().notNull(),
	projectId: text("project_id").notNull(),
	userEmail: text("user_email").notNull(),
	addedBy: text("added_by").notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("project_collaborators_projectId_idx").using("btree", table.projectId.asc().nullsLast().op("text_ops")),
	index("project_collaborators_userEmail_idx").using("btree", table.userEmail.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.projectId],
			foreignColumns: [projects.id],
			name: "project_collaborators_project_id_projects_id_fk"
		}).onDelete("cascade"),
]);

export const twoFactor = pgTable("two_factor", {
	id: text().primaryKey().notNull(),
	secret: text().notNull(),
	backupCodes: text("backup_codes").notNull(),
	userId: text("user_id").notNull(),
}, (table) => [
	index("twoFactor_secret_idx").using("btree", table.secret.asc().nullsLast().op("text_ops")),
	index("twoFactor_userId_idx").using("btree", table.userId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "two_factor_user_id_user_id_fk"
		}).onDelete("cascade"),
]);
