CREATE TABLE `crmAIProposals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`createdByUserId` int NOT NULL,
	`reviewedByUserId` int,
	`prompt` text NOT NULL,
	`transcript` text,
	`proposal` text NOT NULL,
	`status` enum('pending','approved','rejected','draft_created') NOT NULL DEFAULT 'pending',
	`reviewNote` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmAIProposals_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `crmAIProposals_org_status_created_idx` ON `crmAIProposals` (`organizationId`,`status`,`createdAt`);--> statement-breakpoint
CREATE INDEX `crmAIProposals_creator_created_idx` ON `crmAIProposals` (`createdByUserId`,`createdAt`);
