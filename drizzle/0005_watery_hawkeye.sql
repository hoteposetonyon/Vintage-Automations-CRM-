CREATE TABLE `crmSocialApprovalReminders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`postId` int NOT NULL,
	`createdByUserId` int NOT NULL,
	`dueAt` timestamp NOT NULL,
	`status` enum('pending','due','acknowledged','cancelled') NOT NULL DEFAULT 'pending',
	`note` varchar(500),
	`acknowledgedByUserId` int,
	`acknowledgedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmSocialApprovalReminders_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `crmSocialCampaignBriefs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`campaignId` int NOT NULL,
	`createdByUserId` int NOT NULL,
	`targetAudience` text,
	`keyMessage` text,
	`callToAction` text,
	`voiceAndTone` text,
	`keywords` text NOT NULL,
	`approvalDeadlineAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmSocialCampaignBriefs_id` PRIMARY KEY(`id`),
	CONSTRAINT `crmSocialCampaignBriefs_campaign_unique` UNIQUE(`campaignId`)
);
--> statement-breakpoint
CREATE TABLE `crmSocialContentTemplates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`createdByUserId` int NOT NULL,
	`name` varchar(180) NOT NULL,
	`category` varchar(96) NOT NULL DEFAULT 'General',
	`body` text NOT NULL,
	`suggestedFormat` enum('text','image','carousel','video','story','reel','short') NOT NULL DEFAULT 'text',
	`suggestedPlatforms` text NOT NULL,
	`status` enum('active','archived') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmSocialContentTemplates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `crmSocialMediaAssets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`uploadedByUserId` int NOT NULL,
	`storageKey` varchar(512) NOT NULL,
	`storageUrl` varchar(2048) NOT NULL,
	`fileName` varchar(255) NOT NULL,
	`mimeType` varchar(128) NOT NULL,
	`kind` enum('image','video','document') NOT NULL,
	`bytes` int NOT NULL,
	`width` int,
	`height` int,
	`durationSeconds` int,
	`altText` varchar(500),
	`status` enum('active','archived','deleted') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmSocialMediaAssets_id` PRIMARY KEY(`id`),
	CONSTRAINT `crmSocialMediaAssets_storageKey_unique` UNIQUE(`storageKey`)
);
--> statement-breakpoint
CREATE TABLE `crmSocialPostAssets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`postId` int NOT NULL,
	`assetId` int NOT NULL,
	`position` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `crmSocialPostAssets_id` PRIMARY KEY(`id`),
	CONSTRAINT `crmSocialPostAssets_post_asset_unique` UNIQUE(`postId`,`assetId`)
);
--> statement-breakpoint
CREATE TABLE `crmSocialProviderEvents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`socialAccountId` int,
	`provider` enum('facebook','instagram','linkedin','x','tiktok','youtube','pinterest','threads') NOT NULL,
	`eventType` varchar(160) NOT NULL,
	`externalEventId` varchar(255),
	`payloadHash` varchar(128) NOT NULL,
	`sanitizedPayload` text,
	`mappingStatus` enum('received','mapped','ignored','rejected') NOT NULL DEFAULT 'received',
	`detail` text,
	`occurredAt` timestamp,
	`receivedAt` timestamp NOT NULL DEFAULT (now()),
	`processedAt` timestamp,
	CONSTRAINT `crmSocialProviderEvents_id` PRIMARY KEY(`id`),
	CONSTRAINT `crmSocialProviderEvents_provider_external_unique` UNIQUE(`organizationId`,`provider`,`externalEventId`)
);
--> statement-breakpoint
CREATE TABLE `crmSocialReportingSyncs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`socialAccountId` int NOT NULL,
	`provider` enum('facebook','instagram','linkedin','x','tiktok','youtube','pinterest','threads') NOT NULL,
	`status` enum('not_configured','ready','syncing','fresh','stale','error') NOT NULL DEFAULT 'not_configured',
	`lastSyncedAt` timestamp,
	`latestMetricAt` timestamp,
	`nextSyncAt` timestamp,
	`lastError` text,
	`sourceDetail` varchar(300) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmSocialReportingSyncs_id` PRIMARY KEY(`id`),
	CONSTRAINT `crmSocialReportingSyncs_account_provider_unique` UNIQUE(`socialAccountId`,`provider`)
);
--> statement-breakpoint
CREATE INDEX `crmSocialApprovalReminders_org_status_due_idx` ON `crmSocialApprovalReminders` (`organizationId`,`status`,`dueAt`);--> statement-breakpoint
CREATE INDEX `crmSocialApprovalReminders_post_idx` ON `crmSocialApprovalReminders` (`postId`);--> statement-breakpoint
CREATE INDEX `crmSocialCampaignBriefs_org_deadline_idx` ON `crmSocialCampaignBriefs` (`organizationId`,`approvalDeadlineAt`);--> statement-breakpoint
CREATE INDEX `crmSocialContentTemplates_org_status_idx` ON `crmSocialContentTemplates` (`organizationId`,`status`);--> statement-breakpoint
CREATE INDEX `crmSocialMediaAssets_org_status_idx` ON `crmSocialMediaAssets` (`organizationId`,`status`);--> statement-breakpoint
CREATE INDEX `crmSocialPostAssets_org_post_idx` ON `crmSocialPostAssets` (`organizationId`,`postId`);--> statement-breakpoint
CREATE INDEX `crmSocialProviderEvents_org_provider_received_idx` ON `crmSocialProviderEvents` (`organizationId`,`provider`,`receivedAt`);--> statement-breakpoint
CREATE INDEX `crmSocialReportingSyncs_org_status_idx` ON `crmSocialReportingSyncs` (`organizationId`,`status`);
