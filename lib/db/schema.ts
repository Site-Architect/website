import { relations, sql } from "drizzle-orm";
import { pgTable, text, integer, boolean, timestamp, index, uniqueIndex } from "drizzle-orm/pg-core";

export type Role = "user" | "admin" | "developer";

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  role: text("role").notNull().default("user"),
  emailVerified: boolean("email_verified")
    .default(false)
    .notNull(),
  image: text("image"),
  stripeCustomerId: text("stripe_customer_id"),
  maxProjects: integer("max_projects").default(2).notNull(),
  twoFactorEnabled: boolean("two_factor_enabled").default(false),
  createdAt: timestamp("created_at")
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at")
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [index("session_userId_idx").on(table.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at")
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("account_userId_idx").on(table.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at")
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)],
);

export const twoFactor = pgTable(
  "two_factor",
  {
    id: text("id").primaryKey(),
    secret: text("secret").notNull(),
    backupCodes: text("backup_codes").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [
    index("twoFactor_secret_idx").on(table.secret),
    index("twoFactor_userId_idx").on(table.userId),
  ],
);

export const projects = pgTable("projects", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  ownerId: text("owner_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  active: boolean("active")
    .default(false)
    .notNull(),
  aiCredits: integer("ai_credits").default(100).notNull(),
  submitted: boolean("submitted")
    .default(false)
    .notNull(),
  createdAt: timestamp("created_at")
    .defaultNow()
    .notNull(),
  storedDesign: text("stored_designs").default("[]"),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
});

export const projectPages = pgTable(
  "project_pages",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    isHome: boolean("is_home").default(false).notNull(),
    // Puck data JSON
    data: text("data").notNull().default('{"content":[],"root":{}}'),
    createdAt: timestamp("created_at")
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [
    index("project_pages_projectId_idx").on(table.projectId),
    uniqueIndex("project_pages_projectId_slug_uq").on(table.projectId, table.slug),
  ],
);

export const projectInvites = pgTable(
  "project_invites",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    inviterEmail: text("inviter_email").notNull(),
    inviteeEmail: text("invitee_email").notNull(),
    status: text("status", { enum: ["pending", "accepted", "declined"] })
      .notNull()
      .default("pending"),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at")
      .defaultNow()
      .notNull(),
    acceptedAt: timestamp("accepted_at"),
    expiresAt: timestamp("expires_at").notNull(),
  },
  (table) => [
    index("project_invites_projectId_idx").on(table.projectId),
    index("project_invites_inviteeEmail_idx").on(table.inviteeEmail),
    index("project_invites_token_idx").on(table.token),
  ],
);

export const projectCollaborators = pgTable(
  "project_collaborators",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    userEmail: text("user_email").notNull(),
    addedBy: text("added_by").notNull(),
    createdAt: timestamp("created_at")
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("project_collaborators_projectId_idx").on(table.projectId),
    index("project_collaborators_userEmail_idx").on(table.userEmail),
  ],
);

export const projectDescriptions = pgTable(
  "project_descriptions",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    description: text("description"), // Omschrijving tekst
    files: text("files").default("[]"), // JSON array van file objects [{url, name, size}]
    createdAt: timestamp("created_at")
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [
    uniqueIndex("project_descriptions_projectId_uq").on(table.projectId),
  ],
);

export const promptLogs = pgTable(
  "prompt_logs",
  {
    id: text("id").primaryKey(),
    pageId: text("page_id")
      .notNull()
      .references(() => projectPages.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    message: text("message").notNull(),
    inputTokens: integer("input_tokens").notNull(),
    outputTokens: integer("output_tokens").notNull(),
    creditsUsed: integer("credits_used").notNull(),
    createdAt: timestamp("created_at")
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("prompt_logs_pageId_idx").on(table.pageId),
    index("prompt_logs_userId_idx").on(table.userId),
    index("prompt_logs_createdAt_idx").on(table.createdAt),
  ],
);

export const submissionLogs = pgTable(
  "submission_logs",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    action: text("action", { enum: ["submitted", "withdrawn"] })
      .notNull(),
    createdAt: timestamp("created_at")
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("submission_logs_projectId_idx").on(table.projectId),
    index("submission_logs_userId_idx").on(table.userId),
    index("submission_logs_createdAt_idx").on(table.createdAt),
  ],
);

export const projectPhases = pgTable(
  "project_phases",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    description: text("description"), // Rich text stored as HTML or JSON
    progress: integer("progress").default(0).notNull(), // 0-100
    status: text("status", { enum: ["active", "completed"] })
      .notNull()
      .default("active"),
    order: integer("order").notNull(), // For drag-and-drop ordering
    completedAt: timestamp("completed_at"), // Set only when status becomes "completed"
    createdAt: timestamp("created_at")
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("project_phases_projectId_idx").on(table.projectId),
    index("project_phases_order_idx").on(table.order),
  ],
);

