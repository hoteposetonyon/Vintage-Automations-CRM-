ALTER TABLE `crmAIProposals` ADD `draftRuleId` int;--> statement-breakpoint
CREATE INDEX `crmAIProposals_draft_rule_idx` ON `crmAIProposals` (`draftRuleId`);
