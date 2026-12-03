CREATE TABLE `crmConnectorInstallations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`catalogKey` varchar(160) NOT NULL,
	`connectorName` varchar(160) NOT NULL,
	`category` varchar(160) NOT NULL,
	`connectionMode` enum('manus_api','server_secret','provider_oauth','webhook') NOT NULL,
	`status` enum('not_connected','configuration_needed','connected','paused','error') NOT NULL DEFAULT 'not_connected',
	`isEnabled` boolean NOT NULL DEFAULT false,
	`configuredByUserId` int,
	`lastCheckedAt` timestamp,
	`statusDetail` text,
	`metadata` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmConnectorInstallations_id` PRIMARY KEY(`id`),
	CONSTRAINT `crmConnectorInstallations_org_catalog_unique` UNIQUE(`organizationId`,`catalogKey`)
);
--> statement-breakpoint
CREATE TABLE `crmWebhookEndpoints` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`connectorInstallationId` int,
	`providerKey` varchar(160) NOT NULL,
	`endpointKey` varchar(96) NOT NULL,
	`secretHash` varchar(128) NOT NULL,
	`status` enum('active','paused','revoked') NOT NULL DEFAULT 'active',
	`allowedEventTypes` text NOT NULL,
	`receivedCount` int NOT NULL DEFAULT 0,
	`lastReceivedAt` timestamp,
	`createdByUserId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmWebhookEndpoints_id` PRIMARY KEY(`id`),
	CONSTRAINT `crmWebhookEndpoints_endpointKey_unique` UNIQUE(`endpointKey`)
);
--> statement-breakpoint
CREATE INDEX `crmConnectorInstallations_org_category_idx` ON `crmConnectorInstallations` (`organizationId`,`category`);--> statement-breakpoint
CREATE INDEX `crmWebhookEndpoints_org_provider_idx` ON `crmWebhookEndpoints` (`organizationId`,`providerKey`);
