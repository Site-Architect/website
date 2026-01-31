import { relations } from "drizzle-orm/relations";
import { user, projects, projectDescriptions, projectInvites, projectPages, promptLogs, session, account, submissionLogs, userSettings, projectCollaborators, twoFactor } from "./schema";

export const projectsRelations = relations(projects, ({one, many}) => ({
	user: one(user, {
		fields: [projects.ownerId],
		references: [user.id]
	}),
	projectDescriptions: many(projectDescriptions),
	projectInvites: many(projectInvites),
	projectPages: many(projectPages),
	submissionLogs: many(submissionLogs),
	projectCollaborators: many(projectCollaborators),
}));

export const userRelations = relations(user, ({many}) => ({
	projects: many(projects),
	promptLogs: many(promptLogs),
	sessions: many(session),
	accounts: many(account),
	submissionLogs: many(submissionLogs),
	userSettings: many(userSettings),
	twoFactors: many(twoFactor),
}));

export const projectDescriptionsRelations = relations(projectDescriptions, ({one}) => ({
	project: one(projects, {
		fields: [projectDescriptions.projectId],
		references: [projects.id]
	}),
}));

export const projectInvitesRelations = relations(projectInvites, ({one}) => ({
	project: one(projects, {
		fields: [projectInvites.projectId],
		references: [projects.id]
	}),
}));

export const projectPagesRelations = relations(projectPages, ({one, many}) => ({
	project: one(projects, {
		fields: [projectPages.projectId],
		references: [projects.id]
	}),
	promptLogs: many(promptLogs),
}));

export const promptLogsRelations = relations(promptLogs, ({one}) => ({
	projectPage: one(projectPages, {
		fields: [promptLogs.pageId],
		references: [projectPages.id]
	}),
	user: one(user, {
		fields: [promptLogs.userId],
		references: [user.id]
	}),
}));

export const sessionRelations = relations(session, ({one}) => ({
	user: one(user, {
		fields: [session.userId],
		references: [user.id]
	}),
}));

export const accountRelations = relations(account, ({one}) => ({
	user: one(user, {
		fields: [account.userId],
		references: [user.id]
	}),
}));

export const submissionLogsRelations = relations(submissionLogs, ({one}) => ({
	project: one(projects, {
		fields: [submissionLogs.projectId],
		references: [projects.id]
	}),
	user: one(user, {
		fields: [submissionLogs.userId],
		references: [user.id]
	}),
}));

export const userSettingsRelations = relations(userSettings, ({one}) => ({
	user: one(user, {
		fields: [userSettings.userId],
		references: [user.id]
	}),
}));

export const projectCollaboratorsRelations = relations(projectCollaborators, ({one}) => ({
	project: one(projects, {
		fields: [projectCollaborators.projectId],
		references: [projects.id]
	}),
}));

export const twoFactorRelations = relations(twoFactor, ({one}) => ({
	user: one(user, {
		fields: [twoFactor.userId],
		references: [user.id]
	}),
}));