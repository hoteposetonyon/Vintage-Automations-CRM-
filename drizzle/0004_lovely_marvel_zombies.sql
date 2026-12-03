CREATE TABLE `crmSocialAccounts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`connectorInstallationId` int,
	`platform` enum('facebook','instagram','linkedin','x','tiktok','youtube','pinterest','threads') NOT NULL,
	`displayName` varchar(160) NOT NULL,
	`handle` varchar(160),
	`externalAccountRef` varchar(255),
	`status` enum('not_connected','configuration_needed','connected','paused','error') NOT NULL DEFAULT 'not_connected',
	`publishingEnabled` boolean NOT NULL DEFAULT false,
	`statusDetail` text,
	`metadata` text,
	`lastSyncedAt` timestamp,
	`createdByUserId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmSocialAccounts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `crmSocialCampaigns` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`name` varchar(180) NOT NULL,
	`objective` enum('awareness','engagement','traffic','leads','sales','retention') NOT NULL DEFAULT 'engagement',
	`status` enum('draft','active','paused','completed','archived') NOT NULL DEFAULT 'draft',
	`ownerUserId` int NOT NULL,
	`color` varchar(12) NOT NULL DEFAULT '#13B8A6',
	`startAt` timestamp,
	`endAt` timestamp,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmSocialCampaigns_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `crmSocialEngagements` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`socialAccountId` int,
	`socialPostId` int,
	`assignedToUserId` int,
	`type` enum('comment','message','mention','reply','review') NOT NULL,
	`authorName` varchar(160) NOT NULL,
	`authorHandle` varchar(160),
	`content` text NOT NULL,
	`priority` enum('low','normal','high','urgent') NOT NULL DEFAULT 'normal',
	`status` enum('new','open','responded','resolved','archived') NOT NULL DEFAULT 'new',
	`externalEngagementRef` varchar(255),
	`receivedAt` timestamp NOT NULL DEFAULT (now()),
	`respondedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmSocialEngagements_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `crmSocialMetrics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`socialAccountId` int,
	`campaignId` int,
	`socialPostId` int,
	`platform` enum('facebook','instagram','linkedin','x','tiktok','youtube','pinterest','threads') NOT NULL,
	`periodStart` timestamp NOT NULL,
	`periodEnd` timestamp NOT NULL,
	`impressions` int NOT NULL DEFAULT 0,
	`reach` int NOT NULL DEFAULT 0,
	`engagements` int NOT NULL DEFAULT 0,
	`clicks` int NOT NULL DEFAULT 0,
	`shares` int NOT NULL DEFAULT 0,
	`comments` int NOT NULL DEFAULT 0,
	`saves` int NOT NULL DEFAULT 0,
	`followersDelta` int NOT NULL DEFAULT 0,
	`videoViews` int NOT NULL DEFAULT 0,
	`source` enum('manual','provider_sync','webhook') NOT NULL DEFAULT 'manual',
	`collectedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `crmSocialMetrics_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `crmSocialPostApprovals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`postId` int NOT NULL,
	`requestedByUserId` int NOT NULL,
	`decidedByUserId` int,
	`status` enum('pending','approved','rejected','revoked') NOT NULL DEFAULT 'pending',
	`note` text,
	`decidedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmSocialPostApprovals_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `crmSocialPosts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`campaignId` int,
	`socialAccountId` int,
	`createdByUserId` int NOT NULL,
	`title` varchar(180) NOT NULL,
	`body` text NOT NULL,
	`platforms` text NOT NULL,
	`format` enum('text','image','carousel','video','story','reel','short') NOT NULL DEFAULT 'text',
	`mediaUrls` text NOT NULL,
	`status` enum('draft','pending_approval','approved','scheduled','publishing','published','failed','rejected') NOT NULL DEFAULT 'draft',
	`requiresApproval` boolean NOT NULL DEFAULT true,
	`scheduledAt` timestamp,
	`publishedAt` timestamp,
	`approvedByUserId` int,
	`approvedAt` timestamp,
	`approvalNote` text,
	`externalPostRef` varchar(255),
	`failureDetail` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmSocialPosts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `crmSocialAccounts_org_platform_idx` ON `crmSocialAccounts` (`organizationId`,`platform`);--> statement-breakpoint
CREATE INDEX `crmSocialAccounts_connector_idx` ON `crmSocialAccounts` (`connectorInstallationId`);--> statement-breakpoint
CREATE INDEX `crmSocialCampaigns_org_status_idx` ON `crmSocialCampaigns` (`organizationId`,`status`);--> statement-breakpoint
CREATE INDEX `crmSocialCampaigns_org_dates_idx` ON `crmSocialCampaigns` (`organizationId`,`startAt`);--> statement-breakpoint
CREATE INDEX `crmSocialEngagements_org_status_received_idx` ON `crmSocialEngagements` (`organizationId`,`status`,`receivedAt`);--> statement-breakpoint
CREATE INDEX `crmSocialEngagements_post_idx` ON `crmSocialEngagements` (`socialPostId`);--> statement-breakpoint
CREATE INDEX `crmSocialMetrics_org_period_idx` ON `crmSocialMetrics` (`organizationId`,`periodStart`);--> statement-breakpoint
CREATE INDEX `crmSocialMetrics_post_idx` ON `crmSocialMetrics` (`socialPostId`);--> statement-breakpoint
CREATE INDEX `crmSocialPostApprovals_org_status_idx` ON `crmSocialPostApprovals` (`organizationId`,`status`);--> statement-breakpoint
CREATE INDEX `crmSocialPostApprovals_post_idx` ON `crmSocialPostApprovals` (`postId`);--> statement-breakpoint
CREATE INDEX `crmSocialPosts_org_status_schedule_idx` ON `crmSocialPosts` (`organizationId`,`status`,`scheduledAt`);--> statement-breakpoint
CREATE INDEX `crmSocialPosts_campaign_idx` ON `crmSocialPosts` (`campaignId`);--> statement-breakpoint
CREATE INDEX `crmSocialPosts_account_idx` ON `crmSocialPosts` (`socialAccountId`);
