CREATE TABLE `crmActivities` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`contactId` int,
	`dealId` int,
	`taskId` int,
	`followUpId` int,
	`eventType` varchar(64) NOT NULL,
	`title` varchar(255) NOT NULL,
	`detail` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `crmActivities_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `crmContacts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(160) NOT NULL,
	`initials` varchar(8) NOT NULL,
	`role` varchar(160) NOT NULL,
	`company` varchar(160) NOT NULL,
	`email` varchar(320) NOT NULL,
	`phone` varchar(48),
	`tags` text NOT NULL,
	`lastActivity` text NOT NULL,
	`nextAction` text NOT NULL,
	`summary` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmContacts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `crmDeals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`contactId` int,
	`name` varchar(180) NOT NULL,
	`company` varchar(160) NOT NULL,
	`value` int NOT NULL,
	`owner` varchar(120) NOT NULL,
	`stage` enum('New Lead','Contacted','Qualified','Proposal Sent','Won','Lost') NOT NULL,
	`nextAction` text NOT NULL,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `crmDeals_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `crmFollowUps` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`contactId` int NOT NULL,
	`dealId` int,
	`channel` enum('gmail','whatsapp') NOT NULL,
	`recipient` varchar(320) NOT NULL,
	`subject` varchar(255),
	`message` text NOT NULL,
	`status` enum('pending_review','approved','rejected','delivered','failed') NOT NULL DEFAULT 'pending_review',
	`deliveryDetail` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmFollowUps_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `crmTasks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`contactId` int NOT NULL,
	`dealId` int,
	`title` varchar(255) NOT NULL,
	`owner` varchar(120) NOT NULL,
	`dueAt` timestamp,
	`dueLabel` varchar(80) NOT NULL,
	`status` enum('overdue','today','upcoming','complete') NOT NULL DEFAULT 'upcoming',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmTasks_id` PRIMARY KEY(`id`)
);