export const phaseChangeLogs = pgTable(
  "phase_change_logs",
  {
    id: text("id").primaryKey(),
    phaseId: text("phase_id")
      .notNull()
      .references(() => projectPhases.id, { onDelete: "cascade" }),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    changeType: text("change_type", {
      enum: ["created", "updated", "completed", "reactivated", "deleted"],
    }).notNull(),
    changedBy: text("changed_by")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    previousProgress: integer("previous_progress"),
    newProgress: integer("new_progress"),
    previousStatus: text("previous_status"),
    newStatus: text("new_status"),
    createdAt: timestamp("created_at")
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("phase_change_logs_phaseId_idx").on(table.phaseId),
    index("phase_change_logs_projectId_idx").on(table.projectId),
    index("phase_change_logs_createdAt_idx").on(table.createdAt),
  ],
);

export const userSettings = pgTable(
  "user_settings",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" })
      .unique(),
    language: text("language").default("nl").notNull(),
    emailNotifications: boolean("email_notifications")
      .default(true)
      .notNull(),
    projectUpdates: boolean("project_updates")
      .default(true)
      .notNull(),
    marketingEmails: boolean("marketing_emails")
      .default(false)
      .notNull(),
    twoFactorEnabled: boolean("two_factor_enabled")
      .default(false)
      .notNull(),
    sessionTimeout: integer("session_timeout").default(30).notNull(),
    createdAt: timestamp("created_at")
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [
    index("user_settings_userId_idx").on(table.userId),
  ],
);

export const userRelations = relations(user, ({ many, one }) => ({
  sessions: many(session),
  accounts: many(account),
  promptLogs: many(promptLogs),
  submissionLogs: many(submissionLogs),
  settings: one(userSettings),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  pages: many(projectPages),
  invites: many(projectInvites),
  collaborators: many(projectCollaborators),
  description: one(projectDescriptions),
  submissionLogs: many(submissionLogs),
  phases: many(projectPhases),
}));

export const submissionLogsRelations = relations(submissionLogs, ({ one }) => ({
  project: one(projects, {
    fields: [submissionLogs.projectId],
    references: [projects.id],
  }),
  user: one(user, {
    fields: [submissionLogs.userId],
    references: [user.id],
  }),
}));

export const projectDescriptionsRelations = relations(projectDescriptions, ({ one }) => ({
  project: one(projects, {
    fields: [projectDescriptions.projectId],
    references: [projects.id],
  }),
}));

export const projectPagesRelations = relations(projectPages, ({ one, many }) => ({
  project: one(projects, {
    fields: [projectPages.projectId],
    references: [projects.id],
  }),
  promptLogs: many(promptLogs),
}));

export const promptLogsRelations = relations(promptLogs, ({ one }) => ({
  page: one(projectPages, {
    fields: [promptLogs.pageId],
    references: [projectPages.id],
  }),
  user: one(user, {
    fields: [promptLogs.userId],
    references: [user.id],
  }),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, {
    fields: [session.userId],
    references: [user.id],
  }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, {
    fields: [account.userId],
    references: [user.id],
  }),
}));

export const userSettingsRelations = relations(userSettings, ({ one }) => ({
  user: one(user, {
    fields: [userSettings.userId],
    references: [user.id],
  }),
}));

export const newsletterSubscribers = pgTable("newsletter_subscribers", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name"),
  subscribed: boolean("subscribed").default(true).notNull(),
  subscribedAt: timestamp("subscribed_at")
    .defaultNow()
    .notNull(),
  lastEmailSent: timestamp("last_email_sent"),
  unsubscribedAt: timestamp("unsubscribed_at"),
  createdAt: timestamp("created_at")
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
}, (table) => [
  index("newsletter_email_idx").on(table.email),
  index("newsletter_subscribed_idx").on(table.subscribed),
]);

export const projectPhasesRelations = relations(projectPhases, ({ one, many }) => ({
  project: one(projects, {
    fields: [projectPhases.projectId],
    references: [projects.id],
  }),
  changeLogs: many(phaseChangeLogs),
}));

export const phaseChangeLogsRelations = relations(phaseChangeLogs, ({ one }) => ({
  phase: one(projectPhases, {
    fields: [phaseChangeLogs.phaseId],
    references: [projectPhases.id],
  }),
  project: one(projects, {
    fields: [phaseChangeLogs.projectId],
    references: [projects.id],
  }),
  changedByUser: one(user, {
    fields: [phaseChangeLogs.changedBy],
    references: [user.id],
  }),
}));