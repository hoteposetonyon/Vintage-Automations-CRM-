CREATE TABLE `crmAuditLogs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`actorUserId` int,
	`actorType` enum('user','system','webhook') NOT NULL DEFAULT 'user',
	`entityType` varchar(80) NOT NULL,
	`entityId` varchar(80),
	`action` varchar(120) NOT NULL,
	`outcome` enum('allowed','denied','succeeded','failed','queued') NOT NULL,
	`detail` text NOT NULL,
	`metadata` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `crmAuditLogs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `crmAutomationJobs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`ruleId` int NOT NULL,
	`jobKind` enum('schedule','retry_sweep','reconciliation') NOT NULL DEFAULT 'schedule',
	`cronExpression` varchar(120),
	`heartbeatTaskUid` varchar(160),
	`enabled` boolean NOT NULL DEFAULT true,
	`lastExecutedAt` timestamp,
	`nextExecutionAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmAutomationJobs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `crmAutomationRules` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`createdByUserId` int NOT NULL,
	`updatedByUserId` int,
	`name` varchar(160) NOT NULL,
	`description` text,
	`status` enum('draft','active','paused','archived') NOT NULL DEFAULT 'draft',
	`triggerType` enum('new_contact','deal_stage_change','task_overdue','form_submission','webhook','schedule') NOT NULL,
	`conditions` text NOT NULL,
	`actions` text NOT NULL,
	`requiresApproval` boolean NOT NULL DEFAULT true,
	`scheduleCron` varchar(120),
	`heartbeatTaskUid` varchar(160),
	`lastRunAt` timestamp,
	`nextRunAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmAutomationRules_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `crmAutomationRuns` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`ruleId` int NOT NULL,
	`initiatedByUserId` int,
	`status` enum('queued','running','succeeded','needs_approval','failed','cancelled') NOT NULL DEFAULT 'queued',
	`triggerEvent` text NOT NULL,
	`inputSnapshot` text NOT NULL,
	`result` text,
	`errorDetail` text,
	`startedAt` timestamp,
	`completedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmAutomationRuns_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `crmDeadLetterQueue` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`jobId` int NOT NULL,
	`reason` text NOT NULL,
	`payload` text NOT NULL,
	`status` enum('open','requeued','discarded') NOT NULL DEFAULT 'open',
	`resolvedByUserId` int,
	`resolvedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmDeadLetterQueue_id` PRIMARY KEY(`id`),
	CONSTRAINT `crmDeadLetterQueue_job_unique` UNIQUE(`jobId`)
);
--> statement-breakpoint
CREATE TABLE `crmImportBatches` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`createdByUserId` int NOT NULL,
	`fileName` varchar(255) NOT NULL,
	`status` enum('draft','validated','importing','completed','failed') NOT NULL DEFAULT 'draft',
	`mapping` text NOT NULL,
	`assignment` text NOT NULL,
	`totalRows` int NOT NULL DEFAULT 0,
	`importedRows` int NOT NULL DEFAULT 0,
	`rejectedRows` int NOT NULL DEFAULT 0,
	`errors` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmImportBatches_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `crmJobQueue` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`ruleId` int,
	`runId` int,
	`actionType` varchar(80) NOT NULL,
	`payload` text NOT NULL,
	`status` enum('queued','processing','retry_wait','awaiting_approval','completed','failed','dead_letter','cancelled') NOT NULL DEFAULT 'queued',
	`attempts` int NOT NULL DEFAULT 0,
	`maxAttempts` int NOT NULL DEFAULT 3,
	`availableAt` timestamp NOT NULL DEFAULT (now()),
	`lockedAt` timestamp,
	`leaseId` varchar(80),
	`requiresApproval` boolean NOT NULL DEFAULT false,
	`approvedByUserId` int,
	`approvedAt` timestamp,
	`lastError` text,
	`completedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmJobQueue_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `crmOrgInvitations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`email` varchar(320) NOT NULL,
	`role` enum('admin','member','viewer') NOT NULL DEFAULT 'member',
	`token` varchar(128) NOT NULL,
	`status` enum('pending','accepted','revoked','expired') NOT NULL DEFAULT 'pending',
	`invitedByUserId` int NOT NULL,
	`acceptedByUserId` int,
	`expiresAt` timestamp NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmOrgInvitations_id` PRIMARY KEY(`id`),
	CONSTRAINT `crmOrgInvitations_token_unique` UNIQUE(`token`)
);
--> statement-breakpoint
CREATE TABLE `crmOrgMembers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`userId` int NOT NULL,
	`role` enum('owner','admin','member','viewer') NOT NULL DEFAULT 'member',
	`status` enum('invited','active','suspended') NOT NULL DEFAULT 'active',
	`invitedByUserId` int,
	`joinedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmOrgMembers_id` PRIMARY KEY(`id`),
	CONSTRAINT `crmOrgMembers_organization_user_unique` UNIQUE(`organizationId`,`userId`)
);
--> statement-breakpoint
CREATE TABLE `crmOrganizations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(160) NOT NULL,
	`slug` varchar(120) NOT NULL,
	`createdByUserId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmOrganizations_id` PRIMARY KEY(`id`),
	CONSTRAINT `crmOrganizations_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
