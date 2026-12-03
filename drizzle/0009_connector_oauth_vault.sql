CREATE TABLE `crmConnectorCredentialVault` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`connectorInstallationId` int NOT NULL,
	`providerKey` varchar(160) NOT NULL,
	`encryptedPayload` text NOT NULL,
	`initializationVector` varchar(64) NOT NULL,
	`authenticationTag` varchar(64) NOT NULL,
	`scopes` text,
	`expiresAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmConnectorCredentialVault_id` PRIMARY KEY(`id`),
	CONSTRAINT `crmConnectorCredentialVault_connectorInstallationId_unique` UNIQUE(`connectorInstallationId`)
);
--> statement-breakpoint
CREATE TABLE `crmConnectorOAuthStates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`stateHash` varchar(128) NOT NULL,
	`organizationId` int NOT NULL,
	`initiatedByUserId` int NOT NULL,
	`catalogKey` varchar(160) NOT NULL,
	`returnUrl` text NOT NULL,
	`expiresAt` timestamp NOT NULL,
	`consumedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `crmConnectorOAuthStates_id` PRIMARY KEY(`id`),
	CONSTRAINT `crmConnectorOAuthStates_stateHash_unique` UNIQUE(`stateHash`)
);
--> statement-breakpoint
CREATE INDEX `crmConnectorCredentialVault_org_provider_idx` ON `crmConnectorCredentialVault` (`organizationId`,`providerKey`);--> statement-breakpoint
CREATE INDEX `crmConnectorOAuthStates_org_connector_idx` ON `crmConnectorOAuthStates` (`organizationId`,`catalogKey`);--> statement-breakpoint
CREATE INDEX `crmConnectorOAuthStates_expiry_idx` ON `crmConnectorOAuthStates` (`expiresAt`);