ALTER TABLE `crmActivities` ADD `organizationId` int;--> statement-breakpoint
ALTER TABLE `crmActivities` ADD `actorUserId` int;--> statement-breakpoint
ALTER TABLE `crmContacts` ADD `organizationId` int;--> statement-breakpoint
ALTER TABLE `crmContacts` ADD `ownerUserId` int;--> statement-breakpoint
ALTER TABLE `crmDeals` ADD `organizationId` int;--> statement-breakpoint
ALTER TABLE `crmDeals` ADD `ownerUserId` int;--> statement-breakpoint
ALTER TABLE `crmFollowUps` ADD `organizationId` int;--> statement-breakpoint
ALTER TABLE `crmFollowUps` ADD `createdByUserId` int;--> statement-breakpoint
ALTER TABLE `crmFollowUps` ADD `approvedByUserId` int;--> statement-breakpoint
ALTER TABLE `crmTasks` ADD `organizationId` int;--> statement-breakpoint
ALTER TABLE `crmTasks` ADD `ownerUserId` int;--> statement-breakpoint
CREATE INDEX `crmAuditLogs_org_created_idx` ON `crmAuditLogs` (`organizationId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `crmAuditLogs_entity_idx` ON `crmAuditLogs` (`entityType`,`entityId`);--> statement-breakpoint
CREATE INDEX `crmAutomationJobs_rule_idx` ON `crmAutomationJobs` (`ruleId`);--> statement-breakpoint
CREATE INDEX `crmAutomationRules_org_status_idx` ON `crmAutomationRules` (`organizationId`,`status`);--> statement-breakpoint
CREATE INDEX `crmAutomationRules_org_trigger_idx` ON `crmAutomationRules` (`organizationId`,`triggerType`);--> statement-breakpoint
CREATE INDEX `crmAutomationRuns_org_created_idx` ON `crmAutomationRuns` (`organizationId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `crmAutomationRuns_rule_created_idx` ON `crmAutomationRuns` (`ruleId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `crmDeadLetterQueue_org_status_idx` ON `crmDeadLetterQueue` (`organizationId`,`status`);--> statement-breakpoint
CREATE INDEX `crmImportBatches_org_created_idx` ON `crmImportBatches` (`organizationId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `crmJobQueue_status_available_idx` ON `crmJobQueue` (`status`,`availableAt`);--> statement-breakpoint
CREATE INDEX `crmJobQueue_org_created_idx` ON `crmJobQueue` (`organizationId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `crmJobQueue_run_idx` ON `crmJobQueue` (`runId`);--> statement-breakpoint
CREATE INDEX `crmOrgInvitations_org_status_idx` ON `crmOrgInvitations` (`organizationId`,`status`);--> statement-breakpoint
CREATE INDEX `crmOrgInvitations_email_idx` ON `crmOrgInvitations` (`email`);--> statement-breakpoint
CREATE INDEX `crmOrgMembers_user_idx` ON `crmOrgMembers` (`userId`);--> statement-breakpoint
CREATE INDEX `crmActivities_org_created_idx` ON `crmActivities` (`organizationId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `crmActivities_contact_created_idx` ON `crmActivities` (`contactId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `crmContacts_org_updated_idx` ON `crmContacts` (`organizationId`,`updatedAt`);--> statement-breakpoint
CREATE INDEX `crmContacts_owner_idx` ON `crmContacts` (`ownerUserId`);--> statement-breakpoint
CREATE INDEX `crmDeals_org_updated_idx` ON `crmDeals` (`organizationId`,`updatedAt`);--> statement-breakpoint
CREATE INDEX `crmDeals_org_stage_idx` ON `crmDeals` (`organizationId`,`stage`);--> statement-breakpoint
CREATE INDEX `crmFollowUps_org_status_idx` ON `crmFollowUps` (`organizationId`,`status`);--> statement-breakpoint
CREATE INDEX `crmTasks_org_status_idx` ON `crmTasks` (`organizationId`,`status`);--> statement-breakpoint
CREATE INDEX `crmTasks_org_updated_idx` ON `crmTasks` (`organizationId`,`updatedAt`);
