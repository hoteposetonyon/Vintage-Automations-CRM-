# Vintage Automations CRM — Complete Code Export, Part 04 of 06

Every file below is included with its exact project-relative path. Credential-like values are redacted only where necessary.


==================================================
FILE: /drizzle/meta/0009_snapshot.json
FILENAME: 0009_snapshot.json
FILE TYPE: json
ROLE: Database schema, migration, or Drizzle metadata
==================================================

```json
{
  "version": "5",
  "dialect": "mysql",
  "id": "7bcd2731-e5f6-4661-98d7-8eaec24fdce9",
  "prevId": "f46801f3-9464-4ce9-8e1b-ed6b2a4fe4cc",
  "tables": {
    "crmAIProposals": {
      "name": "crmAIProposals",
      "columns": {
        "id": {
          "name": "id",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": true
        },
        "organizationId": {
          "name": "organizationId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "createdByUserId": {
          "name": "createdByUserId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "reviewedByUserId": {
          "name": "reviewedByUserId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "prompt": {
          "name": "prompt",
          "type": "text",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "transcript": {
          "name": "transcript",
          "type": "text",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "proposal": {
          "name": "proposal",
          "type": "text",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "status": {
          "name": "status",
          "type": "enum('pending','approved','rejected','draft_created')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "'pending'"
        },
        "reviewNote": {
          "name": "reviewNote",
          "type": "text",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "draftRuleId": {
          "name": "draftRuleId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "createdAt": {
          "name": "createdAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        },
        "updatedAt": {
          "name": "updatedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "onUpdate": true,
          "default": "(now())"
        }
      },
      "indexes": {
        "crmAIProposals_org_status_created_idx": {
          "name": "crmAIProposals_org_status_created_idx",
          "columns": [
            "organizationId",
            "status",
            "createdAt"
          ],
          "isUnique": false
        },
        "crmAIProposals_creator_created_idx": {
          "name": "crmAIProposals_creator_created_idx",
          "columns": [
            "createdByUserId",
            "createdAt"
          ],
          "isUnique": false
        },
        "crmAIProposals_draft_rule_idx": {
          "name": "crmAIProposals_draft_rule_idx",
          "columns": [
            "draftRuleId"
          ],
          "isUnique": false
        }
      },
      "foreignKeys": {},
      "compositePrimaryKeys": {
        "crmAIProposals_id": {
          "name": "crmAIProposals_id",
          "columns": [
            "id"
          ]
        }
      },
      "uniqueConstraints": {},
      "checkConstraint": {}
    },
    "crmActivities": {
      "name": "crmActivities",
      "columns": {
        "id": {
          "name": "id",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": true
        },
        "userId": {
          "name": "userId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "organizationId": {
          "name": "organizationId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "actorUserId": {
          "name": "actorUserId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "contactId": {
          "name": "contactId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "dealId": {
          "name": "dealId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "taskId": {
          "name": "taskId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "followUpId": {
          "name": "followUpId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "eventType": {
          "name": "eventType",
          "type": "varchar(64)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "title": {
          "name": "title",
          "type": "varchar(255)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "detail": {
          "name": "detail",
          "type": "text",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "createdAt": {
          "name": "createdAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        }
      },
      "indexes": {
        "crmActivities_org_created_idx": {
          "name": "crmActivities_org_created_idx",
          "columns": [
            "organizationId",
            "createdAt"
          ],
          "isUnique": false
        },
        "crmActivities_contact_created_idx": {
          "name": "crmActivities_contact_created_idx",
          "columns": [
            "contactId",
            "createdAt"
          ],
          "isUnique": false
        }
      },
      "foreignKeys": {},
      "compositePrimaryKeys": {
        "crmActivities_id": {
          "name": "crmActivities_id",
          "columns": [
            "id"
          ]
        }
      },
      "uniqueConstraints": {},
      "checkConstraint": {}
    },
    "crmAuditLogs": {
      "name": "crmAuditLogs",
      "columns": {
        "id": {
          "name": "id",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": true
        },
        "organizationId": {
          "name": "organizationId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "actorUserId": {
          "name": "actorUserId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "actorType": {
          "name": "actorType",
          "type": "enum('user','system','webhook')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "'user'"
        },
        "entityType": {
          "name": "entityType",
          "type": "varchar(80)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "entityId": {
          "name": "entityId",
          "type": "varchar(80)",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "action": {
          "name": "action",
          "type": "varchar(120)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "outcome": {
          "name": "outcome",
          "type": "enum('allowed','denied','succeeded','failed','queued')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "detail": {
          "name": "detail",
          "type": "text",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "metadata": {
          "name": "metadata",
          "type": "text",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "createdAt": {
          "name": "createdAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        }
      },
      "indexes": {
        "crmAuditLogs_org_created_idx": {
          "name": "crmAuditLogs_org_created_idx",
          "columns": [
            "organizationId",
            "createdAt"
          ],
          "isUnique": false
        },
        "crmAuditLogs_entity_idx": {
          "name": "crmAuditLogs_entity_idx",
          "columns": [
            "entityType",
            "entityId"
          ],
          "isUnique": false
        }
      },
      "foreignKeys": {},
      "compositePrimaryKeys": {
        "crmAuditLogs_id": {
          "name": "crmAuditLogs_id",
          "columns": [
            "id"
          ]
        }
      },
      "uniqueConstraints": {},
      "checkConstraint": {}
    },
    "crmAutomationJobs": {
      "name": "crmAutomationJobs",
      "columns": {
        "id": {
          "name": "id",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": true
        },
        "organizationId": {
          "name": "organizationId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "ruleId": {
          "name": "ruleId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "jobKind": {
          "name": "jobKind",
          "type": "enum('schedule','retry_sweep','reconciliation')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "'schedule'"
        },
        "cronExpression": {
          "name": "cronExpression",
          "type": "varchar(120)",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "heartbeatTaskUid": {
          "name": "heartbeatTaskUid",
          "type": "varchar(160)",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "enabled": {
          "name": "enabled",
          "type": "boolean",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": true
        },
        "lastExecutedAt": {
          "name": "lastExecutedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "nextExecutionAt": {
          "name": "nextExecutionAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "createdAt": {
          "name": "createdAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        },
        "updatedAt": {
          "name": "updatedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "onUpdate": true,
          "default": "(now())"
        }
      },
      "indexes": {
        "crmAutomationJobs_rule_idx": {
          "name": "crmAutomationJobs_rule_idx",
          "columns": [
            "ruleId"
          ],
          "isUnique": false
        }
      },
      "foreignKeys": {},
      "compositePrimaryKeys": {
        "crmAutomationJobs_id": {
          "name": "crmAutomationJobs_id",
          "columns": [
            "id"
          ]
        }
      },
      "uniqueConstraints": {},
      "checkConstraint": {}
    },
    "crmAutomationRules": {
      "name": "crmAutomationRules",
      "columns": {
        "id": {
          "name": "id",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": true
        },
        "organizationId": {
          "name": "organizationId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "createdByUserId": {
          "name": "createdByUserId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "updatedByUserId": {
          "name": "updatedByUserId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "name": {
          "name": "name",
          "type": "varchar(160)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "description": {
          "name": "description",
          "type": "text",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "status": {
          "name": "status",
          "type": "enum('draft','active','paused','archived')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "'draft'"
        },
        "triggerType": {
          "name": "triggerType",
          "type": "enum('new_contact','deal_stage_change','task_overdue','form_submission','webhook','schedule')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "conditions": {
          "name": "conditions",
          "type": "text",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "actions": {
          "name": "actions",
          "type": "text",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "requiresApproval": {
          "name": "requiresApproval",
          "type": "boolean",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": true
        },
        "scheduleCron": {
          "name": "scheduleCron",
          "type": "varchar(120)",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "heartbeatTaskUid": {
          "name": "heartbeatTaskUid",
          "type": "varchar(160)",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "lastRunAt": {
          "name": "lastRunAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "nextRunAt": {
          "name": "nextRunAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "createdAt": {
          "name": "createdAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        },
        "updatedAt": {
          "name": "updatedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "onUpdate": true,
          "default": "(now())"
        }
      },
      "indexes": {
        "crmAutomationRules_org_status_idx": {
          "name": "crmAutomationRules_org_status_idx",
          "columns": [
            "organizationId",
            "status"
          ],
          "isUnique": false
        },
        "crmAutomationRules_org_trigger_idx": {
          "name": "crmAutomationRules_org_trigger_idx",
          "columns": [
            "organizationId",
            "triggerType"
          ],
          "isUnique": false
        }
      },
      "foreignKeys": {},
      "compositePrimaryKeys": {
        "crmAutomationRules_id": {
          "name": "crmAutomationRules_id",
          "columns": [
            "id"
          ]
        }
      },
      "uniqueConstraints": {},
      "checkConstraint": {}
    },
    "crmAutomationRuns": {
      "name": "crmAutomationRuns",
      "columns": {
        "id": {
          "name": "id",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": true
        },
        "organizationId": {
          "name": "organizationId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "ruleId": {
          "name": "ruleId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "initiatedByUserId": {
          "name": "initiatedByUserId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "status": {
          "name": "status",
          "type": "enum('queued','running','succeeded','needs_approval','failed','cancelled')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "'queued'"
        },
        "triggerEvent": {
          "name": "triggerEvent",
          "type": "text",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "inputSnapshot": {
          "name": "inputSnapshot",
          "type": "text",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "result": {
          "name": "result",
          "type": "text",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "errorDetail": {
          "name": "errorDetail",
          "type": "text",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "startedAt": {
          "name": "startedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "completedAt": {
          "name": "completedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "createdAt": {
          "name": "createdAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        },
        "updatedAt": {
          "name": "updatedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "onUpdate": true,
          "default": "(now())"
        }
      },
      "indexes": {
        "crmAutomationRuns_org_created_idx": {
          "name": "crmAutomationRuns_org_created_idx",
          "columns": [
            "organizationId",
            "createdAt"
          ],
          "isUnique": false
        },
        "crmAutomationRuns_rule_created_idx": {
          "name": "crmAutomationRuns_rule_created_idx",
          "columns": [
            "ruleId",
            "createdAt"
          ],
          "isUnique": false
        }
      },
      "foreignKeys": {},
      "compositePrimaryKeys": {
        "crmAutomationRuns_id": {
          "name": "crmAutomationRuns_id",
          "columns": [
            "id"
          ]
        }
      },
      "uniqueConstraints": {},
      "checkConstraint": {}
    },
    "crmConnectorCredentialVault": {
      "name": "crmConnectorCredentialVault",
      "columns": {
        "id": {
          "name": "id",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": true
        },
        "organizationId": {
          "name": "organizationId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "connectorInstallationId": {
          "name": "connectorInstallationId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "providerKey": {
          "name": "providerKey",
          "type": "varchar(160)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "encryptedPayload": {
          "name": "encryptedPayload",
          "type": "text",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "initializationVector": {
          "name": "initializationVector",
          "type": "varchar(64)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "authenticationTag": {
          "name": "authenticationTag",
          "type": "varchar(64)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "scopes": {
          "name": "scopes",
          "type": "text",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "expiresAt": {
          "name": "expiresAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "createdAt": {
          "name": "createdAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        },
        "updatedAt": {
          "name": "updatedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "onUpdate": true,
          "default": "(now())"
        }
      },
      "indexes": {
        "crmConnectorCredentialVault_org_provider_idx": {
          "name": "crmConnectorCredentialVault_org_provider_idx",
          "columns": [
            "organizationId",
            "providerKey"
          ],
          "isUnique": false
        }
      },
      "foreignKeys": {},
      "compositePrimaryKeys": {
        "crmConnectorCredentialVault_id": {
          "name": "crmConnectorCredentialVault_id",
          "columns": [
            "id"
          ]
        }
      },
      "uniqueConstraints": {
        "crmConnectorCredentialVault_connectorInstallationId_unique": {
          "name": "crmConnectorCredentialVault_connectorInstallationId_unique",
          "columns": [
            "connectorInstallationId"
          ]
        }
      },
      "checkConstraint": {}
    },
    "crmConnectorInstallations": {
      "name": "crmConnectorInstallations",
      "columns": {
        "id": {
          "name": "id",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": true
        },
        "organizationId": {
          "name": "organizationId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "catalogKey": {
          "name": "catalogKey",
          "type": "varchar(160)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "connectorName": {
          "name": "connectorName",
          "type": "varchar(160)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "category": {
          "name": "category",
          "type": "varchar(160)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "connectionMode": {
          "name": "connectionMode",
          "type": "enum('manus_api','server_secret','provider_oauth','webhook')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "status": {
          "name": "status",
          "type": "enum('not_connected','configuration_needed','connected','paused','error')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "'not_connected'"
        },
        "isEnabled": {
          "name": "isEnabled",
          "type": "boolean",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": false
        },
        "configuredByUserId": {
          "name": "configuredByUserId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "lastCheckedAt": {
          "name": "lastCheckedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "statusDetail": {
          "name": "statusDetail",
          "type": "text",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "metadata": {
          "name": "metadata",
          "type": "text",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "createdAt": {
          "name": "createdAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        },
        "updatedAt": {
          "name": "updatedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "onUpdate": true,
          "default": "(now())"
        }
      },
      "indexes": {
        "crmConnectorInstallations_org_catalog_unique": {
          "name": "crmConnectorInstallations_org_catalog_unique",
          "columns": [
            "organizationId",
            "catalogKey"
          ],
          "isUnique": true
        },
        "crmConnectorInstallations_org_category_idx": {
          "name": "crmConnectorInstallations_org_category_idx",
          "columns": [
            "organizationId",
            "category"
          ],
          "isUnique": false
        }
      },
      "foreignKeys": {},
      "compositePrimaryKeys": {
        "crmConnectorInstallations_id": {
          "name": "crmConnectorInstallations_id",
          "columns": [
            "id"
          ]
        }
      },
      "uniqueConstraints": {},
      "checkConstraint": {}
    },
    "crmConnectorOAuthStates": {
      "name": "crmConnectorOAuthStates",
      "columns": {
        "id": {
          "name": "id",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": true
        },
        "stateHash": {
          "name": "stateHash",
          "type": "varchar(128)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "organizationId": {
          "name": "organizationId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "initiatedByUserId": {
          "name": "initiatedByUserId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "catalogKey": {
          "name": "catalogKey",
          "type": "varchar(160)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "returnUrl": {
          "name": "returnUrl",
          "type": "text",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "expiresAt": {
          "name": "expiresAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "consumedAt": {
          "name": "consumedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "createdAt": {
          "name": "createdAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        }
      },
      "indexes": {
        "crmConnectorOAuthStates_org_connector_idx": {
          "name": "crmConnectorOAuthStates_org_connector_idx",
          "columns": [
            "organizationId",
            "catalogKey"
          ],
          "isUnique": false
        },
        "crmConnectorOAuthStates_expiry_idx": {
          "name": "crmConnectorOAuthStates_expiry_idx",
          "columns": [
            "expiresAt"
          ],
          "isUnique": false
        }
      },
      "foreignKeys": {},
      "compositePrimaryKeys": {
        "crmConnectorOAuthStates_id": {
          "name": "crmConnectorOAuthStates_id",
          "columns": [
            "id"
          ]
        }
      },
      "uniqueConstraints": {
        "crmConnectorOAuthStates_stateHash_unique": {
          "name": "crmConnectorOAuthStates_stateHash_unique",
          "columns": [
            "stateHash"
          ]
        }
      },
      "checkConstraint": {}
    },
    "crmContacts": {
      "name": "crmContacts",
      "columns": {
        "id": {
          "name": "id",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": true
        },
        "userId": {
          "name": "userId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "organizationId": {
          "name": "organizationId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "ownerUserId": {
          "name": "ownerUserId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "name": {
          "name": "name",
          "type": "varchar(160)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "initials": {
          "name": "initials",
          "type": "varchar(8)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "role": {
          "name": "role",
          "type": "varchar(160)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "company": {
          "name": "company",
          "type": "varchar(160)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "email": {
          "name": "email",
          "type": "varchar(320)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "phone": {
          "name": "phone",
          "type": "varchar(48)",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "tags": {
          "name": "tags",
          "type": "text",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "lastActivity": {
          "name": "lastActivity",
          "type": "text",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "nextAction": {
          "name": "nextAction",
          "type": "text",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "summary": {
          "name": "summary",
          "type": "text",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "createdAt": {
          "name": "createdAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        },
        "updatedAt": {
          "name": "updatedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "onUpdate": true,
          "default": "(now())"
        }
      },
      "indexes": {
        "crmContacts_org_updated_idx": {
          "name": "crmContacts_org_updated_idx",
          "columns": [
            "organizationId",
            "updatedAt"
          ],
          "isUnique": false
        },
        "crmContacts_owner_idx": {
          "name": "crmContacts_owner_idx",
          "columns": [
            "ownerUserId"
          ],
          "isUnique": false
        }
      },
      "foreignKeys": {},
      "compositePrimaryKeys": {
        "crmContacts_id": {
          "name": "crmContacts_id",
          "columns": [
            "id"
          ]
        }
      },
      "uniqueConstraints": {},
      "checkConstraint": {}
    },
    "crmDeadLetterQueue": {
      "name": "crmDeadLetterQueue",
      "columns": {
        "id": {
          "name": "id",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": true
        },
        "organizationId": {
          "name": "organizationId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "jobId": {
          "name": "jobId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "reason": {
          "name": "reason",
          "type": "text",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "payload": {
          "name": "payload",
          "type": "text",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "status": {
          "name": "status",
          "type": "enum('open','requeued','discarded')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "'open'"
        },
        "resolvedByUserId": {
          "name": "resolvedByUserId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "resolvedAt": {
          "name": "resolvedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "createdAt": {
          "name": "createdAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        },
        "updatedAt": {
          "name": "updatedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "onUpdate": true,
          "default": "(now())"
        }
      },
      "indexes": {
        "crmDeadLetterQueue_job_unique": {
          "name": "crmDeadLetterQueue_job_unique",
          "columns": [
            "jobId"
          ],
          "isUnique": true
        },
        "crmDeadLetterQueue_org_status_idx": {
          "name": "crmDeadLetterQueue_org_status_idx",
          "columns": [
            "organizationId",
            "status"
          ],
          "isUnique": false
        }
      },
      "foreignKeys": {},
      "compositePrimaryKeys": {
        "crmDeadLetterQueue_id": {
          "name": "crmDeadLetterQueue_id",
          "columns": [
            "id"
          ]
        }
      },
      "uniqueConstraints": {},
      "checkConstraint": {}
    },
    "crmDeals": {
      "name": "crmDeals",
      "columns": {
        "id": {
          "name": "id",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": true
        },
        "userId": {
          "name": "userId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "organizationId": {
          "name": "organizationId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "ownerUserId": {
          "name": "ownerUserId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "contactId": {
          "name": "contactId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "name": {
          "name": "name",
          "type": "varchar(180)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "company": {
          "name": "company",
          "type": "varchar(160)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "value": {
          "name": "value",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "owner": {
          "name": "owner",
          "type": "varchar(120)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "stage": {
          "name": "stage",
          "type": "enum('New Lead','Contacted','Qualified','Proposal Sent','Won','Lost')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "nextAction": {
          "name": "nextAction",
          "type": "text",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "updatedAt": {
          "name": "updatedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "onUpdate": true,
          "default": "(now())"
        },
        "createdAt": {
          "name": "createdAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        }
      },
      "indexes": {
        "crmDeals_org_updated_idx": {
          "name": "crmDeals_org_updated_idx",
          "columns": [
            "organizationId",
            "updatedAt"
          ],
          "isUnique": false
        },
        "crmDeals_org_stage_idx": {
          "name": "crmDeals_org_stage_idx",
          "columns": [
            "organizationId",
            "stage"
          ],
          "isUnique": false
        }
      },
      "foreignKeys": {},
      "compositePrimaryKeys": {
        "crmDeals_id": {
          "name": "crmDeals_id",
          "columns": [
            "id"
          ]
        }
      },
      "uniqueConstraints": {},
      "checkConstraint": {}
    },
    "crmFollowUps": {
      "name": "crmFollowUps",
      "columns": {
        "id": {
          "name": "id",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": true
        },
        "userId": {
          "name": "userId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "organizationId": {
          "name": "organizationId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "createdByUserId": {
          "name": "createdByUserId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "approvedByUserId": {
          "name": "approvedByUserId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "contactId": {
          "name": "contactId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "dealId": {
          "name": "dealId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "channel": {
          "name": "channel",
          "type": "enum('gmail','whatsapp')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "recipient": {
          "name": "recipient",
          "type": "varchar(320)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "subject": {
          "name": "subject",
          "type": "varchar(255)",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "message": {
          "name": "message",
          "type": "text",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "status": {
          "name": "status",
          "type": "enum('pending_review','approved','rejected','delivered','failed')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "'pending_review'"
        },
        "deliveryDetail": {
          "name": "deliveryDetail",
          "type": "text",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "createdAt": {
          "name": "createdAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        },
        "updatedAt": {
          "name": "updatedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "onUpdate": true,
          "default": "(now())"
        }
      },
      "indexes": {
        "crmFollowUps_org_status_idx": {
          "name": "crmFollowUps_org_status_idx",
          "columns": [
            "organizationId",
            "status"
          ],
          "isUnique": false
        }
      },
      "foreignKeys": {},
      "compositePrimaryKeys": {
        "crmFollowUps_id": {
          "name": "crmFollowUps_id",
          "columns": [
            "id"
          ]
        }
      },
      "uniqueConstraints": {},
      "checkConstraint": {}
    },
    "crmImportBatches": {
      "name": "crmImportBatches",
      "columns": {
        "id": {
          "name": "id",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": true
        },
        "organizationId": {
          "name": "organizationId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "createdByUserId": {
          "name": "createdByUserId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "fileName": {
          "name": "fileName",
          "type": "varchar(255)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "status": {
          "name": "status",
          "type": "enum('draft','validated','importing','completed','failed')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "'draft'"
        },
        "mapping": {
          "name": "mapping",
          "type": "text",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "assignment": {
          "name": "assignment",
          "type": "text",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "totalRows": {
          "name": "totalRows",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": 0
        },
        "importedRows": {
          "name": "importedRows",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": 0
        },
        "rejectedRows": {
          "name": "rejectedRows",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": 0
        },
        "errors": {
          "name": "errors",
          "type": "text",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "createdAt": {
          "name": "createdAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        },
        "updatedAt": {
          "name": "updatedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "onUpdate": true,
          "default": "(now())"
        }
      },
      "indexes": {
        "crmImportBatches_org_created_idx": {
          "name": "crmImportBatches_org_created_idx",
          "columns": [
            "organizationId",
            "createdAt"
          ],
          "isUnique": false
        }
      },
      "foreignKeys": {},
      "compositePrimaryKeys": {
        "crmImportBatches_id": {
          "name": "crmImportBatches_id",
          "columns": [
            "id"
          ]
        }
      },
      "uniqueConstraints": {},
      "checkConstraint": {}
    },
    "crmJobQueue": {
      "name": "crmJobQueue",
      "columns": {
        "id": {
          "name": "id",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": true
        },
        "organizationId": {
          "name": "organizationId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "ruleId": {
          "name": "ruleId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "runId": {
          "name": "runId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "actionType": {
          "name": "actionType",
          "type": "varchar(80)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "payload": {
          "name": "payload",
          "type": "text",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "status": {
          "name": "status",
          "type": "enum('queued','processing','retry_wait','awaiting_approval','completed','failed','dead_letter','cancelled')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "'queued'"
        },
        "attempts": {
          "name": "attempts",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": 0
        },
        "maxAttempts": {
          "name": "maxAttempts",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": 3
        },
        "availableAt": {
          "name": "availableAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        },
        "lockedAt": {
          "name": "lockedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "leaseId": {
          "name": "leaseId",
          "type": "varchar(80)",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "requiresApproval": {
          "name": "requiresApproval",
          "type": "boolean",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": false
        },
        "approvedByUserId": {
          "name": "approvedByUserId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "approvedAt": {
          "name": "approvedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "lastError": {
          "name": "lastError",
          "type": "text",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "completedAt": {
          "name": "completedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "createdAt": {
          "name": "createdAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        },
        "updatedAt": {
          "name": "updatedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "onUpdate": true,
          "default": "(now())"
        }
      },
      "indexes": {
        "crmJobQueue_status_available_idx": {
          "name": "crmJobQueue_status_available_idx",
          "columns": [
            "status",
            "availableAt"
          ],
          "isUnique": false
        },
        "crmJobQueue_org_created_idx": {
          "name": "crmJobQueue_org_created_idx",
          "columns": [
            "organizationId",
            "createdAt"
          ],
          "isUnique": false
        },
        "crmJobQueue_run_idx": {
          "name": "crmJobQueue_run_idx",
          "columns": [
            "runId"
          ],
          "isUnique": false
        }
      },
      "foreignKeys": {},
      "compositePrimaryKeys": {
        "crmJobQueue_id": {
          "name": "crmJobQueue_id",
          "columns": [
            "id"
          ]
        }
      },
      "uniqueConstraints": {},
      "checkConstraint": {}
    },
    "crmOrgInvitations": {
      "name": "crmOrgInvitations",
      "columns": {
        "id": {
          "name": "id",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": true
        },
        "organizationId": {
          "name": "organizationId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "email": {
          "name": "email",
          "type": "varchar(320)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "role": {
          "name": "role",
          "type": "enum('admin','member','viewer')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "'member'"
        },
        "token": {
          "name": "token",
          "type": "varchar(128)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "status": {
          "name": "status",
          "type": "enum('pending','accepted','revoked','expired')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "'pending'"
        },
        "invitedByUserId": {
          "name": "invitedByUserId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "acceptedByUserId": {
          "name": "acceptedByUserId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "expiresAt": {
          "name": "expiresAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "createdAt": {
          "name": "createdAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        },
        "updatedAt": {
          "name": "updatedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "onUpdate": true,
          "default": "(now())"
        }
      },
      "indexes": {
        "crmOrgInvitations_org_status_idx": {
          "name": "crmOrgInvitations_org_status_idx",
          "columns": [
            "organizationId",
            "status"
          ],
          "isUnique": false
        },
        "crmOrgInvitations_email_idx": {
          "name": "crmOrgInvitations_email_idx",
          "columns": [
            "email"
          ],
          "isUnique": false
        }
      },
      "foreignKeys": {},
      "compositePrimaryKeys": {
        "crmOrgInvitations_id": {
          "name": "crmOrgInvitations_id",
          "columns": [
            "id"
          ]
        }
      },
      "uniqueConstraints": {
        "crmOrgInvitations_token_unique": {
          "name": "crmOrgInvitations_token_unique",
          "columns": [
            "token"
          ]
        }
      },
      "checkConstraint": {}
    },
    "crmOrgMembers": {
      "name": "crmOrgMembers",
      "columns": {
        "id": {
          "name": "id",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": true
        },
        "organizationId": {
          "name": "organizationId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "userId": {
          "name": "userId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "role": {
          "name": "role",
          "type": "enum('owner','admin','member','viewer')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "'member'"
        },
        "status": {
          "name": "status",
          "type": "enum('invited','active','suspended')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "'active'"
        },
        "invitedByUserId": {
          "name": "invitedByUserId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "joinedAt": {
          "name": "joinedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "createdAt": {
          "name": "createdAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        },
        "updatedAt": {
          "name": "updatedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "onUpdate": true,
          "default": "(now())"
        }
      },
      "indexes": {
        "crmOrgMembers_organization_user_unique": {
          "name": "crmOrgMembers_organization_user_unique",
          "columns": [
            "organizationId",
            "userId"
          ],
          "isUnique": true
        },
        "crmOrgMembers_user_idx": {
          "name": "crmOrgMembers_user_idx",
          "columns": [
            "userId"
          ],
          "isUnique": false
        }
      },
      "foreignKeys": {},
      "compositePrimaryKeys": {
        "crmOrgMembers_id": {
          "name": "crmOrgMembers_id",
          "columns": [
            "id"
          ]
        }
      },
      "uniqueConstraints": {},
      "checkConstraint": {}
    },
    "crmOrganizations": {
      "name": "crmOrganizations",
      "columns": {
        "id": {
          "name": "id",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": true
        },
        "name": {
          "name": "name",
          "type": "varchar(160)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "slug": {
          "name": "slug",
          "type": "varchar(120)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "createdByUserId": {
          "name": "createdByUserId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "createdAt": {
          "name": "createdAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        },
        "updatedAt": {
          "name": "updatedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "onUpdate": true,
          "default": "(now())"
        }
      },
      "indexes": {},
      "foreignKeys": {},
      "compositePrimaryKeys": {
        "crmOrganizations_id": {
          "name": "crmOrganizations_id",
          "columns": [
            "id"
          ]
        }
      },
      "uniqueConstraints": {
        "crmOrganizations_slug_unique": {
          "name": "crmOrganizations_slug_unique",
          "columns": [
            "slug"
          ]
        }
      },
      "checkConstraint": {}
    },
    "crmSocialAccounts": {
      "name": "crmSocialAccounts",
      "columns": {
        "id": {
          "name": "id",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": true
        },
        "organizationId": {
          "name": "organizationId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "connectorInstallationId": {
          "name": "connectorInstallationId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "platform": {
          "name": "platform",
          "type": "enum('facebook','instagram','linkedin','x','tiktok','youtube','pinterest','threads')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "displayName": {
          "name": "displayName",
          "type": "varchar(160)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "handle": {
          "name": "handle",
          "type": "varchar(160)",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "externalAccountRef": {
          "name": "externalAccountRef",
          "type": "varchar(255)",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "status": {
          "name": "status",
          "type": "enum('not_connected','configuration_needed','connected','paused','error')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "'not_connected'"
        },
        "publishingEnabled": {
          "name": "publishingEnabled",
          "type": "boolean",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": false
        },
        "statusDetail": {
          "name": "statusDetail",
          "type": "text",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "metadata": {
          "name": "metadata",
          "type": "text",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "lastSyncedAt": {
          "name": "lastSyncedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "createdByUserId": {
          "name": "createdByUserId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "createdAt": {
          "name": "createdAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        },
        "updatedAt": {
          "name": "updatedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "onUpdate": true,
          "default": "(now())"
        }
      },
      "indexes": {
        "crmSocialAccounts_org_platform_idx": {
          "name": "crmSocialAccounts_org_platform_idx",
          "columns": [
            "organizationId",
            "platform"
          ],
          "isUnique": false
        },
        "crmSocialAccounts_connector_idx": {
          "name": "crmSocialAccounts_connector_idx",
          "columns": [
            "connectorInstallationId"
          ],
          "isUnique": false
        }
      },
      "foreignKeys": {},
      "compositePrimaryKeys": {
        "crmSocialAccounts_id": {
          "name": "crmSocialAccounts_id",
          "columns": [
            "id"
          ]
        }
      },
      "uniqueConstraints": {},
      "checkConstraint": {}
    },
    "crmSocialApprovalReminders": {
      "name": "crmSocialApprovalReminders",
      "columns": {
        "id": {
          "name": "id",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": true
        },
        "organizationId": {
          "name": "organizationId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "postId": {
          "name": "postId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "createdByUserId": {
          "name": "createdByUserId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "dueAt": {
          "name": "dueAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "status": {
          "name": "status",
          "type": "enum('pending','due','acknowledged','cancelled')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "'pending'"
        },
        "note": {
          "name": "note",
          "type": "varchar(500)",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "acknowledgedByUserId": {
          "name": "acknowledgedByUserId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "acknowledgedAt": {
          "name": "acknowledgedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "createdAt": {
          "name": "createdAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        },
        "updatedAt": {
          "name": "updatedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "onUpdate": true,
          "default": "(now())"
        }
      },
      "indexes": {
        "crmSocialApprovalReminders_org_status_due_idx": {
          "name": "crmSocialApprovalReminders_org_status_due_idx",
          "columns": [
            "organizationId",
            "status",
            "dueAt"
          ],
          "isUnique": false
        },
        "crmSocialApprovalReminders_post_idx": {
          "name": "crmSocialApprovalReminders_post_idx",
          "columns": [
            "postId"
          ],
          "isUnique": false
        }
      },
      "foreignKeys": {},
      "compositePrimaryKeys": {
        "crmSocialApprovalReminders_id": {
          "name": "crmSocialApprovalReminders_id",
          "columns": [
            "id"
          ]
        }
      },
      "uniqueConstraints": {},
      "checkConstraint": {}
    },
    "crmSocialCampaignBriefs": {
      "name": "crmSocialCampaignBriefs",
      "columns": {
        "id": {
          "name": "id",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": true
        },
        "organizationId": {
          "name": "organizationId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "campaignId": {
          "name": "campaignId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "createdByUserId": {
          "name": "createdByUserId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "targetAudience": {
          "name": "targetAudience",
          "type": "text",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "keyMessage": {
          "name": "keyMessage",
          "type": "text",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "callToAction": {
          "name": "callToAction",
          "type": "text",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "voiceAndTone": {
          "name": "voiceAndTone",
          "type": "text",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "keywords": {
          "name": "keywords",
          "type": "text",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "approvalDeadlineAt": {
          "name": "approvalDeadlineAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "createdAt": {
          "name": "createdAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        },
        "updatedAt": {
          "name": "updatedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "onUpdate": true,
          "default": "(now())"
        }
      },
      "indexes": {
        "crmSocialCampaignBriefs_campaign_unique": {
          "name": "crmSocialCampaignBriefs_campaign_unique",
          "columns": [
            "campaignId"
          ],
          "isUnique": true
        },
        "crmSocialCampaignBriefs_org_deadline_idx": {
          "name": "crmSocialCampaignBriefs_org_deadline_idx",
          "columns": [
            "organizationId",
            "approvalDeadlineAt"
          ],
          "isUnique": false
        }
      },
      "foreignKeys": {},
      "compositePrimaryKeys": {
        "crmSocialCampaignBriefs_id": {
          "name": "crmSocialCampaignBriefs_id",
          "columns": [
            "id"
          ]
        }
      },
      "uniqueConstraints": {},
      "checkConstraint": {}
    },
    "crmSocialCampaigns": {
      "name": "crmSocialCampaigns",
      "columns": {
        "id": {
          "name": "id",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": true
        },
        "organizationId": {
          "name": "organizationId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "name": {
          "name": "name",
          "type": "varchar(180)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "objective": {
          "name": "objective",
          "type": "enum('awareness','engagement','traffic','leads','sales','retention')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "'engagement'"
        },
        "status": {
          "name": "status",
          "type": "enum('draft','active','paused','completed','archived')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "'draft'"
        },
        "ownerUserId": {
          "name": "ownerUserId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "color": {
          "name": "color",
          "type": "varchar(12)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "'#13B8A6'"
        },
        "startAt": {
          "name": "startAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "endAt": {
          "name": "endAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "notes": {
          "name": "notes",
          "type": "text",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "createdAt": {
          "name": "createdAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        },
        "updatedAt": {
          "name": "updatedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "onUpdate": true,
          "default": "(now())"
        }
      },
      "indexes": {
        "crmSocialCampaigns_org_status_idx": {
          "name": "crmSocialCampaigns_org_status_idx",
          "columns": [
            "organizationId",
            "status"
          ],
          "isUnique": false
        },
        "crmSocialCampaigns_org_dates_idx": {
          "name": "crmSocialCampaigns_org_dates_idx",
          "columns": [
            "organizationId",
            "startAt"
          ],
          "isUnique": false
        }
      },
      "foreignKeys": {},
      "compositePrimaryKeys": {
        "crmSocialCampaigns_id": {
          "name": "crmSocialCampaigns_id",
          "columns": [
            "id"
          ]
        }
      },
      "uniqueConstraints": {},
      "checkConstraint": {}
    },
    "crmSocialContentTemplates": {
      "name": "crmSocialContentTemplates",
      "columns": {
        "id": {
          "name": "id",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": true
        },
        "organizationId": {
          "name": "organizationId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "createdByUserId": {
          "name": "createdByUserId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "name": {
          "name": "name",
          "type": "varchar(180)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "category": {
          "name": "category",
          "type": "varchar(96)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "'General'"
        },
        "body": {
          "name": "body",
          "type": "text",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "suggestedFormat": {
          "name": "suggestedFormat",
          "type": "enum('text','image','carousel','video','story','reel','short')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "'text'"
        },
        "suggestedPlatforms": {
          "name": "suggestedPlatforms",
          "type": "text",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "status": {
          "name": "status",
          "type": "enum('active','archived')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "'active'"
        },
        "createdAt": {
          "name": "createdAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        },
        "updatedAt": {
          "name": "updatedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "onUpdate": true,
          "default": "(now())"
        }
      },
      "indexes": {
        "crmSocialContentTemplates_org_status_idx": {
          "name": "crmSocialContentTemplates_org_status_idx",
          "columns": [
            "organizationId",
            "status"
          ],
          "isUnique": false
        }
      },
      "foreignKeys": {},
      "compositePrimaryKeys": {
        "crmSocialContentTemplates_id": {
          "name": "crmSocialContentTemplates_id",
          "columns": [
            "id"
          ]
        }
      },
      "uniqueConstraints": {},
      "checkConstraint": {}
    },
    "crmSocialEngagements": {
      "name": "crmSocialEngagements",
      "columns": {
        "id": {
          "name": "id",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": true
        },
        "organizationId": {
          "name": "organizationId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "socialAccountId": {
          "name": "socialAccountId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "socialPostId": {
          "name": "socialPostId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "assignedToUserId": {
          "name": "assignedToUserId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "type": {
          "name": "type",
          "type": "enum('comment','message','mention','reply','review')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "authorName": {
          "name": "authorName",
          "type": "varchar(160)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "authorHandle": {
          "name": "authorHandle",
          "type": "varchar(160)",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "content": {
          "name": "content",
          "type": "text",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "priority": {
          "name": "priority",
          "type": "enum('low','normal','high','urgent')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "'normal'"
        },
        "status": {
          "name": "status",
          "type": "enum('new','open','responded','resolved','archived')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "'new'"
        },
        "externalEngagementRef": {
          "name": "externalEngagementRef",
          "type": "varchar(255)",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "receivedAt": {
          "name": "receivedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        },
        "respondedAt": {
          "name": "respondedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "createdAt": {
          "name": "createdAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        },
        "updatedAt": {
          "name": "updatedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "onUpdate": true,
          "default": "(now())"
        }
      },
      "indexes": {
        "crmSocialEngagements_org_status_received_idx": {
          "name": "crmSocialEngagements_org_status_received_idx",
          "columns": [
            "organizationId",
            "status",
            "receivedAt"
          ],
          "isUnique": false
        },
        "crmSocialEngagements_post_idx": {
          "name": "crmSocialEngagements_post_idx",
          "columns": [
            "socialPostId"
          ],
          "isUnique": false
        }
      },
      "foreignKeys": {},
      "compositePrimaryKeys": {
        "crmSocialEngagements_id": {
          "name": "crmSocialEngagements_id",
          "columns": [
            "id"
          ]
        }
      },
      "uniqueConstraints": {},
      "checkConstraint": {}
    },
    "crmSocialMediaAssets": {
      "name": "crmSocialMediaAssets",
      "columns": {
        "id": {
          "name": "id",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": true
        },
        "organizationId": {
          "name": "organizationId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "uploadedByUserId": {
          "name": "uploadedByUserId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "storageKey": {
          "name": "storageKey",
          "type": "varchar(512)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "storageUrl": {
          "name": "storageUrl",
          "type": "varchar(2048)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "fileName": {
          "name": "fileName",
          "type": "varchar(255)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "mimeType": {
          "name": "mimeType",
          "type": "varchar(128)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "kind": {
          "name": "kind",
          "type": "enum('image','video','document')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "bytes": {
          "name": "bytes",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "width": {
          "name": "width",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "height": {
          "name": "height",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "durationSeconds": {
          "name": "durationSeconds",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "altText": {
          "name": "altText",
          "type": "varchar(500)",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "status": {
          "name": "status",
          "type": "enum('active','archived','deleted')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "'active'"
        },
        "createdAt": {
          "name": "createdAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        },
        "updatedAt": {
          "name": "updatedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "onUpdate": true,
          "default": "(now())"
        }
      },
      "indexes": {
        "crmSocialMediaAssets_org_status_idx": {
          "name": "crmSocialMediaAssets_org_status_idx",
          "columns": [
            "organizationId",
            "status"
          ],
          "isUnique": false
        }
      },
      "foreignKeys": {},
      "compositePrimaryKeys": {
        "crmSocialMediaAssets_id": {
          "name": "crmSocialMediaAssets_id",
          "columns": [
            "id"
          ]
        }
      },
      "uniqueConstraints": {
        "crmSocialMediaAssets_storageKey_unique": {
          "name": "crmSocialMediaAssets_storageKey_unique",
          "columns": [
            "storageKey"
          ]
        }
      },
      "checkConstraint": {}
    },
    "crmSocialMetrics": {
      "name": "crmSocialMetrics",
      "columns": {
        "id": {
          "name": "id",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": true
        },
        "organizationId": {
          "name": "organizationId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "socialAccountId": {
          "name": "socialAccountId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "campaignId": {
          "name": "campaignId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "socialPostId": {
          "name": "socialPostId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "platform": {
          "name": "platform",
          "type": "enum('facebook','instagram','linkedin','x','tiktok','youtube','pinterest','threads')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "periodStart": {
          "name": "periodStart",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "periodEnd": {
          "name": "periodEnd",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "impressions": {
          "name": "impressions",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": 0
        },
        "reach": {
          "name": "reach",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": 0
        },
        "engagements": {
          "name": "engagements",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": 0
        },
        "clicks": {
          "name": "clicks",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": 0
        },
        "shares": {
          "name": "shares",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": 0
        },
        "comments": {
          "name": "comments",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": 0
        },
        "saves": {
          "name": "saves",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": 0
        },
        "followersDelta": {
          "name": "followersDelta",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": 0
        },
        "videoViews": {
          "name": "videoViews",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": 0
        },
        "source": {
          "name": "source",
          "type": "enum('manual','provider_sync','webhook')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "'manual'"
        },
        "collectedAt": {
          "name": "collectedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        }
      },
      "indexes": {
        "crmSocialMetrics_org_period_idx": {
          "name": "crmSocialMetrics_org_period_idx",
          "columns": [
            "organizationId",
            "periodStart"
          ],
          "isUnique": false
        },
        "crmSocialMetrics_post_idx": {
          "name": "crmSocialMetrics_post_idx",
          "columns": [
            "socialPostId"
          ],
          "isUnique": false
        }
      },
      "foreignKeys": {},
      "compositePrimaryKeys": {
        "crmSocialMetrics_id": {
          "name": "crmSocialMetrics_id",
          "columns": [
            "id"
          ]
        }
      },
      "uniqueConstraints": {},
      "checkConstraint": {}
    },
    "crmSocialPostApprovals": {
      "name": "crmSocialPostApprovals",
      "columns": {
        "id": {
          "name": "id",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": true
        },
        "organizationId": {
          "name": "organizationId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "postId": {
          "name": "postId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "requestedByUserId": {
          "name": "requestedByUserId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "decidedByUserId": {
          "name": "decidedByUserId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "status": {
          "name": "status",
          "type": "enum('pending','approved','rejected','revoked')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "'pending'"
        },
        "note": {
          "name": "note",
          "type": "text",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "decidedAt": {
          "name": "decidedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "createdAt": {
          "name": "createdAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        },
        "updatedAt": {
          "name": "updatedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "onUpdate": true,
          "default": "(now())"
        }
      },
      "indexes": {
        "crmSocialPostApprovals_org_status_idx": {
          "name": "crmSocialPostApprovals_org_status_idx",
          "columns": [
            "organizationId",
            "status"
          ],
          "isUnique": false
        },
        "crmSocialPostApprovals_post_idx": {
          "name": "crmSocialPostApprovals_post_idx",
          "columns": [
            "postId"
          ],
          "isUnique": false
        }
      },
      "foreignKeys": {},
      "compositePrimaryKeys": {
        "crmSocialPostApprovals_id": {
          "name": "crmSocialPostApprovals_id",
          "columns": [
            "id"
          ]
        }
      },
      "uniqueConstraints": {},
      "checkConstraint": {}
    },
    "crmSocialPostAssets": {
      "name": "crmSocialPostAssets",
      "columns": {
        "id": {
          "name": "id",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": true
        },
        "organizationId": {
          "name": "organizationId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "postId": {
          "name": "postId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "assetId": {
          "name": "assetId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "position": {
          "name": "position",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": 0
        },
        "createdAt": {
          "name": "createdAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        }
      },
      "indexes": {
        "crmSocialPostAssets_post_asset_unique": {
          "name": "crmSocialPostAssets_post_asset_unique",
          "columns": [
            "postId",
            "assetId"
          ],
          "isUnique": true
        },
        "crmSocialPostAssets_org_post_idx": {
          "name": "crmSocialPostAssets_org_post_idx",
          "columns": [
            "organizationId",
            "postId"
          ],
          "isUnique": false
        }
      },
      "foreignKeys": {},
      "compositePrimaryKeys": {
        "crmSocialPostAssets_id": {
          "name": "crmSocialPostAssets_id",
          "columns": [
            "id"
          ]
        }
      },
      "uniqueConstraints": {},
      "checkConstraint": {}
    },
    "crmSocialPosts": {
      "name": "crmSocialPosts",
      "columns": {
        "id": {
          "name": "id",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": true
        },
        "organizationId": {
          "name": "organizationId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "campaignId": {
          "name": "campaignId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "socialAccountId": {
          "name": "socialAccountId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "createdByUserId": {
          "name": "createdByUserId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "title": {
          "name": "title",
          "type": "varchar(180)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "body": {
          "name": "body",
          "type": "text",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "platforms": {
          "name": "platforms",
          "type": "text",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "format": {
          "name": "format",
          "type": "enum('text','image','carousel','video','story','reel','short')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "'text'"
        },
        "mediaUrls": {
          "name": "mediaUrls",
          "type": "text",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "status": {
          "name": "status",
          "type": "enum('draft','pending_approval','approved','scheduled','queued_for_dispatch','publishing','published','failed','rejected')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "'draft'"
        },
        "requiresApproval": {
          "name": "requiresApproval",
          "type": "boolean",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": true
        },
        "scheduledAt": {
          "name": "scheduledAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "publishedAt": {
          "name": "publishedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "approvedByUserId": {
          "name": "approvedByUserId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "approvedAt": {
          "name": "approvedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "approvalNote": {
          "name": "approvalNote",
          "type": "text",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "externalPostRef": {
          "name": "externalPostRef",
          "type": "varchar(255)",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "failureDetail": {
          "name": "failureDetail",
          "type": "text",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "createdAt": {
          "name": "createdAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        },
        "updatedAt": {
          "name": "updatedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "onUpdate": true,
          "default": "(now())"
        }
      },
      "indexes": {
        "crmSocialPosts_org_status_schedule_idx": {
          "name": "crmSocialPosts_org_status_schedule_idx",
          "columns": [
            "organizationId",
            "status",
            "scheduledAt"
          ],
          "isUnique": false
        },
        "crmSocialPosts_campaign_idx": {
          "name": "crmSocialPosts_campaign_idx",
          "columns": [
            "campaignId"
          ],
          "isUnique": false
        },
        "crmSocialPosts_account_idx": {
          "name": "crmSocialPosts_account_idx",
          "columns": [
            "socialAccountId"
          ],
          "isUnique": false
        }
      },
      "foreignKeys": {},
      "compositePrimaryKeys": {
        "crmSocialPosts_id": {
          "name": "crmSocialPosts_id",
          "columns": [
            "id"
          ]
        }
      },
      "uniqueConstraints": {},
      "checkConstraint": {}
    },
    "crmSocialProviderEvents": {
      "name": "crmSocialProviderEvents",
      "columns": {
        "id": {
          "name": "id",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": true
        },
        "organizationId": {
          "name": "organizationId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "socialAccountId": {
          "name": "socialAccountId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "provider": {
          "name": "provider",
          "type": "enum('facebook','instagram','linkedin','x','tiktok','youtube','pinterest','threads')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "eventType": {
          "name": "eventType",
          "type": "varchar(160)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "externalEventId": {
          "name": "externalEventId",
          "type": "varchar(255)",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "payloadHash": {
          "name": "payloadHash",
          "type": "varchar(128)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "sanitizedPayload": {
          "name": "sanitizedPayload",
          "type": "text",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "mappingStatus": {
          "name": "mappingStatus",
          "type": "enum('received','mapped','ignored','rejected')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "'received'"
        },
        "detail": {
          "name": "detail",
          "type": "text",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "occurredAt": {
          "name": "occurredAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "receivedAt": {
          "name": "receivedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        },
        "processedAt": {
          "name": "processedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        }
      },
      "indexes": {
        "crmSocialProviderEvents_provider_external_unique": {
          "name": "crmSocialProviderEvents_provider_external_unique",
          "columns": [
            "organizationId",
            "provider",
            "externalEventId"
          ],
          "isUnique": true
        },
        "crmSocialProviderEvents_org_provider_received_idx": {
          "name": "crmSocialProviderEvents_org_provider_received_idx",
          "columns": [
            "organizationId",
            "provider",
            "receivedAt"
          ],
          "isUnique": false
        }
      },
      "foreignKeys": {},
      "compositePrimaryKeys": {
        "crmSocialProviderEvents_id": {
          "name": "crmSocialProviderEvents_id",
          "columns": [
            "id"
          ]
        }
      },
      "uniqueConstraints": {},
      "checkConstraint": {}
    },
    "crmSocialReportingSyncs": {
      "name": "crmSocialReportingSyncs",
      "columns": {
        "id": {
          "name": "id",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": true
        },
        "organizationId": {
          "name": "organizationId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "socialAccountId": {
          "name": "socialAccountId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "provider": {
          "name": "provider",
          "type": "enum('facebook','instagram','linkedin','x','tiktok','youtube','pinterest','threads')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "status": {
          "name": "status",
          "type": "enum('not_configured','ready','syncing','fresh','stale','error')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "'not_configured'"
        },
        "lastSyncedAt": {
          "name": "lastSyncedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "latestMetricAt": {
          "name": "latestMetricAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "nextSyncAt": {
          "name": "nextSyncAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "lastError": {
          "name": "lastError",
          "type": "text",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "sourceDetail": {
          "name": "sourceDetail",
          "type": "varchar(300)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "createdAt": {
          "name": "createdAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        },
        "updatedAt": {
          "name": "updatedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "onUpdate": true,
          "default": "(now())"
        }
      },
      "indexes": {
        "crmSocialReportingSyncs_account_provider_unique": {
          "name": "crmSocialReportingSyncs_account_provider_unique",
          "columns": [
            "socialAccountId",
            "provider"
          ],
          "isUnique": true
        },
        "crmSocialReportingSyncs_org_status_idx": {
          "name": "crmSocialReportingSyncs_org_status_idx",
          "columns": [
            "organizationId",
            "status"
          ],
          "isUnique": false
        }
      },
      "foreignKeys": {},
      "compositePrimaryKeys": {
        "crmSocialReportingSyncs_id": {
          "name": "crmSocialReportingSyncs_id",
          "columns": [
            "id"
          ]
        }
      },
      "uniqueConstraints": {},
      "checkConstraint": {}
    },
    "crmTasks": {
      "name": "crmTasks",
      "columns": {
        "id": {
          "name": "id",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": true
        },
        "userId": {
          "name": "userId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "organizationId": {
          "name": "organizationId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "ownerUserId": {
          "name": "ownerUserId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "contactId": {
          "name": "contactId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "dealId": {
          "name": "dealId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "title": {
          "name": "title",
          "type": "varchar(255)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "owner": {
          "name": "owner",
          "type": "varchar(120)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "dueAt": {
          "name": "dueAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "dueLabel": {
          "name": "dueLabel",
          "type": "varchar(80)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "status": {
          "name": "status",
          "type": "enum('overdue','today','upcoming','complete')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "'upcoming'"
        },
        "createdAt": {
          "name": "createdAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        },
        "updatedAt": {
          "name": "updatedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "onUpdate": true,
          "default": "(now())"
        }
      },
      "indexes": {
        "crmTasks_org_status_idx": {
          "name": "crmTasks_org_status_idx",
          "columns": [
            "organizationId",
            "status"
          ],
          "isUnique": false
        },
        "crmTasks_org_updated_idx": {
          "name": "crmTasks_org_updated_idx",
          "columns": [
            "organizationId",
            "updatedAt"
          ],
          "isUnique": false
        }
      },
      "foreignKeys": {},
      "compositePrimaryKeys": {
        "crmTasks_id": {
          "name": "crmTasks_id",
          "columns": [
            "id"
          ]
        }
      },
      "uniqueConstraints": {},
      "checkConstraint": {}
    },
    "crmWebhookEndpoints": {
      "name": "crmWebhookEndpoints",
      "columns": {
        "id": {
          "name": "id",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": true
        },
        "organizationId": {
          "name": "organizationId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "connectorInstallationId": {
          "name": "connectorInstallationId",
          "type": "int",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "providerKey": {
          "name": "providerKey",
          "type": "varchar(160)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "endpointKey": {
          "name": "endpointKey",
          "type": "varchar(96)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "secretHash": {
          "name": "secretHash",
          "type": "varchar(128)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "status": {
          "name": "status",
          "type": "enum('active','paused','revoked')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "'active'"
        },
        "allowedEventTypes": {
          "name": "allowedEventTypes",
          "type": "text",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "receivedCount": {
          "name": "receivedCount",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": 0
        },
        "lastReceivedAt": {
          "name": "lastReceivedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "createdByUserId": {
          "name": "createdByUserId",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "createdAt": {
          "name": "createdAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        },
        "updatedAt": {
          "name": "updatedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "onUpdate": true,
          "default": "(now())"
        }
      },
      "indexes": {
        "crmWebhookEndpoints_org_provider_idx": {
          "name": "crmWebhookEndpoints_org_provider_idx",
          "columns": [
            "organizationId",
            "providerKey"
          ],
          "isUnique": false
        }
      },
      "foreignKeys": {},
      "compositePrimaryKeys": {
        "crmWebhookEndpoints_id": {
          "name": "crmWebhookEndpoints_id",
          "columns": [
            "id"
          ]
        }
      },
      "uniqueConstraints": {
        "crmWebhookEndpoints_endpointKey_unique": {
          "name": "crmWebhookEndpoints_endpointKey_unique",
          "columns": [
            "endpointKey"
          ]
        }
      },
      "checkConstraint": {}
    },
    "users": {
      "name": "users",
      "columns": {
        "id": {
          "name": "id",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": true
        },
        "openId": {
          "name": "openId",
          "type": "varchar(64)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "name": {
          "name": "name",
          "type": "text",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "email": {
          "name": "email",
          "type": "varchar(320)",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "loginMethod": {
          "name": "loginMethod",
          "type": "varchar(64)",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "role": {
          "name": "role",
          "type": "enum('user','admin')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "'user'"
        },
        "createdAt": {
          "name": "createdAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        },
        "updatedAt": {
          "name": "updatedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "onUpdate": true,
          "default": "(now())"
        },
        "lastSignedIn": {
          "name": "lastSignedIn",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        }
      },
      "indexes": {},
      "foreignKeys": {},
      "compositePrimaryKeys": {
        "users_id": {
          "name": "users_id",
          "columns": [
            "id"
          ]
        }
      },
      "uniqueConstraints": {
        "users_openId_unique": {
          "name": "users_openId_unique",
          "columns": [
            "openId"
          ]
        }
      },
      "checkConstraint": {}
    }
  },
  "views": {},
  "_meta": {
    "schemas": {},
    "tables": {},
    "columns": {}
  },
  "internal": {
    "tables": {},
    "indexes": {}
  }
}
```


==================================================
FILE: /drizzle/meta/_journal.json
FILENAME: _journal.json
FILE TYPE: json
ROLE: Database schema, migration, or Drizzle metadata
==================================================

```json
{
  "version": "7",
  "dialect": "mysql",
  "entries": [
    {
      "idx": 0,
      "version": "5",
      "when": 1763372440610,
      "tag": "0000_elite_eternals",
      "breakpoints": true
    },
    {
      "idx": 1,
      "version": "5",
      "when": 1786901051754,
      "tag": "0001_demonic_lockjaw",
      "breakpoints": true
    },
    {
      "idx": 2,
      "version": "5",
      "when": 1786990033323,
      "tag": "0002_vengeful_cable",
      "breakpoints": true
    },
    {
      "idx": 3,
      "version": "5",
      "when": 1786991365099,
      "tag": "0003_past_tomorrow_man",
      "breakpoints": true
    },
    {
      "idx": 4,
      "version": "5",
      "when": 1787022778123,
      "tag": "0004_lovely_marvel_zombies",
      "breakpoints": true
    },
    {
      "idx": 5,
      "version": "5",
      "when": 1787040917036,
      "tag": "0005_watery_hawkeye",
      "breakpoints": true
    },
    {
      "idx": 6,
      "version": "5",
      "when": 1787042507011,
      "tag": "0006_equal_firebrand",
      "breakpoints": true
    },
    {
      "idx": 7,
      "version": "5",
      "when": 1787080115827,
      "tag": "0007_fair_inhumans",
      "breakpoints": true
    },
    {
      "idx": 8,
      "version": "5",
      "when": 1787108853273,
      "tag": "0008_giant_santa_claus",
      "breakpoints": true
    },
    {
      "idx": 9,
      "version": "5",
      "when": 1787231559885,
      "tag": "0009_connector_oauth_vault",
      "breakpoints": true
    }
  ]
}
```


==================================================
FILE: /drizzle/migrations/.gitkeep
FILENAME: .gitkeep
FILE TYPE: text
ROLE: Database schema, migration, or Drizzle metadata
==================================================

```text

```


==================================================
FILE: /drizzle/relations.ts
FILENAME: relations.ts
FILE TYPE: ts
ROLE: Database schema, migration, or Drizzle metadata
==================================================

```typescript
import {} from "./schema";
```


==================================================
FILE: /drizzle/schema.ts
FILENAME: schema.ts
FILE TYPE: ts
ROLE: Database schema, migration, or Drizzle metadata
==================================================

```typescript
import { boolean, index, int, mysqlEnum, mysqlTable, text, timestamp, uniqueIndex, varchar } from "drizzle-orm/mysql-core";

/** Core user table backing the Manus OAuth flow. */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const crmOrganizations = mysqlTable("crmOrganizations", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 160 }).notNull(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  createdByUserId: int("createdByUserId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const crmOrgMembers = mysqlTable("crmOrgMembers", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  userId: int("userId").notNull(),
  role: mysqlEnum("role", ["owner", "admin", "member", "viewer"]).default("member").notNull(),
  status: mysqlEnum("status", ["invited", "active", "suspended"]).default("active").notNull(),
  invitedByUserId: int("invitedByUserId"),
  joinedAt: timestamp("joinedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  uniqueIndex("crmOrgMembers_organization_user_unique").on(table.organizationId, table.userId),
  index("crmOrgMembers_user_idx").on(table.userId),
]);

export const crmOrgInvitations = mysqlTable("crmOrgInvitations", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  role: mysqlEnum("role", ["admin", "member", "viewer"]).default("member").notNull(),
  token: [REDACTED_CREDENTIAL] { length: 128 }).notNull().unique(),
  status: mysqlEnum("status", ["pending", "accepted", "revoked", "expired"]).default("pending").notNull(),
  invitedByUserId: int("invitedByUserId").notNull(),
  acceptedByUserId: int("acceptedByUserId"),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("crmOrgInvitations_org_status_idx").on(table.organizationId, table.status),
  index("crmOrgInvitations_email_idx").on(table.email),
]);

/** Existing CRM tables retain userId for backward compatibility; organizationId scopes new collaboration data. */
export const crmContacts = mysqlTable("crmContacts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  organizationId: int("organizationId"),
  ownerUserId: int("ownerUserId"),
  name: varchar("name", { length: 160 }).notNull(),
  initials: varchar("initials", { length: 8 }).notNull(),
  role: varchar("role", { length: 160 }).notNull(),
  company: varchar("company", { length: 160 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 48 }),
  tags: text("tags").notNull(),
  lastActivity: text("lastActivity").notNull(),
  nextAction: text("nextAction").notNull(),
  summary: text("summary").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("crmContacts_org_updated_idx").on(table.organizationId, table.updatedAt),
  index("crmContacts_owner_idx").on(table.ownerUserId),
]);

export const crmDeals = mysqlTable("crmDeals", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  organizationId: int("organizationId"),
  ownerUserId: int("ownerUserId"),
  contactId: int("contactId"),
  name: varchar("name", { length: 180 }).notNull(),
  company: varchar("company", { length: 160 }).notNull(),
  value: int("value").notNull(),
  owner: varchar("owner", { length: 120 }).notNull(),
  stage: mysqlEnum("stage", ["New Lead", "Contacted", "Qualified", "Proposal Sent", "Won", "Lost"]).notNull(),
  nextAction: text("nextAction").notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => [
  index("crmDeals_org_updated_idx").on(table.organizationId, table.updatedAt),
  index("crmDeals_org_stage_idx").on(table.organizationId, table.stage),
]);

export const crmTasks = mysqlTable("crmTasks", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  organizationId: int("organizationId"),
  ownerUserId: int("ownerUserId"),
  contactId: int("contactId").notNull(),
  dealId: int("dealId"),
  title: varchar("title", { length: 255 }).notNull(),
  owner: varchar("owner", { length: 120 }).notNull(),
  dueAt: timestamp("dueAt"),
  dueLabel: varchar("dueLabel", { length: 80 }).notNull(),
  status: mysqlEnum("status", ["overdue", "today", "upcoming", "complete"]).notNull().default("upcoming"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("crmTasks_org_status_idx").on(table.organizationId, table.status),
  index("crmTasks_org_updated_idx").on(table.organizationId, table.updatedAt),
]);

export const crmActivities = mysqlTable("crmActivities", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  organizationId: int("organizationId"),
  actorUserId: int("actorUserId"),
  contactId: int("contactId"),
  dealId: int("dealId"),
  taskId: int("taskId"),
  followUpId: int("followUpId"),
  eventType: varchar("eventType", { length: 64 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  detail: text("detail").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => [
  index("crmActivities_org_created_idx").on(table.organizationId, table.createdAt),
  index("crmActivities_contact_created_idx").on(table.contactId, table.createdAt),
]);

export const crmFollowUps = mysqlTable("crmFollowUps", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  organizationId: int("organizationId"),
  createdByUserId: int("createdByUserId"),
  approvedByUserId: int("approvedByUserId"),
  contactId: int("contactId").notNull(),
  dealId: int("dealId"),
  channel: mysqlEnum("channel", ["gmail", "whatsapp"]).notNull(),
  recipient: varchar("recipient", { length: 320 }).notNull(),
  subject: varchar("subject", { length: 255 }),
  message: text("message").notNull(),
  status: mysqlEnum("status", ["pending_review", "approved", "rejected", "delivered", "failed"]).notNull().default("pending_review"),
  deliveryDetail: text("deliveryDetail"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("crmFollowUps_org_status_idx").on(table.organizationId, table.status),
]);

export const crmImportBatches = mysqlTable("crmImportBatches", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  createdByUserId: int("createdByUserId").notNull(),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  status: mysqlEnum("status", ["draft", "validated", "importing", "completed", "failed"]).default("draft").notNull(),
  mapping: text("mapping").notNull(),
  assignment: text("assignment").notNull(),
  totalRows: int("totalRows").default(0).notNull(),
  importedRows: int("importedRows").default(0).notNull(),
  rejectedRows: int("rejectedRows").default(0).notNull(),
  errors: text("errors"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [index("crmImportBatches_org_created_idx").on(table.organizationId, table.createdAt)]);

export const crmAutomationRules = mysqlTable("crmAutomationRules", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  createdByUserId: int("createdByUserId").notNull(),
  updatedByUserId: int("updatedByUserId"),
  name: varchar("name", { length: 160 }).notNull(),
  description: text("description"),
  status: mysqlEnum("status", ["draft", "active", "paused", "archived"]).default("draft").notNull(),
  triggerType: mysqlEnum("triggerType", ["new_contact", "deal_stage_change", "task_overdue", "form_submission", "webhook", "schedule"]).notNull(),
  conditions: text("conditions").notNull(),
  actions: text("actions").notNull(),
  requiresApproval: boolean("requiresApproval").default(true).notNull(),
  scheduleCron: varchar("scheduleCron", { length: 120 }),
  heartbeatTaskUid: varchar("heartbeatTaskUid", { length: 160 }),
  lastRunAt: timestamp("lastRunAt"),
  nextRunAt: timestamp("nextRunAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("crmAutomationRules_org_status_idx").on(table.organizationId, table.status),
  index("crmAutomationRules_org_trigger_idx").on(table.organizationId, table.triggerType),
]);

/** Review records for AI-generated workflow drafts. These records never authorize external execution. */
export const crmAIProposals = mysqlTable("crmAIProposals", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  createdByUserId: int("createdByUserId").notNull(),
  reviewedByUserId: int("reviewedByUserId"),
  prompt: text("prompt").notNull(),
  transcript: text("transcript"),
  proposal: text("proposal").notNull(),
  status: mysqlEnum("status", ["pending", "approved", "rejected", "draft_created"]).default("pending").notNull(),
  reviewNote: text("reviewNote"),
  draftRuleId: int("draftRuleId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("crmAIProposals_org_status_created_idx").on(table.organizationId, table.status, table.createdAt),
  index("crmAIProposals_creator_created_idx").on(table.createdByUserId, table.createdAt),
  index("crmAIProposals_draft_rule_idx").on(table.draftRuleId),
]);

export const crmAutomationRuns = mysqlTable("crmAutomationRuns", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  ruleId: int("ruleId").notNull(),
  initiatedByUserId: int("initiatedByUserId"),
  status: mysqlEnum("status", ["queued", "running", "succeeded", "needs_approval", "failed", "cancelled"]).default("queued").notNull(),
  triggerEvent: text("triggerEvent").notNull(),
  inputSnapshot: text("inputSnapshot").notNull(),
  result: text("result"),
  errorDetail: text("errorDetail"),
  startedAt: timestamp("startedAt"),
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("crmAutomationRuns_org_created_idx").on(table.organizationId, table.createdAt),
  index("crmAutomationRuns_rule_created_idx").on(table.ruleId, table.createdAt),
]);

/** Schedule metadata. Individual action executions live in crmJobQueue. */
export const crmAutomationJobs = mysqlTable("crmAutomationJobs", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  ruleId: int("ruleId").notNull(),
  jobKind: mysqlEnum("jobKind", ["schedule", "retry_sweep", "reconciliation"]).default("schedule").notNull(),
  cronExpression: varchar("cronExpression", { length: 120 }),
  heartbeatTaskUid: varchar("heartbeatTaskUid", { length: 160 }),
  enabled: boolean("enabled").default(true).notNull(),
  lastExecutedAt: timestamp("lastExecutedAt"),
  nextExecutionAt: timestamp("nextExecutionAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [index("crmAutomationJobs_rule_idx").on(table.ruleId)]);

export const crmJobQueue = mysqlTable("crmJobQueue", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  ruleId: int("ruleId"),
  runId: int("runId"),
  actionType: varchar("actionType", { length: 80 }).notNull(),
  payload: text("payload").notNull(),
  status: mysqlEnum("status", ["queued", "processing", "retry_wait", "awaiting_approval", "completed", "failed", "dead_letter", "cancelled"]).default("queued").notNull(),
  attempts: int("attempts").default(0).notNull(),
  maxAttempts: int("maxAttempts").default(3).notNull(),
  availableAt: timestamp("availableAt").defaultNow().notNull(),
  lockedAt: timestamp("lockedAt"),
  leaseId: varchar("leaseId", { length: 80 }),
  requiresApproval: boolean("requiresApproval").default(false).notNull(),
  approvedByUserId: int("approvedByUserId"),
  approvedAt: timestamp("approvedAt"),
  lastError: text("lastError"),
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("crmJobQueue_status_available_idx").on(table.status, table.availableAt),
  index("crmJobQueue_org_created_idx").on(table.organizationId, table.createdAt),
  index("crmJobQueue_run_idx").on(table.runId),
]);

export const crmDeadLetterQueue = mysqlTable("crmDeadLetterQueue", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  jobId: int("jobId").notNull(),
  reason: text("reason").notNull(),
  payload: text("payload").notNull(),
  status: mysqlEnum("status", ["open", "requeued", "discarded"]).default("open").notNull(),
  resolvedByUserId: int("resolvedByUserId"),
  resolvedAt: timestamp("resolvedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  uniqueIndex("crmDeadLetterQueue_job_unique").on(table.jobId),
  index("crmDeadLetterQueue_org_status_idx").on(table.organizationId, table.status),
]);

export const crmAuditLogs = mysqlTable("crmAuditLogs", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  actorUserId: int("actorUserId"),
  actorType: mysqlEnum("actorType", ["user", "system", "webhook"]).default("user").notNull(),
  entityType: varchar("entityType", { length: 80 }).notNull(),
  entityId: varchar("entityId", { length: 80 }),
  action: varchar("action", { length: 120 }).notNull(),
  outcome: mysqlEnum("outcome", ["allowed", "denied", "succeeded", "failed", "queued"]).notNull(),
  detail: text("detail").notNull(),
  metadata: text("metadata"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => [
  index("crmAuditLogs_org_created_idx").on(table.organizationId, table.createdAt),
  index("crmAuditLogs_entity_idx").on(table.entityType, table.entityId),
]);

/** A status-only connector installation. Provider credentials never enter this table. */
export const crmConnectorInstallations = mysqlTable("crmConnectorInstallations", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  catalogKey: varchar("catalogKey", { length: 160 }).notNull(),
  connectorName: varchar("connectorName", { length: 160 }).notNull(),
  category: varchar("category", { length: 160 }).notNull(),
  connectionMode: mysqlEnum("connectionMode", ["manus_api", "server_secret", "provider_oauth", "webhook"]).notNull(),
  status: mysqlEnum("status", ["not_connected", "configuration_needed", "connected", "paused", "error"]).default("not_connected").notNull(),
  isEnabled: boolean("isEnabled").default(false).notNull(),
  configuredByUserId: int("configuredByUserId"),
  lastCheckedAt: timestamp("lastCheckedAt"),
  statusDetail: text("statusDetail"),
  metadata: text("metadata"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  uniqueIndex("crmConnectorInstallations_org_catalog_unique").on(table.organizationId, table.catalogKey),
  index("crmConnectorInstallations_org_category_idx").on(table.organizationId, table.category),
]);

/** One-time, hashed authorization states. Raw state values never persist. */
export const crmConnectorOAuthStates = mysqlTable("crmConnectorOAuthStates", {
  id: int("id").autoincrement().primaryKey(),
  stateHash: varchar("stateHash", { length: 128 }).notNull().unique(),
  organizationId: int("organizationId").notNull(),
  initiatedByUserId: int("initiatedByUserId").notNull(),
  catalogKey: varchar("catalogKey", { length: 160 }).notNull(),
  returnUrl: text("returnUrl").notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  consumedAt: timestamp("consumedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => [
  index("crmConnectorOAuthStates_org_connector_idx").on(table.organizationId, table.catalogKey),
  index("crmConnectorOAuthStates_expiry_idx").on(table.expiresAt),
]);

/** Provider tokens are encrypted at rest and never returned through the mobile API. */
export const crmConnectorCredentialVault = mysqlTable("crmConnectorCredentialVault", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  connectorInstallationId: int("connectorInstallationId").notNull().unique(),
  providerKey: varchar("providerKey", { length: 160 }).notNull(),
  encryptedPayload: text("encryptedPayload").notNull(),
  initializationVector: varchar("initializationVector", { length: 64 }).notNull(),
  authenticationTag: varchar("authenticationTag", { length: 64 }).notNull(),
  scopes: text("scopes"),
  expiresAt: timestamp("expiresAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("crmConnectorCredentialVault_org_provider_idx").on(table.organizationId, table.providerKey),
]);

/** Inbound endpoints store only a one-way shared-secret hash, never provider keys or raw secrets. */
export const crmWebhookEndpoints = mysqlTable("crmWebhookEndpoints", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  connectorInstallationId: int("connectorInstallationId"),
  providerKey: varchar("providerKey", { length: 160 }).notNull(),
  endpointKey: varchar("endpointKey", { length: 96 }).notNull().unique(),
  secretHash: [REDACTED_CREDENTIAL] { length: 128 }).notNull(),
  status: mysqlEnum("status", ["active", "paused", "revoked"]).default("active").notNull(),
  allowedEventTypes: text("allowedEventTypes").notNull(),
  receivedCount: int("receivedCount").default(0).notNull(),
  lastReceivedAt: timestamp("lastReceivedAt"),
  createdByUserId: int("createdByUserId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("crmWebhookEndpoints_org_provider_idx").on(table.organizationId, table.providerKey),
]);

/** Social account status only. Provider tokens remain in the approved server-side connector boundary. */
export const crmSocialAccounts = mysqlTable("crmSocialAccounts", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  connectorInstallationId: int("connectorInstallationId"),
  platform: mysqlEnum("platform", ["facebook", "instagram", "linkedin", "x", "tiktok", "youtube", "pinterest", "threads"]).notNull(),
  displayName: varchar("displayName", { length: 160 }).notNull(),
  handle: varchar("handle", { length: 160 }),
  externalAccountRef: varchar("externalAccountRef", { length: 255 }),
  status: mysqlEnum("status", ["not_connected", "configuration_needed", "connected", "paused", "error"]).default("not_connected").notNull(),
  publishingEnabled: boolean("publishingEnabled").default(false).notNull(),
  statusDetail: text("statusDetail"),
  metadata: text("metadata"),
  lastSyncedAt: timestamp("lastSyncedAt"),
  createdByUserId: int("createdByUserId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("crmSocialAccounts_org_platform_idx").on(table.organizationId, table.platform),
  index("crmSocialAccounts_connector_idx").on(table.connectorInstallationId),
]);

export const crmSocialCampaigns = mysqlTable("crmSocialCampaigns", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  name: varchar("name", { length: 180 }).notNull(),
  objective: mysqlEnum("objective", ["awareness", "engagement", "traffic", "leads", "sales", "retention"]).default("engagement").notNull(),
  status: mysqlEnum("status", ["draft", "active", "paused", "completed", "archived"]).default("draft").notNull(),
  ownerUserId: int("ownerUserId").notNull(),
  color: varchar("color", { length: 12 }).default("#13B8A6").notNull(),
  startAt: timestamp("startAt"),
  endAt: timestamp("endAt"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("crmSocialCampaigns_org_status_idx").on(table.organizationId, table.status),
  index("crmSocialCampaigns_org_dates_idx").on(table.organizationId, table.startAt),
]);

export const crmSocialPosts = mysqlTable("crmSocialPosts", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  campaignId: int("campaignId"),
  socialAccountId: int("socialAccountId"),
  createdByUserId: int("createdByUserId").notNull(),
  title: varchar("title", { length: 180 }).notNull(),
  body: text("body").notNull(),
  platforms: text("platforms").notNull(),
  format: mysqlEnum("format", ["text", "image", "carousel", "video", "story", "reel", "short"]).default("text").notNull(),
  mediaUrls: text("mediaUrls").notNull(),
  status: mysqlEnum("status", ["draft", "pending_approval", "approved", "scheduled", "queued_for_dispatch", "publishing", "published", "failed", "rejected"]).default("draft").notNull(),
  requiresApproval: boolean("requiresApproval").default(true).notNull(),
  scheduledAt: timestamp("scheduledAt"),
  publishedAt: timestamp("publishedAt"),
  approvedByUserId: int("approvedByUserId"),
  approvedAt: timestamp("approvedAt"),
  approvalNote: text("approvalNote"),
  externalPostRef: varchar("externalPostRef", { length: 255 }),
  failureDetail: text("failureDetail"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("crmSocialPosts_org_status_schedule_idx").on(table.organizationId, table.status, table.scheduledAt),
  index("crmSocialPosts_campaign_idx").on(table.campaignId),
  index("crmSocialPosts_account_idx").on(table.socialAccountId),
]);

export const crmSocialPostApprovals = mysqlTable("crmSocialPostApprovals", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  postId: int("postId").notNull(),
  requestedByUserId: int("requestedByUserId").notNull(),
  decidedByUserId: int("decidedByUserId"),
  status: mysqlEnum("status", ["pending", "approved", "rejected", "revoked"]).default("pending").notNull(),
  note: text("note"),
  decidedAt: timestamp("decidedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("crmSocialPostApprovals_org_status_idx").on(table.organizationId, table.status),
  index("crmSocialPostApprovals_post_idx").on(table.postId),
]);

export const crmSocialEngagements = mysqlTable("crmSocialEngagements", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  socialAccountId: int("socialAccountId"),
  socialPostId: int("socialPostId"),
  assignedToUserId: int("assignedToUserId"),
  type: mysqlEnum("type", ["comment", "message", "mention", "reply", "review"]).notNull(),
  authorName: varchar("authorName", { length: 160 }).notNull(),
  authorHandle: varchar("authorHandle", { length: 160 }),
  content: text("content").notNull(),
  priority: mysqlEnum("priority", ["low", "normal", "high", "urgent"]).default("normal").notNull(),
  status: mysqlEnum("status", ["new", "open", "responded", "resolved", "archived"]).default("new").notNull(),
  externalEngagementRef: varchar("externalEngagementRef", { length: 255 }),
  receivedAt: timestamp("receivedAt").defaultNow().notNull(),
  respondedAt: timestamp("respondedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("crmSocialEngagements_org_status_received_idx").on(table.organizationId, table.status, table.receivedAt),
  index("crmSocialEngagements_post_idx").on(table.socialPostId),
]);

export const crmSocialMetrics = mysqlTable("crmSocialMetrics", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  socialAccountId: int("socialAccountId"),
  campaignId: int("campaignId"),
  socialPostId: int("socialPostId"),
  platform: mysqlEnum("platform", ["facebook", "instagram", "linkedin", "x", "tiktok", "youtube", "pinterest", "threads"]).notNull(),
  periodStart: timestamp("periodStart").notNull(),
  periodEnd: timestamp("periodEnd").notNull(),
  impressions: int("impressions").default(0).notNull(),
  reach: int("reach").default(0).notNull(),
  engagements: int("engagements").default(0).notNull(),
  clicks: int("clicks").default(0).notNull(),
  shares: int("shares").default(0).notNull(),
  comments: int("comments").default(0).notNull(),
  saves: int("saves").default(0).notNull(),
  followersDelta: int("followersDelta").default(0).notNull(),
  videoViews: int("videoViews").default(0).notNull(),
  source: mysqlEnum("source", ["manual", "provider_sync", "webhook"]).default("manual").notNull(),
  collectedAt: timestamp("collectedAt").defaultNow().notNull(),
}, (table) => [
  index("crmSocialMetrics_org_period_idx").on(table.organizationId, table.periodStart),
  index("crmSocialMetrics_post_idx").on(table.socialPostId),
]);

/** Files are stored in managed object storage; this table contains metadata and access references only. */
export const crmSocialMediaAssets = mysqlTable("crmSocialMediaAssets", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  uploadedByUserId: int("uploadedByUserId").notNull(),
  storageKey: varchar("storageKey", { length: 512 }).notNull().unique(),
  storageUrl: varchar("storageUrl", { length: 2048 }).notNull(),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  mimeType: varchar("mimeType", { length: 128 }).notNull(),
  kind: mysqlEnum("kind", ["image", "video", "document"]).notNull(),
  bytes: int("bytes").notNull(),
  width: int("width"),
  height: int("height"),
  durationSeconds: int("durationSeconds"),
  altText: varchar("altText", { length: 500 }),
  status: mysqlEnum("status", ["active", "archived", "deleted"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("crmSocialMediaAssets_org_status_idx").on(table.organizationId, table.status),
]);

export const crmSocialPostAssets = mysqlTable("crmSocialPostAssets", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  postId: int("postId").notNull(),
  assetId: int("assetId").notNull(),
  position: int("position").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("crmSocialPostAssets_post_asset_unique").on(table.postId, table.assetId),
  index("crmSocialPostAssets_org_post_idx").on(table.organizationId, table.postId),
]);

export const crmSocialContentTemplates = mysqlTable("crmSocialContentTemplates", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  createdByUserId: int("createdByUserId").notNull(),
  name: varchar("name", { length: 180 }).notNull(),
  category: varchar("category", { length: 96 }).default("General").notNull(),
  body: text("body").notNull(),
  suggestedFormat: mysqlEnum("suggestedFormat", ["text", "image", "carousel", "video", "story", "reel", "short"]).default("text").notNull(),
  suggestedPlatforms: text("suggestedPlatforms").notNull(),
  status: mysqlEnum("status", ["active", "archived"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("crmSocialContentTemplates_org_status_idx").on(table.organizationId, table.status),
]);

export const crmSocialCampaignBriefs = mysqlTable("crmSocialCampaignBriefs", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  campaignId: int("campaignId").notNull(),
  createdByUserId: int("createdByUserId").notNull(),
  targetAudience: text("targetAudience"),
  keyMessage: text("keyMessage"),
  callToAction: text("callToAction"),
  voiceAndTone: text("voiceAndTone"),
  keywords: text("keywords").notNull(),
  approvalDeadlineAt: timestamp("approvalDeadlineAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  uniqueIndex("crmSocialCampaignBriefs_campaign_unique").on(table.campaignId),
  index("crmSocialCampaignBriefs_org_deadline_idx").on(table.organizationId, table.approvalDeadlineAt),
]);

/** Reminders are in-product, auditable signals; they do not send external communications without separate approval. */
export const crmSocialApprovalReminders = mysqlTable("crmSocialApprovalReminders", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  postId: int("postId").notNull(),
  createdByUserId: int("createdByUserId").notNull(),
  dueAt: timestamp("dueAt").notNull(),
  status: mysqlEnum("status", ["pending", "due", "acknowledged", "cancelled"]).default("pending").notNull(),
  note: varchar("note", { length: 500 }),
  acknowledgedByUserId: int("acknowledgedByUserId"),
  acknowledgedAt: timestamp("acknowledgedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("crmSocialApprovalReminders_org_status_due_idx").on(table.organizationId, table.status, table.dueAt),
  index("crmSocialApprovalReminders_post_idx").on(table.postId),
]);

/** Sanitized provider event metadata supports idempotent mapping without retaining tokens or raw provider credentials. */
export const crmSocialProviderEvents = mysqlTable("crmSocialProviderEvents", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  socialAccountId: int("socialAccountId"),
  provider: mysqlEnum("provider", ["facebook", "instagram", "linkedin", "x", "tiktok", "youtube", "pinterest", "threads"]).notNull(),
  eventType: varchar("eventType", { length: 160 }).notNull(),
  externalEventId: varchar("externalEventId", { length: 255 }),
  payloadHash: varchar("payloadHash", { length: 128 }).notNull(),
  sanitizedPayload: text("sanitizedPayload"),
  mappingStatus: mysqlEnum("mappingStatus", ["received", "mapped", "ignored", "rejected"]).default("received").notNull(),
  detail: text("detail"),
  occurredAt: timestamp("occurredAt"),
  receivedAt: timestamp("receivedAt").defaultNow().notNull(),
  processedAt: timestamp("processedAt"),
}, (table) => [
  uniqueIndex("crmSocialProviderEvents_provider_external_unique").on(table.organizationId, table.provider, table.externalEventId),
  index("crmSocialProviderEvents_org_provider_received_idx").on(table.organizationId, table.provider, table.receivedAt),
]);

export const crmSocialReportingSyncs = mysqlTable("crmSocialReportingSyncs", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  socialAccountId: int("socialAccountId").notNull(),
  provider: mysqlEnum("provider", ["facebook", "instagram", "linkedin", "x", "tiktok", "youtube", "pinterest", "threads"]).notNull(),
  status: mysqlEnum("status", ["not_configured", "ready", "syncing", "fresh", "stale", "error"]).default("not_configured").notNull(),
  lastSyncedAt: timestamp("lastSyncedAt"),
  latestMetricAt: timestamp("latestMetricAt"),
  nextSyncAt: timestamp("nextSyncAt"),
  lastError: text("lastError"),
  sourceDetail: varchar("sourceDetail", { length: 300 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  uniqueIndex("crmSocialReportingSyncs_account_provider_unique").on(table.socialAccountId, table.provider),
  index("crmSocialReportingSyncs_org_status_idx").on(table.organizationId, table.status),
]);

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type CRMOrganization = typeof crmOrganizations.$inferSelect;
export type CRMOrgMember = typeof crmOrgMembers.$inferSelect;
export type CRMOrgInvitation = typeof crmOrgInvitations.$inferSelect;
export type CRMContact = typeof crmContacts.$inferSelect;
export type CRMDeal = typeof crmDeals.$inferSelect;
export type CRMTask = typeof crmTasks.$inferSelect;
export type CRMActivity = typeof crmActivities.$inferSelect;
export type CRMFollowUp = typeof crmFollowUps.$inferSelect;
export type CRMAutomationRule = typeof crmAutomationRules.$inferSelect;
export type CRMAutomationRun = typeof crmAutomationRuns.$inferSelect;
export type CRMJobQueueItem = typeof crmJobQueue.$inferSelect;
export type CRMConnectorInstallation = typeof crmConnectorInstallations.$inferSelect;
export type CRMWebhookEndpoint = typeof crmWebhookEndpoints.$inferSelect;
export type CRMSocialAccount = typeof crmSocialAccounts.$inferSelect;
export type CRMSocialCampaign = typeof crmSocialCampaigns.$inferSelect;
export type CRMSocialPost = typeof crmSocialPosts.$inferSelect;
export type CRMSocialPostApproval = typeof crmSocialPostApprovals.$inferSelect;
export type CRMSocialEngagement = typeof crmSocialEngagements.$inferSelect;
export type CRMSocialMetric = typeof crmSocialMetrics.$inferSelect;
export type CRMSocialMediaAsset = typeof crmSocialMediaAssets.$inferSelect;
export type CRMSocialPostAsset = typeof crmSocialPostAssets.$inferSelect;
export type CRMSocialContentTemplate = typeof crmSocialContentTemplates.$inferSelect;
export type CRMSocialCampaignBrief = typeof crmSocialCampaignBriefs.$inferSelect;
export type CRMSocialApprovalReminder = typeof crmSocialApprovalReminders.$inferSelect;
export type CRMSocialProviderEvent = typeof crmSocialProviderEvents.$inferSelect;
export type CRMSocialReportingSync = typeof crmSocialReportingSyncs.$inferSelect;
```


==================================================
FILE: /eslint.config.js
FILENAME: eslint.config.js
FILE TYPE: js
ROLE: Project configuration, documentation, or supporting source file
==================================================

```javascript
// https://docs.expo.dev/guides/using-eslint/
import { defineConfig } from "eslint/config";
import expoConfig from "eslint-config-expo/flat.js";

export default defineConfig([
  expoConfig,
  {
    ignores: ["dist/*"],
  },
]);
```


==================================================
FILE: /expo-env.d.ts
FILENAME: expo-env.d.ts
FILE TYPE: ts
ROLE: Project configuration, documentation, or supporting source file
==================================================

```typescript
/// <reference types="expo/types" />

// NOTE: This file should not be edited and should be in your git ignore
```


==================================================
FILE: /global.css
FILENAME: global.css
FILE TYPE: css
ROLE: Project configuration, documentation, or supporting source file
==================================================

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

/* React Native Web can otherwise apply a browser-default yellow focus ring. */
input:focus,
textarea:focus {
  outline: none !important;
  box-shadow: none !important;
}
```


==================================================
FILE: /google_oauth_setup_status.md
FILENAME: google_oauth_setup_status.md
FILE TYPE: md
ROLE: Project configuration, documentation, or supporting source file
==================================================

```markdown
# Google OAuth Setup Status

## Verified browser state

- Google Cloud Console was opened at `https://console.cloud.google.com/projectselector2/apis/credentials?supportedpurview=project`.
- The user authenticated to Google Cloud using the intended Gmail account in the connected browser session.
- The user explicitly confirmed acceptance of the Google Cloud Terms of Service for this setup.
- The terms checkbox was selected and the agreement submission completed; the welcome modal no longer appears.
- A Google Cloud project named **Vintage Automations CRM** was created and selected with project ID `vintage-automations-crm`.
- The Gmail API page was opened at `https://console.cloud.google.com/apis/library/gmail.googleapis.com?project=vintage-automations-crm`.
- The Gmail API enable control was selected; the console now displays the enabled-service page state rather than the enable control.
- Google Auth Platform is open for the project and is not yet configured; its setup flow begins with a **Get started** control.
- The OAuth application was named **Vintage Automations CRM** and the signed-in Gmail address was selected as its user-support email.
- The OAuth audience is configured as **External** so the account can be added as a development test user.
- The setup reached the final policy acknowledgement. Browser navigation then lost the active Google Cloud page; resume at the Google Auth Platform configuration for project `vintage-automations-crm` and complete the approved policy acknowledgement before creating the OAuth client.

## Next operational steps

1. Configure the OAuth consent screen for the `vintage-automations-crm` project through the Google Auth Platform setup flow.
2. Create a suitable OAuth client.
3. Store only the issued client ID and client secret in protected server-side configuration.

## Security boundary

No Google password, one-time verification code, or private credential has been entered into project files or chat. Gmail access will remain approval-first in the mobile CRM.
```


==================================================
FILE: /hooks/use-auth.ts
FILENAME: use-auth.ts
FILE TYPE: ts
ROLE: Mobile state and data-access hook
==================================================

```typescript
import * as Api from "@/lib/_core/api";
import * as Auth from "@/lib/_core/auth";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Platform } from "react-native";

type UseAuthOptions = {
  autoFetch?: boolean;
};

export function useAuth(options?: UseAuthOptions) {
  const { autoFetch = true } = options ?? {};
  const [user, setUser] = useState<Auth.User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchUser = useCallback(async () => {
    console.log("[useAuth] fetchUser called");
    try {
      setLoading(true);
      setError(null);

      // Web platform: use cookie-based auth, fetch user from API
      if (Platform.OS === "web") {
        console.log("[useAuth] Web platform: fetching user from API...");
        const apiUser = await Api.getMe();
        console.log("[useAuth] API user response:", apiUser);

        if (apiUser) {
          const userInfo: Auth.User = {
            id: apiUser.id,
            openId: apiUser.openId,
            name: apiUser.name,
            email: apiUser.email,
            loginMethod: apiUser.loginMethod,
            lastSignedIn: new Date(apiUser.lastSignedIn),
          };
          setUser(userInfo);
          // Cache user info in localStorage for faster subsequent loads
          await Auth.setUserInfo(userInfo);
          console.log("[useAuth] Web user set from API:", userInfo);
        } else {
          console.log("[useAuth] Web: No authenticated user from API");
          setUser(null);
          await Auth.clearUserInfo();
        }
        return;
      }

      // Native platform: use token-based auth
      console.log("[useAuth] Native platform: checking for session token...");
      const sessionToken = await Auth.getSessionToken();
      console.log(
        "[useAuth] Session token:",
        sessionToken ? `present (${sessionToken.substring(0, 20)}...)` : "missing",
      );
      if (!sessionToken) {
        console.log("[useAuth] No session token, setting user to null");
        setUser(null);
        return;
      }

      // Use cached user info for native (token validates the session)
      const cachedUser = await Auth.getUserInfo();
      console.log("[useAuth] Cached user:", cachedUser);
      if (cachedUser) {
        console.log("[useAuth] Using cached user info");
        setUser(cachedUser);
      } else {
        console.log("[useAuth] No cached user, setting user to null");
        setUser(null);
      }
    } catch (err) {
      const error = err instanceof Error ? err : new Error("Failed to fetch user");
      console.error("[useAuth] fetchUser error:", error);
      setError(error);
      setUser(null);
    } finally {
      setLoading(false);
      console.log("[useAuth] fetchUser completed, loading:", false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await Api.logout();
    } catch (err) {
      console.error("[Auth] Logout API call failed:", err);
      // Continue with logout even if API call fails
    } finally {
      await Auth.removeSessionToken();
      await Auth.clearUserInfo();
      setUser(null);
      setError(null);
    }
  }, []);

  const isAuthenticated = useMemo(() => Boolean(user), [user]);

  useEffect(() => {
    console.log("[useAuth] useEffect triggered, autoFetch:", autoFetch, "platform:", Platform.OS);
    if (autoFetch) {
      if (Platform.OS === "web") {
        // Web: fetch user from API directly (user will login manually if needed)
        console.log("[useAuth] Web: fetching user from API...");
        fetchUser();
      } else {
        // Native: check for cached user info first for faster initial load
        Auth.getUserInfo().then((cachedUser) => {
          console.log("[useAuth] Native cached user check:", cachedUser);
          if (cachedUser) {
            console.log("[useAuth] Native: setting cached user immediately");
            setUser(cachedUser);
            setLoading(false);
          } else {
            // No cached user, check session token
            fetchUser();
          }
        });
      }
    } else {
      console.log("[useAuth] autoFetch disabled, setting loading to false");
      setLoading(false);
    }
  }, [autoFetch, fetchUser]);

  useEffect(() => {
    console.log("[useAuth] State updated:", {
      hasUser: !!user,
      loading,
      isAuthenticated,
      error: error?.message,
    });
  }, [user, loading, isAuthenticated, error]);

  return {
    user,
    loading,
    error,
    isAuthenticated,
    refresh: fetchUser,
    logout,
  };
}
```


==================================================
FILE: /hooks/use-color-scheme.ts
FILENAME: use-color-scheme.ts
FILE TYPE: ts
ROLE: Mobile state and data-access hook
==================================================

```typescript
import { useThemeContext } from "@/lib/theme-provider";

export function useColorScheme() {
  return useThemeContext().colorScheme;
}
```


==================================================
FILE: /hooks/use-color-scheme.web.ts
FILENAME: use-color-scheme.web.ts
FILE TYPE: ts
ROLE: Mobile state and data-access hook
==================================================

```typescript
import { useEffect, useState } from "react";
import { useColorScheme as useRNColorScheme } from "react-native";

/**
 * To support static rendering, this value needs to be re-calculated on the client side for web
 */
export function useColorScheme() {
  const [hasHydrated, setHasHydrated] = useState(false);

  useEffect(() => {
    setHasHydrated(true);
  }, []);

  const colorScheme = useRNColorScheme();

  if (hasHydrated) {
    return colorScheme;
  }

  return "light";
}
```


==================================================
FILE: /hooks/use-colors.ts
FILENAME: use-colors.ts
FILE TYPE: ts
ROLE: Mobile state and data-access hook
==================================================

```typescript
import { Colors, type ColorScheme, type ThemeColorPalette } from "@/constants/theme";
import { useColorScheme } from "./use-color-scheme";

/**
 * Returns the current theme's color palette.
 * Usage: const colors = useColors(); then colors.text, colors.background, etc.
 */
export function useColors(colorSchemeOverride?: ColorScheme): ThemeColorPalette {
  const colorSchema = useColorScheme();
  const scheme = (colorSchemeOverride ?? colorSchema ?? "light") as ColorScheme;
  return Colors[scheme];
}
```


==================================================
FILE: /hooks/use-persistent-crm.ts
FILENAME: use-persistent-crm.ts
FILE TYPE: ts
ROLE: Mobile state and data-access hook
==================================================

```typescript
import { useCallback } from "react";

import { useAuth } from "@/hooks/use-auth";
import { startOAuthLogin } from "@/constants/oauth";
import { trpc } from "@/lib/trpc";

export function usePersistentCRM() {
  const auth = useAuth();
  const utils = trpc.useUtils();
  const workspaceQuery = trpc.crm.workspace.useQuery(undefined, {
    enabled: auth.isAuthenticated,
    staleTime: 15_000,
  });
  const organizationQuery = trpc.crm.organization.useQuery(undefined, {
    enabled: auth.isAuthenticated,
    staleTime: 30_000,
  });
  const connectorsQuery = trpc.crm.connectors.useQuery(undefined, {
    enabled: auth.isAuthenticated,
    staleTime: 30_000,
  });
  const webhookEndpointsQuery = trpc.crm.webhookEndpoints.useQuery(undefined, {
    enabled: auth.isAuthenticated,
    staleTime: 15_000,
  });
  const socialWorkspaceQuery = trpc.crm.socialWorkspace.useQuery(undefined, {
    enabled: auth.isAuthenticated,
    staleTime: 15_000,
  });
  const assistantProposalsQuery = trpc.assistant.listProposals.useQuery(undefined, {
    enabled: auth.isAuthenticated,
    staleTime: 15_000,
  });
  const connectorReadinessQuery = trpc.connectors.getReadiness.useQuery(undefined, {
    enabled: auth.isAuthenticated,
    staleTime: 30_000,
  });
  const intelligenceOverviewQuery = trpc.intelligence.getOverview.useQuery({ range: "30d" }, {
    enabled: auth.isAuthenticated,
    staleTime: 30_000,
  });
  const scoutingOverviewQuery = trpc.scouting.getOverview.useQuery(undefined, {
    enabled: auth.isAuthenticated,
    staleTime: 30_000,
  });
  const scalingOverviewQuery = trpc.scaling.getOverview.useQuery(undefined, {
    enabled: auth.isAuthenticated,
    staleTime: 30_000,
  });
  const refresh = useCallback(async () => {
    await Promise.all([
      utils.crm.workspace.invalidate(),
      utils.crm.organization.invalidate(),
      utils.crm.connectors.invalidate(),
      utils.crm.webhookEndpoints.invalidate(),
      utils.crm.automationWorkspace.invalidate(),
      utils.crm.socialWorkspace.invalidate(),
      utils.crm.socialAnalytics.invalidate(),
      utils.assistant.listProposals.invalidate(),
      utils.connectors.getReadiness.invalidate(),
      utils.intelligence.getOverview.invalidate(),
      utils.scouting.getOverview.invalidate(),
      utils.scaling.getOverview.invalidate(),
    ]);
  }, [utils]);

  const createDeal = trpc.crm.createDeal.useMutation({ onSuccess: refresh });
  const updateDeal = trpc.crm.updateDeal.useMutation({ onSuccess: refresh });
  const createContact = trpc.crm.createContact.useMutation({ onSuccess: refresh });
  const updateContact = trpc.crm.updateContact.useMutation({ onSuccess: refresh });
  const completeTask = trpc.crm.completeTask.useMutation({ onSuccess: refresh });
  const createFollowUp = trpc.crm.createFollowUp.useMutation({ onSuccess: refresh });
  const setFollowUpStatus = trpc.crm.setFollowUpStatus.useMutation({ onSuccess: refresh });
  const previewContactImport = trpc.crm.previewContactImport.useMutation();
  const commitContactImport = trpc.crm.commitContactImport.useMutation({ onSuccess: refresh });
  const inviteMember = trpc.crm.inviteMember.useMutation({ onSuccess: refresh });
  const updateMemberRole = trpc.crm.updateMemberRole.useMutation({ onSuccess: refresh });
  const acceptInvitation = trpc.crm.acceptInvitation.useMutation({ onSuccess: refresh });
  const beginConnectorSetup = trpc.crm.beginConnectorSetup.useMutation({ onSuccess: refresh });
  const beginConnectorOAuth = trpc.crm.beginConnectorOAuth.useMutation({ onSuccess: refresh });
  const pauseConnector = trpc.crm.pauseConnector.useMutation({ onSuccess: refresh });
  const createWebhookEndpoint = trpc.crm.createWebhookEndpoint.useMutation({ onSuccess: refresh });
  const createSocialCampaign = trpc.crm.createSocialCampaign.useMutation({ onSuccess: refresh });
  const updateSocialCampaign = trpc.crm.updateSocialCampaign.useMutation({ onSuccess: refresh });
  const createSocialPost = trpc.crm.createSocialPost.useMutation({ onSuccess: refresh });
  const updateSocialPost = trpc.crm.updateSocialPost.useMutation({ onSuccess: refresh });
  const requestSocialPostApproval = trpc.crm.requestSocialPostApproval.useMutation({ onSuccess: refresh });
  const decideSocialPostApproval = trpc.crm.decideSocialPostApproval.useMutation({ onSuccess: refresh });
  const updateSocialEngagement = trpc.crm.updateSocialEngagement.useMutation({ onSuccess: refresh });
  const createSocialAccountSetup = trpc.crm.createSocialAccountSetup.useMutation({ onSuccess: refresh });
  const uploadSocialMediaAsset = trpc.crm.uploadSocialMediaAsset.useMutation({ onSuccess: refresh });
  const archiveSocialMediaAsset = trpc.crm.archiveSocialMediaAsset.useMutation({ onSuccess: refresh });
  const createSocialContentTemplate = trpc.crm.createSocialContentTemplate.useMutation({ onSuccess: refresh });
  const archiveSocialContentTemplate = trpc.crm.archiveSocialContentTemplate.useMutation({ onSuccess: refresh });
  const saveSocialCampaignBrief = trpc.crm.saveSocialCampaignBrief.useMutation({ onSuccess: refresh });
  const createSocialApprovalReminder = trpc.crm.createSocialApprovalReminder.useMutation({ onSuccess: refresh });
  const acknowledgeSocialApprovalReminder = trpc.crm.acknowledgeSocialApprovalReminder.useMutation({ onSuccess: refresh });
  const requestSocialProviderActivation = trpc.crm.requestSocialProviderActivation.useMutation({ onSuccess: refresh });
  const refreshSocialReportingFreshness = trpc.crm.refreshSocialReportingFreshness.useMutation({ onSuccess: refresh });
  const proposeAssistantWorkflow = trpc.assistant.propose.useMutation({ onSuccess: refresh });
  const reviewAssistantProposal = trpc.assistant.reviewProposal.useMutation({ onSuccess: refresh });
  const createAssistantAutomationDraft = trpc.assistant.createAutomationDraft.useMutation({ onSuccess: refresh });
  const transcribeAssistantVoice = trpc.assistant.transcribeVoice.useMutation();

  return {
    ...auth,
    workspace: workspaceQuery.data,
    isWorkspaceLoading: auth.isAuthenticated && workspaceQuery.isLoading,
    workspaceError: workspaceQuery.error,
    organization: organizationQuery.data,
    isOrganizationLoading: auth.isAuthenticated && organizationQuery.isLoading,
    connectors: connectorsQuery.data,
    isConnectorsLoading: auth.isAuthenticated && connectorsQuery.isLoading,
    webhookEndpoints: webhookEndpointsQuery.data,
    isWebhookEndpointsLoading: auth.isAuthenticated && webhookEndpointsQuery.isLoading,
    socialWorkspace: socialWorkspaceQuery.data,
    isSocialWorkspaceLoading: auth.isAuthenticated && socialWorkspaceQuery.isLoading,
    assistantProposals: assistantProposalsQuery.data,
    isAssistantProposalsLoading: auth.isAuthenticated && assistantProposalsQuery.isLoading,
    connectorReadiness: connectorReadinessQuery.data,
    intelligenceOverview: intelligenceOverviewQuery.data,
    isIntelligenceLoading: auth.isAuthenticated && intelligenceOverviewQuery.isLoading,
    scoutingOverview: scoutingOverviewQuery.data,
    scalingOverview: scalingOverviewQuery.data,
    isScoutingLoading: auth.isAuthenticated && (scoutingOverviewQuery.isLoading || scalingOverviewQuery.isLoading),
    refresh,
    startSync: startOAuthLogin,
    createDeal,
    updateDeal,
    createContact,
    updateContact,
    completeTask,
    createFollowUp,
    setFollowUpStatus,
    previewContactImport,
    commitContactImport,
    inviteMember,
    updateMemberRole,
    acceptInvitation,
    beginConnectorSetup,
    beginConnectorOAuth,
    pauseConnector,
    createWebhookEndpoint,
    createSocialCampaign,
    updateSocialCampaign,
    createSocialPost,
    updateSocialPost,
    requestSocialPostApproval,
    decideSocialPostApproval,
    updateSocialEngagement,
    createSocialAccountSetup,
    uploadSocialMediaAsset,
    archiveSocialMediaAsset,
    createSocialContentTemplate,
    archiveSocialContentTemplate,
    saveSocialCampaignBrief,
    createSocialApprovalReminder,
    acknowledgeSocialApprovalReminder,
    requestSocialProviderActivation,
    refreshSocialReportingFreshness,
    proposeAssistantWorkflow,
    reviewAssistantProposal,
    createAssistantAutomationDraft,
    transcribeAssistantVoice,
  };
}
```


==================================================
FILE: /hubspot_cli_setup_guide.md
FILENAME: hubspot_cli_setup_guide.md
FILE TYPE: md
ROLE: Project configuration, documentation, or supporting source file
==================================================

```markdown
# HubSpot CLI Setup for Vintage Automations

> **You need a computer for this step.** The current HubSpot developer platform creates OAuth apps through the HubSpot CLI, not through the legacy-app page. Do not create an MCP app for this connection. [1]

## 1. Install and authenticate the HubSpot CLI

Open a terminal on a computer and run these commands one at a time:

```bash
npm install -g @hubspot/cli@latest
hs --version
hs account auth
```

The last command opens HubSpot authentication. It may ask you to create a **Personal Access Key** in HubSpot. That key is only for your own computer to let the CLI create the app; it is **not** the OAuth Client Secret. Paste it only into your computer terminal, never into chat. [2]

## 2. Create the modern OAuth app project

Run:

```bash
mkdir vintage-automations-hubspot
cd vintage-automations-hubspot
hs project create
```

Choose these answers when HubSpot asks:

| HubSpot CLI question | Choose |
|---|---|
| Base contents | **App** |
| Project name | `vintage-automations-hubspot` |
| App name | **Vintage Automations CRM** |
| Distribution | **Private OAuth** / restricted to approved accounts for initial testing |
| Authentication | **OAuth** |
| Features | Choose none unless HubSpot requires one; the CRM connection only needs OAuth now |

## 3. Set the OAuth redirect URL and scopes

The CLI creates an `app-hsmeta.json` configuration file. Keep the generated file structure, but ensure its `auth` section contains these values:

```json
"auth": {
  "type": "oauth",
  "redirectUrls": [
    "https://3000-ikxgg6vkhqw6crz98mqf1-418e6e26.us4.manus.computer/api/connectors/oauth/hubspot/callback"
  ],
  "requiredScopes": [
    "crm.objects.contacts.read",
    "crm.objects.contacts.write"
  ],
  "optionalScopes": [],
  "conditionallyRequiredScopes": []
}
```

This permits Vintage Automations to read and update HubSpot contacts only after a user authorizes the connection. The redirect URL must match exactly. [1]

## 4. Upload the app and retrieve its credentials

Run:

```bash
hs project upload
hs project open
```

In HubSpot, open the project, click the app name under **Project Components**, then open **Auth**. Copy the **Client ID** and **Client Secret** into Vintage Automations’ secure HubSpot credential fields only. Do **not** paste either credential into chat.

## 5. Test it

In the HubSpot project, use the **Distribution** tab to allow your own HubSpot account for private testing. Then, in Vintage Automations, open **Connectors → HubSpot → Connect with HubSpot** and authorize the requested contact permissions.

Before public launch, move from private allowlisting to the appropriate marketplace distribution path and verify a permanent public domain. [1]

## References

[1] [HubSpot — Create a new app using the CLI](https://developers.hubspot.com/docs/apps/developer-platform/build-apps/create-an-app)

[2] [HubSpot — Quickstart and CLI authentication](https://developers.hubspot.com/docs/getting-started/quickstart)
```


==================================================
FILE: /integration_boundary.md
FILENAME: integration_boundary.md
FILE TYPE: md
ROLE: Project configuration, documentation, or supporting source file
==================================================

```markdown
# Vintage CRM — External Follow-Up Integration Boundary

## Current operating mode

Vintage CRM will support the complete **draft → review → approval → delivery → audit** lifecycle now. Until Google and Meta credentials are configured, the product must not send live email or WhatsApp messages. Instead, it will create immutable approval records and show a clear **Delivery not connected** state.

## Server-only credentials

Provider credentials are never stored in the mobile app, local app state, source code, database activity records, or client-side environment variables.

| Provider | Server-only configuration | Used for | Current mobile behavior without credentials |
|---|---|---|---|
| Gmail | `GMAIL_CLIENT_ID`, `GMAIL_CLIENT_SECRET` and a server-held authorized token | Sending an approved email through the connected Gmail account | Create, edit, approve, or reject an email draft; live send remains disabled. |
| WhatsApp Cloud API | `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` | Sending an approved WhatsApp message from the registered business number | Create, edit, approve, or reject a WhatsApp draft; live send remains disabled. |

## Approval lifecycle

1. The user creates a follow-up draft against a contact and a linked deal or task.
2. The server stores the draft as `pending_review` with an audit record.
3. The user can edit the message, select the delivery channel, and approve or reject the request.
4. Approval changes the record to `approved`. It does not imply delivery.
5. If the selected provider is configured, a future server-side delivery worker can send it and record the provider response.
6. If the provider is unavailable, the record remains `approved` and surfaces an explicit delivery-connection requirement.
7. Every lifecycle action becomes a permanent activity-timeline entry.

## Authorization and ownership

Each CRM record will be owned by the signed-in Vintage CRM user. The API uses authenticated procedures, validates the requesting user’s ownership before every read or mutation, and rejects cross-user access. Provider secrets remain separate from user CRM records.

## Data minimization

The Gmail workflow should request only the scope required to send the approved message. The WhatsApp workflow should use only the registered sending phone number and token. The application should present users with the draft body, recipient, channel, timestamp, approval status, and delivery result; it should not expose tokens or OAuth client secrets in the interface.

## Current browser setup status

The Google Cloud project **Vintage Automations CRM** was created and the Gmail API was enabled. Google OAuth branding and an external test audience were started, but the final consent-screen policy acknowledgement remains incomplete because the phone remote-control session disconnected. This does not block the CRM build because delivery remains safely disabled until credentials are later configured.
```


==================================================
FILE: /lib/_core/api.ts
FILENAME: api.ts
FILE TYPE: ts
ROLE: Shared client utility or configuration module
==================================================

```typescript
import { Platform } from "react-native";
import { getApiBaseUrl } from "@/constants/oauth";
import * as Auth from "./auth";

type ApiResponse<T> = {
  data?: T;
  error?: string;
};

export async function apiCall<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((options.headers as Record<string, string>) || {}),
  };

  // Determine the auth method:
  // - Native platform: use stored session token as Bearer auth
  // - Web (including iframe): use cookie-based auth (browser handles automatically)
  //   Cookie is set on backend domain via POST /api/auth/session after receiving token via postMessage
  if (Platform.OS !== "web") {
    const sessionToken = await Auth.getSessionToken();
    console.log("[API] apiCall:", {
      endpoint,
      hasToken: [REDACTED_CREDENTIAL]
      method: options.method || "GET",
    });
    if (sessionToken) {
      headers["Authorization"] = `Bearer ${sessionToken}`;
      console.log("[API] Authorization header added");
    }
  } else {
    console.log("[API] apiCall:", { endpoint, platform: "web", method: options.method || "GET" });
  }

  const baseUrl = getApiBaseUrl();
  // Ensure no double slashes between baseUrl and endpoint
  const cleanBaseUrl = baseUrl.endsWith("/") ? baseUrl.slice(0, -1) : baseUrl;
  const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const url = baseUrl ? `${cleanBaseUrl}${cleanEndpoint}` : endpoint;
  console.log("[API] Full URL:", url);

  try {
    console.log("[API] Making request...");
    const response = await fetch(url, {
      ...options,
      headers,
      credentials: "include",
    });

    console.log("[API] Response status:", response.status, response.statusText);
    const responseHeaders = Object.fromEntries(response.headers.entries());
    console.log("[API] Response headers:", responseHeaders);

    // Check if Set-Cookie header is present (cookies are automatically handled in React Native)
    const setCookie = response.headers.get("Set-Cookie");
    if (setCookie) {
      console.log("[API] Set-Cookie header received:", setCookie);
    }

    if (!response.ok) {
      const errorText = await response.text();
      console.error("[API] Error response:", errorText);
      let errorMessage = errorText;
      try {
        const errorJson = JSON.parse(errorText);
        errorMessage = errorJson.error || errorJson.message || errorText;
      } catch {
        // Not JSON, use text as is
      }
      throw new Error(errorMessage || `API call failed: ${response.statusText}`);
    }

    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      const data = await response.json();
      console.log("[API] JSON response received");
      return data as T;
    }

    const text = await response.text();
    console.log("[API] Text response received");
    return (text ? JSON.parse(text) : {}) as T;
  } catch (error) {
    console.error("[API] Request failed:", error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Unknown error occurred");
  }
}

// OAuth callback handler - exchange code for session token
// Calls /api/oauth/mobile endpoint which returns JSON with app_session_id and user
export async function exchangeOAuthCode(
  code: string,
  state: string,
): Promise<{ sessionToken: string; user: any }> {
  console.log("[API] exchangeOAuthCode called");
  // Use GET with query params
  const params = new URLSearchParams({ code, state });
  const endpoint = `/api/oauth/mobile?${params.toString()}`;
  console.log("[API] Calling OAuth mobile endpoint:", endpoint);
  const result = await apiCall<{ app_session_id: string; user: any }>(endpoint);

  // Convert app_session_id to sessionToken for compatibility
  const sessionToken = result.app_session_id;
  console.log("[API] OAuth exchange result:", {
    hasSessionToken: [REDACTED_CREDENTIAL]
    hasUser: !!result.user,
    sessionToken: [REDACTED_CREDENTIAL] ? `${sessionToken.substring(0, 50)}...` : null,
  });

  return {
    sessionToken,
    user: result.user,
  };
}

// Logout
export async function logout(): Promise<void> {
  await apiCall<void>("/api/auth/logout", {
    method: "POST",
  });
}

// Get current authenticated user (web uses cookie-based auth)
export async function getMe(): Promise<{
  id: number;
  openId: string;
  name: string | null;
  email: string | null;
  loginMethod: string | null;
  lastSignedIn: string;
} | null> {
  try {
    const result = await apiCall<{ user: any }>("/api/auth/me");
    return result.user || null;
  } catch (error) {
    console.error("[API] getMe failed:", error);
    return null;
  }
}

// Establish session cookie on the backend (3000-xxx domain)
// Called after receiving token via postMessage to get a proper Set-Cookie from the backend
export async function establishSession(token: string): Promise<boolean> {
  try {
    console.log("[API] establishSession: setting cookie on backend...");
    const baseUrl = getApiBaseUrl();
    const url = `${baseUrl}/api/auth/session`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      credentials: "include", // Important: allows Set-Cookie to be stored
    });

    if (!response.ok) {
      console.error("[API] establishSession failed:", response.status);
      return false;
    }

    console.log("[API] establishSession: cookie set successfully");
    return true;
  } catch (error) {
    console.error("[API] establishSession error:", error);
    return false;
  }
}
```


==================================================
FILE: /lib/_core/auth.ts
FILENAME: auth.ts
FILE TYPE: ts
ROLE: Shared client utility or configuration module
==================================================

```typescript
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { SESSION_TOKEN_KEY, USER_INFO_KEY } from "@/constants/oauth";

export type User = {
  id: number;
  openId: string;
  name: string | null;
  email: string | null;
  loginMethod: string | null;
  lastSignedIn: Date;
};

export async function getSessionToken(): Promise<string | null> {
  try {
    // Web platform uses cookie-based auth, no manual token management needed
    if (Platform.OS === "web") {
      console.log("[Auth] Web platform uses cookie-based auth, skipping token retrieval");
      return null;
    }

    // Use SecureStore for native
    console.log("[Auth] Getting session token...");
    const token = await SecureStore.getItemAsync(SESSION_TOKEN_KEY);
    console.log(
      "[Auth] Session token retrieved from SecureStore:",
      token ? `present (${token.substring(0, 20)}...)` : "missing",
    );
    return token;
  } catch (error) {
    console.error("[Auth] Failed to get session token:", error);
    return null;
  }
}

export async function setSessionToken(token: string): Promise<void> {
  try {
    // Web platform uses cookie-based auth, no manual token management needed
    if (Platform.OS === "web") {
      console.log("[Auth] Web platform uses cookie-based auth, skipping token storage");
      return;
    }

    // Use SecureStore for native
    console.log("[Auth] Setting session token...", token.substring(0, 20) + "...");
    await SecureStore.setItemAsync(SESSION_TOKEN_KEY, token);
    console.log("[Auth] Session token stored in SecureStore successfully");
  } catch (error) {
    console.error("[Auth] Failed to set session token:", error);
    throw error;
  }
}

export async function removeSessionToken(): Promise<void> {
  try {
    // Web platform uses cookie-based auth, logout is handled by server clearing cookie
    if (Platform.OS === "web") {
      console.log("[Auth] Web platform uses cookie-based auth, skipping token removal");
      return;
    }

    // Use SecureStore for native
    console.log("[Auth] Removing session token...");
    await SecureStore.deleteItemAsync(SESSION_TOKEN_KEY);
    console.log("[Auth] Session token removed from SecureStore successfully");
  } catch (error) {
    console.error("[Auth] Failed to remove session token:", error);
  }
}

export async function getUserInfo(): Promise<User | null> {
  try {
    console.log("[Auth] Getting user info...");

    let info: string | null = null;
    if (Platform.OS === "web") {
      // Use localStorage for web
      info = window.localStorage.getItem(USER_INFO_KEY);
    } else {
      // Use SecureStore for native
      info = await SecureStore.getItemAsync(USER_INFO_KEY);
    }

    if (!info) {
      console.log("[Auth] No user info found");
      return null;
    }
    const user = JSON.parse(info);
    console.log("[Auth] User info retrieved:", user);
    return user;
  } catch (error) {
    console.error("[Auth] Failed to get user info:", error);
    return null;
  }
}

export async function setUserInfo(user: User): Promise<void> {
  try {
    console.log("[Auth] Setting user info...", user);

    if (Platform.OS === "web") {
      // Use localStorage for web
      window.localStorage.setItem(USER_INFO_KEY, JSON.stringify(user));
      console.log("[Auth] User info stored in localStorage successfully");
      return;
    }

    // Use SecureStore for native
    await SecureStore.setItemAsync(USER_INFO_KEY, JSON.stringify(user));
    console.log("[Auth] User info stored in SecureStore successfully");
  } catch (error) {
    console.error("[Auth] Failed to set user info:", error);
  }
}

export async function clearUserInfo(): Promise<void> {
  try {
    if (Platform.OS === "web") {
      // Use localStorage for web
      window.localStorage.removeItem(USER_INFO_KEY);
      return;
    }

    // Use SecureStore for native
    await SecureStore.deleteItemAsync(USER_INFO_KEY);
  } catch (error) {
    console.error("[Auth] Failed to clear user info:", error);
  }
}
```


==================================================
FILE: /lib/_core/manus-runtime.ts
FILENAME: manus-runtime.ts
FILE TYPE: ts
ROLE: Shared client utility or configuration module
==================================================

```typescript
/**
 * Manus Runtime - Communication layer between Expo web app and parent container (next-agent-webapp)
 *
 * Simplified flow:
 * 1. initManusRuntime() called
 * 2. Send 'appDevServerReady' to parent to signal app is ready
 *
 * User will manually login via the app's login page - no automatic cookie injection.
 */

import { Platform } from "react-native";
import type { Metrics } from "react-native-safe-area-context";

// Debug logging with timestamps
const DEBUG = true;
const log = (msg: string) => {
  if (!DEBUG) return;
  const ts = new Date().toISOString();
  console.log(`[ManusRuntime ${ts}] ${msg}`);
};

type MessageType = "appDevServerReady";
type SafeAreaInsets = { top: number; right: number; bottom: number; left: number };
type SafeAreaCallback = (metrics: Metrics) => void;

interface SpacePreviewerMessage {
  type: "SpacePreviewerChannel";
  payload: {
    type: string;
    from: "container" | "content";
    to: "container" | "content";
    payload: Record<string, unknown>;
  };
}

function isInIframe(): boolean {
  if (Platform.OS !== "web") return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

function isWeb(): boolean {
  return Platform.OS === "web";
}

function sendToParent(type: MessageType, payload: Record<string, unknown> = {}): void {
  // NOTE: Validate parent origin if we need to transfer sensitive data
  if (!isWeb() || !isInIframe()) return;

  const message: SpacePreviewerMessage = {
    type: "SpacePreviewerChannel",
    payload: { type, from: "content", to: "container", payload },
  };
  window.parent.postMessage(message, "*");
  log(`Sent to parent: ${type}`);
}

let initialized = false;
let safeAreaCallback: SafeAreaCallback | null = null;

function isValidInsets(payload: Record<string, unknown>): payload is SafeAreaInsets {
  return (
    typeof payload.top === "number" &&
    typeof payload.bottom === "number" &&
    typeof payload.left === "number" &&
    typeof payload.right === "number"
  );
}

function handleMessage(event: MessageEvent<unknown>): void {
  // NOTE: Validate event.origin if we need to transfer sensitive data
  const data = event.data as SpacePreviewerMessage | undefined;
  if (!data || data.type !== "SpacePreviewerChannel") return;

  const { payload } = data;
  if (!payload || payload.to !== "content") return;

  if (payload.type === "setSafeAreaInsets" && isValidInsets(payload.payload) && safeAreaCallback) {
    const insets = payload.payload;
    const frame = { x: 0, y: 0, width: window.innerWidth, height: window.innerHeight };
    safeAreaCallback({ insets, frame });
    log(
      `Received safe area insets from parent: top=${insets.top}, bottom=${insets.bottom}, left=${insets.left}, right=${insets.right}`,
    );
  }
}

/**
 * Subscribe to safe area updates from the parent container.
 */
export function subscribeSafeAreaInsets(callback: SafeAreaCallback): () => void {
  safeAreaCallback = callback;
  return () => {
    if (safeAreaCallback === callback) {
      safeAreaCallback = null;
    }
  };
}

/**
 * Initialize Manus Runtime - just notifies parent that app is ready
 */
export function initManusRuntime(): void {
  if (!isWeb() || !isInIframe()) return;
  if (initialized) return;
  initialized = true;

  log("initManusRuntime called");
  window.addEventListener("message", handleMessage);
  sendToParent("appDevServerReady", {});
}

/**
 * Check if running inside preview iframe
 */
export function isRunningInPreviewIframe(): boolean {
  return isWeb() && isInIframe();
}
```


==================================================
FILE: /lib/_core/nativewind-pressable.ts
FILENAME: nativewind-pressable.ts
FILE TYPE: ts
ROLE: Shared client utility or configuration module
==================================================

```typescript
// NativeWind + Pressable: className can swallow onPress. Disable className mapping globally.
import { Pressable } from "react-native";
import { remapProps } from "nativewind";

remapProps(Pressable, { className: false });
```


==================================================
FILE: /lib/_core/theme.ts
FILENAME: theme.ts
FILE TYPE: ts
ROLE: Shared client utility or configuration module
==================================================

```typescript
import { Platform } from "react-native";

import themeConfig from "@/theme.config";

export type ColorScheme = "light" | "dark";

export const ThemeColors = themeConfig.themeColors;

type ThemeColorTokens = typeof ThemeColors;
type ThemeColorName = keyof ThemeColorTokens;
type SchemePalette = Record<ColorScheme, Record<ThemeColorName, string>>;
type SchemePaletteItem = SchemePalette[ColorScheme];

function buildSchemePalette(colors: ThemeColorTokens): SchemePalette {
  const palette: SchemePalette = {
    light: {} as SchemePalette["light"],
    dark: {} as SchemePalette["dark"],
  };

  (Object.keys(colors) as ThemeColorName[]).forEach((name) => {
    const swatch = colors[name];
    palette.light[name] = swatch.light;
    palette.dark[name] = swatch.dark;
  });

  return palette;
}

export const SchemeColors = buildSchemePalette(ThemeColors);

type RuntimePalette = SchemePaletteItem & {
  text: string;
  background: string;
  tint: string;
  icon: string;
  tabIconDefault: string;
  tabIconSelected: string;
  border: string;
};

function buildRuntimePalette(scheme: ColorScheme): RuntimePalette {
  const base = SchemeColors[scheme];
  return {
    ...base,
    text: base.foreground,
    background: base.background,
    tint: base.primary,
    icon: base.muted,
    tabIconDefault: base.muted,
    tabIconSelected: base.primary,
    border: base.border,
  };
}

export const Colors = {
  light: buildRuntimePalette("light"),
  dark: buildRuntimePalette("dark"),
} satisfies Record<ColorScheme, RuntimePalette>;

export type ThemeColorPalette = (typeof Colors)[ColorScheme];

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: "system-ui",
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: "ui-serif",
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: "ui-rounded",
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
```


==================================================
FILE: /lib/automation-rule-engine.ts
FILENAME: automation-rule-engine.ts
FILE TYPE: ts
ROLE: Shared client utility or configuration module
==================================================

```typescript
export type AutomationCondition = { field: string; operator: "equals" | "not_equals" | "contains" | "exists"; value?: string };

/** Computes the next supported schedule instant without relying on a process-local timer. */
export function getNextAutomationSchedule(cronExpression?: string, now = new Date()) {
  if (!cronExpression) return null;
  const everyMinutes = cronExpression.match(/^\*\/(\d{1,2}) \* \* \* \*$/);
  if (everyMinutes) return new Date(now.getTime() + Math.max(1, Number(everyMinutes[1])) * 60_000);
  if (cronExpression === "0 * * * *") return new Date(now.getTime() + 60 * 60_000);
  if (/^0 \d{1,2} \* \* \*$/.test(cronExpression)) return new Date(now.getTime() + 24 * 60 * 60_000);
  return new Date(now.getTime() + 60 * 60_000);
}

/** Applies a deterministic all-conditions-must-match policy to a CRM event snapshot. */
export function matchesAutomationConditions(conditions: AutomationCondition[], snapshot: Record<string, unknown>) {
  return conditions.every((condition) => {
    const raw = snapshot[condition.field];
    const actual = Array.isArray(raw) ? raw.join(", ") : raw === undefined || raw === null ? "" : String(raw);
    const expected = condition.value ?? "";
    if (condition.operator === "exists") return Boolean(actual);
    if (condition.operator === "equals") return actual.toLowerCase() === expected.toLowerCase();
    if (condition.operator === "not_equals") return actual.toLowerCase() !== expected.toLowerCase();
    return actual.toLowerCase().includes(expected.toLowerCase());
  });
}
```


==================================================
FILE: /lib/connector-branding.ts
FILENAME: connector-branding.ts
FILE TYPE: ts
ROLE: Shared client utility or configuration module
==================================================

```typescript
import {
  siAirtable,
  siCalendly,
  siGmail,
  siGoogleanalytics,
  siGooglecalendar,
  siHubspot,
  siSalesforce,
  siShopify,
  siStripe,
  siTypeform,
  siWhatsapp,
  type SimpleIcon,
} from "simple-icons";

export type ConnectorBrand = {
  initials: string;
  background: string;
  foreground: string;
  svgPath?: string;
  visualSource?: "simple-icons";
};

function officialMark(initials: string, background: string, foreground: string, icon: SimpleIcon): ConnectorBrand {
  return { initials, background, foreground, svgPath: icon.path, visualSource: "simple-icons" };
}

const known: Record<string, ConnectorBrand> = {
  gmail: officialMark("M", "#FEE2E2", "#EA4335", siGmail),
  "whatsapp-business": officialMark("W", "#DCFCE7", "#25D366", siWhatsapp),
  "whatsapp-cloud-api": officialMark("W", "#DCFCE7", "#25D366", siWhatsapp),
  "google-calendar": officialMark("G", "#DBEAFE", "#4285F4", siGooglecalendar),
  stripe: officialMark("S", "#EDE9FE", "#635BFF", siStripe),
  "stripe-api": officialMark("S", "#EDE9FE", "#635BFF", siStripe),
  typeform: officialMark("T", "#F1F5F9", "#262627", siTypeform),
  hubspot: officialMark("H", "#FFEDD5", "#FF7A59", siHubspot),
  calendly: officialMark("C", "#E0F2FE", "#006BFF", siCalendly),
  salesforce: officialMark("S", "#E0F2FE", "#00A1E0", siSalesforce),
  airtable: officialMark("A", "#FFF7D6", "#18BFFF", siAirtable),
  shopify: officialMark("S", "#DCFCE7", "#7AB55C", siShopify),
  "google-analytics": officialMark("GA", "#FFF1E5", "#E37400", siGoogleanalytics),
};

export type PriorityActivationPlan = {
  category: "Forms" | "Payments" | "Calendars" | "CRM" | "Reporting";
  connectorKeys: string[];
  nextStep: string;
  liveCapability: string;
};

export const PRIORITY_ACTIVATION_PLANS: PriorityActivationPlan[] = [
  { category: "Forms", connectorKeys: ["typeform", "tally", "jotform"], nextStep: "Create a protected inbound endpoint, then add the matching signing secret in the provider console.", liveCapability: "Signed form submissions can create approval-gated CRM work." },
  { category: "Payments", connectorKeys: ["stripe", "stripe-api"], nextStep: "Add the server-side Stripe webhook secret and subscribe only to approved payment events.", liveCapability: "Verified payment events can update Intelligence and create reviewed follow-up work." },
  { category: "Calendars", connectorKeys: ["google-calendar", "calendly"], nextStep: "Complete server-side OAuth authorization for the selected calendar account.", liveCapability: "Approved calendar drafts can be prepared for a verified dispatch adapter." },
  { category: "CRM", connectorKeys: ["hubspot", "salesforce", "airtable"], nextStep: "Authorize the chosen CRM server-side and choose the approved inbound event types.", liveCapability: "Signed CRM updates can feed review queues and Intelligence data." },
  { category: "Reporting", connectorKeys: ["google-analytics", "shopify"], nextStep: "Authorize read-only reporting access and select the metrics to ingest.", liveCapability: "Read-only campaign and revenue data can enrich agency reports." },
];

export function getConnectorBrand(key: string, name: string): ConnectorBrand {
  const normalized = key.toLowerCase();
  if (known[normalized]) return known[normalized];
  const palette = [
    ["#E0F2FE", "#0369A1"], ["#FCE7F3", "#BE185D"], ["#ECFDF5", "#047857"], ["#FEF3C7", "#B45309"], ["#F3E8FF", "#7E22CE"],
  ] as const;
  const index = [...normalized].reduce((value, character) => value + character.charCodeAt(0), 0) % palette.length;
  return { initials: name.trim().slice(0, 2).toUpperCase() || "VA", background: palette[index][0], foreground: palette[index][1] };
}
```


==================================================
FILE: /lib/connector-catalog.ts
FILENAME: connector-catalog.ts
FILE TYPE: ts
ROLE: Shared client utility or configuration module
==================================================

```typescript
// Generated from /home/ubuntu/upload/manus_connector_catalog.md plus explicitly requested CRM providers. Do not hand-edit.

export const VINTAGE_CONNECTOR_CATALOG = [
  {
    "id": "instagram",
    "name": "Instagram",
    "category": "Social Media & Content Publishing",
    "description": "Generate and publish Posts, Stories, or Reels to Instagram"
  },
  {
    "id": "blotato",
    "name": "Blotato",
    "category": "Social Media & Content Publishing",
    "description": "Create, schedule, and publish posts across social media platforms"
  },
  {
    "id": "buffer",
    "name": "Buffer",
    "category": "Social Media & Content Publishing",
    "description": "Create, schedule, and manage social media posts across channels"
  },
  {
    "id": "metricool",
    "name": "Metricool",
    "category": "Social Media & Content Publishing",
    "description": "Schedule posts and analyze social media performance across networks"
  },
  {
    "id": "postiz",
    "name": "Postiz",
    "category": "Social Media & Content Publishing",
    "description": "Schedule, publish, and analyze social media posts"
  },
  {
    "id": "publer-api",
    "name": "Publer API",
    "category": "Social Media & Content Publishing",
    "description": "Schedule posts, manage media, automate social media publishing"
  },
  {
    "id": "publora",
    "name": "Publora",
    "category": "Social Media & Content Publishing",
    "description": "Schedule and publish social posts across multiple platforms"
  },
  {
    "id": "ayrshare",
    "name": "Ayrshare",
    "category": "Social Media & Content Publishing",
    "description": "Post, schedule, and analyze social media via API"
  },
  {
    "id": "zernio",
    "name": "Zernio",
    "category": "Social Media & Content Publishing",
    "description": "Schedule posts, manage inboxes, track analytics"
  },
  {
    "id": "tiktok-for-business",
    "name": "TikTok for Business",
    "category": "Social Media & Content Publishing",
    "description": "Automate TikTok Ads campaign management and performance reporting"
  },
  {
    "id": "meta-ads-manager",
    "name": "Meta Ads Manager",
    "category": "Social Media & Content Publishing",
    "description": "Automate ads insights and optimization"
  },
  {
    "id": "vidiq",
    "name": "vidIQ",
    "category": "Social Media & Content Publishing",
    "description": "Access real-time YouTube and Instagram intelligence for creators"
  },
  {
    "id": "taplio",
    "name": "Taplio",
    "category": "Social Media & Content Publishing",
    "description": "Research, draft, schedule, and analyze LinkedIn content"
  },
  {
    "id": "line",
    "name": "LINE",
    "category": "Social Media & Content Publishing",
    "description": "Connect to LINE Official Accounts for automated messaging"
  },
  {
    "id": "instagram-creator-marketplace",
    "name": "Instagram Creator Marketplace",
    "category": "Social Media & Content Publishing",
    "description": "Discover creators that fit your brand's reach, topics, and style"
  },
  {
    "id": "gmail",
    "name": "Gmail",
    "category": "Email & Communication",
    "description": "Draft replies, search inbox, summarize email threads"
  },
  {
    "id": "outlook-mail",
    "name": "Outlook Mail",
    "category": "Email & Communication",
    "description": "Write, search, and manage Outlook emails"
  },
  {
    "id": "superhuman-mail",
    "name": "Superhuman Mail",
    "category": "Email & Communication",
    "description": "Search email, draft replies, manage calendar events"
  },
  {
    "id": "resend",
    "name": "Resend",
    "category": "Email & Communication",
    "description": "Send emails, manage contacts, broadcasts, domains"
  },
  {
    "id": "elastic-email",
    "name": "Elastic Email",
    "category": "Email & Communication",
    "description": "Send emails and manage campaigns, contacts, templates"
  },
  {
    "id": "mailchimp-marketing",
    "name": "Mailchimp Marketing",
    "category": "Email & Communication",
    "description": "Manage audiences, send campaigns, track email performance"
  },
  {
    "id": "mailerlite",
    "name": "MailerLite",
    "category": "Email & Communication",
    "description": "Manage subscribers, campaigns, groups, automations"
  },
  {
    "id": "aweber",
    "name": "AWeber",
    "category": "Email & Communication",
    "description": "Manage subscribers, broadcasts, lists, email performance"
  },
  {
    "id": "customer-io",
    "name": "Customer.io",
    "category": "Email & Communication",
    "description": "Read, create, manage campaigns, segments, profiles"
  },
  {
    "id": "klaviyo",
    "name": "Klaviyo",
    "category": "Email & Communication",
    "description": "Manage profiles, segments, campaigns, event metrics"
  },
  {
    "id": "iterable",
    "name": "Iterable",
    "category": "Email & Communication",
    "description": "Explore campaigns, templates, journeys, performance insights"
  },
  {
    "id": "instantly",
    "name": "Instantly",
    "category": "Email & Communication",
    "description": "Automate cold email campaigns, leads, outreach analytics"
  },
  {
    "id": "sendmux",
    "name": "SendMux",
    "category": "Email & Communication",
    "description": "Manage mailboxes, sending accounts, email deliverability"
  },
  {
    "id": "beehiiv",
    "name": "beehiiv",
    "category": "Email & Communication",
    "description": "Manage newsletter content, subscribers, growth"
  },
  {
    "id": "agentmail",
    "name": "AgentMail",
    "category": "Email & Communication",
    "description": "Manage email inboxes, messages, threads, drafts"
  },
  {
    "id": "slack",
    "name": "Slack",
    "category": "Email & Communication",
    "description": "Search, read, and act across your Slack workspace"
  },
  {
    "id": "intercom",
    "name": "Intercom",
    "category": "Email & Communication",
    "description": "Access customer conversations, analyze feedback, generate insights"
  },
  {
    "id": "zendesk-api",
    "name": "Zendesk API",
    "category": "Email & Communication",
    "description": "Manage support tickets, users, organizations, workflows"
  },
  {
    "id": "pylon",
    "name": "Pylon",
    "category": "Email & Communication",
    "description": "AI-native B2B support for ticketing, chat, account intelligence"
  },
  {
    "id": "unthread",
    "name": "Unthread",
    "category": "Email & Communication",
    "description": "Analyze support conversations, knowledge, surveys, performance"
  },
  {
    "id": "red-sift",
    "name": "Red Sift",
    "category": "Email & Communication",
    "description": "Monitor domains, email security, certificates"
  },
  {
    "id": "braze",
    "name": "Braze",
    "category": "Email & Communication",
    "description": "Access and analyze campaigns, canvases, marketing analytics"
  },
  {
    "id": "hubspot",
    "name": "HubSpot",
    "category": "CRM & Sales",
    "description": "Search CRM data, track contacts, analyze sales and marketing insights"
  },
  {
    "id": "highlevel-gohighlevel",
    "name": "HighLevel (GoHighLevel)",
    "category": "CRM & Sales",
    "description": "Automate contacts, conversations, calendars, marketing campaigns"
  },
  {
    "id": "attio",
    "name": "Attio",
    "category": "CRM & Sales",
    "description": "Manage CRM records, deals, tasks, notes, meetings"
  },
  {
    "id": "dex",
    "name": "Dex",
    "category": "CRM & Sales",
    "description": "Manage your personal CRM directly from your AI assistant"
  },
  {
    "id": "close",
    "name": "Close",
    "category": "CRM & Sales",
    "description": "Automate your sales leads pipeline"
  },
  {
    "id": "salesloft",
    "name": "Salesloft",
    "category": "CRM & Sales",
    "description": "Access live revenue data, call transcripts, accounts, forecasting"
  },
  {
    "id": "apollo",
    "name": "Apollo",
    "category": "CRM & Sales",
    "description": "Find, enrich, and engage B2B prospects"
  },
  {
    "id": "apollo-api",
    "name": "Apollo API",
    "category": "CRM & Sales",
    "description": "Automate B2B sales prospecting, lead generation, deal execution"
  },
  {
    "id": "clay",
    "name": "Clay",
    "category": "CRM & Sales",
    "description": "Find, enrich, and research contacts and companies"
  },
  {
    "id": "hunter",
    "name": "Hunter",
    "category": "CRM & Sales",
    "description": "Find, verify, and enrich professional email addresses"
  },
  {
    "id": "fullenrich",
    "name": "FullEnrich",
    "category": "CRM & Sales",
    "description": "Enrich contacts with waterfall-verified emails and phone numbers"
  },
  {
    "id": "vibe-prospecting",
    "name": "Vibe Prospecting",
    "category": "CRM & Sales",
    "description": "Build B2B lead lists, enrich companies and contacts"
  },
  {
    "id": "sumble",
    "name": "Sumble",
    "category": "CRM & Sales",
    "description": "Search and enrich organizations, jobs, people for B2B intelligence"
  },
  {
    "id": "amplemarket",
    "name": "Amplemarket",
    "category": "CRM & Sales",
    "description": "Accelerate prospecting, outreach, pipeline workflows"
  },
  {
    "id": "clarify",
    "name": "Clarify",
    "category": "CRM & Sales",
    "description": "Query, create, manage CRM records, pipelines, campaigns"
  },
  {
    "id": "day-ai",
    "name": "Day AI",
    "category": "CRM & Sales",
    "description": "Search, manage, analyze CRM contacts, opportunities, meetings"
  },
  {
    "id": "sybill",
    "name": "Sybill",
    "category": "CRM & Sales",
    "description": "Analyze sales conversations, deals, accounts, pipeline insights"
  },
  {
    "id": "zoho",
    "name": "Zoho",
    "category": "CRM & Sales",
    "description": "Connect, automate, execute workflows across Zoho CRM, Books, Desk"
  },
  {
    "id": "carta-crm",
    "name": "Carta CRM",
    "category": "CRM & Sales",
    "description": "Manage relationships, deals, fundraising, workflows"
  },
  {
    "id": "lightfield",
    "name": "Lightfield",
    "category": "CRM & Sales",
    "description": "Read and update your AI-native CRM workspace"
  },
  {
    "id": "harmonic",
    "name": "Harmonic",
    "category": "CRM & Sales",
    "description": "Discover, enrich, organize companies, people, investors"
  },
  {
    "id": "common-room",
    "name": "Common Room",
    "category": "CRM & Sales",
    "description": "Query and update unified go-to-market buyer intelligence"
  },
  {
    "id": "crossbeam",
    "name": "Crossbeam",
    "category": "CRM & Sales",
    "description": "Access partner overlaps, co-selling insights, ecosystem intelligence"
  },
  {
    "id": "explorium",
    "name": "Explorium",
    "category": "CRM & Sales",
    "description": "Access business and contact data for AI-powered insights"
  },
  {
    "id": "regal",
    "name": "Regal",
    "category": "CRM & Sales",
    "description": "Query contacts, calls, journeys, AI agents"
  },
  {
    "id": "activecampaign",
    "name": "ActiveCampaign",
    "category": "CRM & Sales",
    "description": "Manage contacts, campaigns, automations, deals"
  },
  {
    "id": "notion",
    "name": "Notion",
    "category": "Productivity & Project Management",
    "description": "Search workspace content, update notes, automate workflows"
  },
  {
    "id": "clickup",
    "name": "ClickUp",
    "category": "Productivity & Project Management",
    "description": "Automate task management and project workflows"
  },
  {
    "id": "trello",
    "name": "Trello",
    "category": "Productivity & Project Management",
    "description": "Organize boards, cards, checklists, search, Planner"
  },
  {
    "id": "asana",
    "name": "Asana",
    "category": "Productivity & Project Management",
    "description": "Streamline project and task management"
  },
  {
    "id": "linear",
    "name": "Linear",
    "category": "Productivity & Project Management",
    "description": "Track issues, manage projects, organize workflows"
  },
  {
    "id": "todoist",
    "name": "Todoist",
    "category": "Productivity & Project Management",
    "description": "Organize to-dos, streamline projects, boost productivity"
  },
  {
    "id": "monday-com",
    "name": "monday.com",
    "category": "Productivity & Project Management",
    "description": "Coordinate tasks, manage boards, streamline project workflows"
  },
  {
    "id": "wrike",
    "name": "Wrike",
    "category": "Productivity & Project Management",
    "description": "Manage projects, organize tasks, collaborate seamlessly"
  },
  {
    "id": "podio",
    "name": "Podio",
    "category": "Productivity & Project Management",
    "description": "Manage workspaces, items, tasks"
  },
  {
    "id": "smartsheet",
    "name": "Smartsheet",
    "category": "Productivity & Project Management",
    "description": "Search, manage, update sheets, rows, workspaces"
  },
  {
    "id": "airtable",
    "name": "Airtable",
    "category": "Productivity & Project Management",
    "description": "Organize structured data, manage records, collaborate"
  },
  {
    "id": "nocodb",
    "name": "NocoDB",
    "category": "Productivity & Project Management",
    "description": "Query, create, manage records in NocoDB bases"
  },
  {
    "id": "taskade",
    "name": "Taskade",
    "category": "Productivity & Project Management",
    "description": "Manage workspaces, projects, tasks, AI agents, automations"
  },
  {
    "id": "fibery",
    "name": "Fibery",
    "category": "Productivity & Project Management",
    "description": "Query data, create entities, manage workflows"
  },
  {
    "id": "lucid",
    "name": "Lucid",
    "category": "Productivity & Project Management",
    "description": "Create, search, edit, share Lucid documents"
  },
  {
    "id": "craft",
    "name": "Craft",
    "category": "Productivity & Project Management",
    "description": "Read, write, organize documents, tasks, collections"
  },
  {
    "id": "mem",
    "name": "Mem",
    "category": "Productivity & Project Management",
    "description": "Search, create, organize Mem notes and collections"
  },
  {
    "id": "heptabase",
    "name": "Heptabase",
    "category": "Productivity & Project Management",
    "description": "Search, read, save notes in your Heptabase knowledge base"
  },
  {
    "id": "readwise",
    "name": "Readwise",
    "category": "Productivity & Project Management",
    "description": "Search, organize, act on highlights and reading library"
  },
  {
    "id": "raindrop",
    "name": "Raindrop",
    "category": "Productivity & Project Management",
    "description": "Search and manage bookmarks in your Raindrop.io library"
  },
  {
    "id": "atlassian",
    "name": "Atlassian",
    "category": "Productivity & Project Management",
    "description": "Search, create, manage Jira, Confluence, and Compass"
  },
  {
    "id": "google-workspace",
    "name": "Google Workspace",
    "category": "Google Workspace & Calendars",
    "description": "Access files, search instantly, manage documents intelligently"
  },
  {
    "id": "google-calendar",
    "name": "Google Calendar",
    "category": "Google Workspace & Calendars",
    "description": "Understand schedule, manage events, optimize time"
  },
  {
    "id": "outlook-calendar",
    "name": "Outlook Calendar",
    "category": "Google Workspace & Calendars",
    "description": "Schedule, view, manage Outlook events"
  },
  {
    "id": "calendly",
    "name": "Calendly",
    "category": "Google Workspace & Calendars",
    "description": "Manage scheduling, events, availability, invitees"
  },
  {
    "id": "cal-com",
    "name": "Cal.com",
    "category": "Google Workspace & Calendars",
    "description": "Schedule, reschedule, manage bookings and event types"
  },
  {
    "id": "calendarbridge",
    "name": "CalendarBridge",
    "category": "Google Workspace & Calendars",
    "description": "Manage calendars, events, schedulers, sync across platforms"
  },
  {
    "id": "zapier",
    "name": "Zapier",
    "category": "Automation Platforms",
    "description": "Automate workflows across thousands of connected apps"
  },
  {
    "id": "make",
    "name": "Make",
    "category": "Automation Platforms",
    "description": "Turn Make workflows into AI tools for intelligent automation"
  },
  {
    "id": "n8n",
    "name": "n8n",
    "category": "Automation Platforms",
    "description": "Automate and orchestrate complex workflows across your tech stack"
  },
  {
    "id": "n8n-api",
    "name": "n8n API",
    "category": "Automation Platforms",
    "description": "Create automated workflows and connect different applications"
  },
  {
    "id": "tines",
    "name": "Tines",
    "category": "Automation Platforms",
    "description": "Execute automated workflows on demand"
  },
  {
    "id": "dify",
    "name": "Dify",
    "category": "Automation Platforms",
    "description": "Orchestrate AI-powered workflows across your favorite tools"
  },
  {
    "id": "apify",
    "name": "Apify",
    "category": "Automation Platforms",
    "description": "Discover and run web scrapers, crawlers, automation tools"
  },
  {
    "id": "firecrawl",
    "name": "Firecrawl",
    "category": "Automation Platforms",
    "description": "Unlock web scraping, crawling, and search capabilities"
  },
  {
    "id": "bright-data",
    "name": "Bright Data",
    "category": "Automation Platforms",
    "description": "Access real-time web data with search, scraping, extraction"
  },
  {
    "id": "jentic",
    "name": "Jentic",
    "category": "Automation Platforms",
    "description": "Discover and execute APIs and workflows with managed credentials"
  },
  {
    "id": "nango",
    "name": "Nango",
    "category": "Automation Platforms",
    "description": "Execute Nango action functions as tools on any integration"
  },
  {
    "id": "playwright",
    "name": "Playwright",
    "category": "Automation Platforms",
    "description": "Automate browsers for testing, scraping, and more"
  },
  {
    "id": "anchor-browser",
    "name": "Anchor Browser",
    "category": "Automation Platforms",
    "description": "Automate web tasks, bypass CAPTCHAs, manage cloud browser sessions"
  },
  {
    "id": "tableau",
    "name": "Tableau",
    "category": "Data & Analytics",
    "description": "Query, explore, analyze published data sources"
  },
  {
    "id": "metabase",
    "name": "Metabase",
    "category": "Data & Analytics",
    "description": "Access data analytics with caching and optimization"
  },
  {
    "id": "mixpanel",
    "name": "Mixpanel",
    "category": "Data & Analytics",
    "description": "Analyze behavior, manage analytics workflows"
  },
  {
    "id": "amplitude",
    "name": "Amplitude",
    "category": "Data & Analytics",
    "description": "Analyze product data, experiments, user behavior"
  },
  {
    "id": "posthog",
    "name": "PostHog",
    "category": "Data & Analytics",
    "description": "Perform product analytics, manage feature flags, run experiments"
  },
  {
    "id": "pendo",
    "name": "Pendo",
    "category": "Data & Analytics",
    "description": "Access product analytics, feature adoption, user behavior"
  },
  {
    "id": "similarweb",
    "name": "Similarweb",
    "category": "Data & Analytics",
    "description": "Access website traffic, audience, SEO, app intelligence"
  },
  {
    "id": "similarweb-api",
    "name": "Similarweb API",
    "category": "Data & Analytics",
    "description": "Analyze website traffic, gain competitive market intelligence"
  },
  {
    "id": "microsoft-clarity",
    "name": "Microsoft Clarity",
    "category": "Data & Analytics",
    "description": "Access website analytics, session recordings, user behavior"
  },
  {
    "id": "datafast",
    "name": "DataFast",
    "category": "Data & Analytics",
    "description": "Analyze marketing, revenue, conversion performance"
  },
  {
    "id": "supermetrics",
    "name": "Supermetrics",
    "category": "Data & Analytics",
    "description": "Connect, query, activate marketing data"
  },
  {
    "id": "windsor-ai",
    "name": "Windsor.ai",
    "category": "Data & Analytics",
    "description": "Access, analyze, manage marketing data from multiple sources"
  },
  {
    "id": "polar-analytics",
    "name": "Polar Analytics",
    "category": "Data & Analytics",
    "description": "Query live ecommerce data, reports, dashboards"
  },
  {
    "id": "omni-analytics",
    "name": "Omni Analytics",
    "category": "Data & Analytics",
    "description": "Query datasets and perform natural language analysis"
  },
  {
    "id": "marcopolo",
    "name": "MarcoPolo",
    "category": "Data & Analytics",
    "description": "Query, correlate, analyze data across databases, warehouses, SaaS"
  },
  {
    "id": "sigma",
    "name": "Sigma",
    "category": "Data & Analytics",
    "description": "Search, explore, analyze warehouse data"
  },
  {
    "id": "hex",
    "name": "Hex",
    "category": "Data & Analytics",
    "description": "Search Hex projects and ask data questions in Threads"
  },
  {
    "id": "deepnote",
    "name": "Deepnote",
    "category": "Data & Analytics",
    "description": "Create, run, manage notebooks and projects"
  },
  {
    "id": "databricks",
    "name": "Databricks",
    "category": "Data & Analytics",
    "description": "Query lakehouse data and AI tools"
  },
  {
    "id": "snowflake",
    "name": "Snowflake",
    "category": "Data & Analytics",
    "description": "Query structured and unstructured data using natural language"
  },
  {
    "id": "motherduck",
    "name": "MotherDuck",
    "category": "Data & Analytics",
    "description": "Query data warehouse, build interactive visualizations"
  },
  {
    "id": "google-ads",
    "name": "Google Ads",
    "category": "Data & Analytics",
    "description": "Query and analyze your Google Ads accounts, campaigns, metrics"
  },
  {
    "id": "stripe",
    "name": "Stripe",
    "category": "Finance & Payments",
    "description": "Streamline business billing, payments, account management"
  },
  {
    "id": "stripe-api",
    "name": "Stripe API",
    "category": "Finance & Payments",
    "description": "Programmatically manage transactions, automate billing"
  },
  {
    "id": "paypal-for-business",
    "name": "PayPal for Business",
    "category": "Finance & Payments",
    "description": "Manage transactions, invoices, business operations"
  },
  {
    "id": "square",
    "name": "Square",
    "category": "Finance & Payments",
    "description": "Manage payments, orders, inventory, customers"
  },
  {
    "id": "clover-api",
    "name": "Clover API",
    "category": "Finance & Payments",
    "description": "Manage merchant inventory, orders, payments, customers"
  },
  {
    "id": "razorpay",
    "name": "Razorpay",
    "category": "Finance & Payments",
    "description": "Manage payments, orders, refunds, settlements (India)"
  },
  {
    "id": "mercury",
    "name": "Mercury",
    "category": "Finance & Payments",
    "description": "Review accounts, track activity, manage banking workflows"
  },
  {
    "id": "brex",
    "name": "Brex",
    "category": "Finance & Payments",
    "description": "Query expenses, users, cards, spend limits"
  },
  {
    "id": "ramp",
    "name": "Ramp",
    "category": "Finance & Payments",
    "description": "Automate corporate cards, spend controls, finance workflows"
  },
  {
    "id": "privacy-com",
    "name": "Privacy.com",
    "category": "Finance & Payments",
    "description": "Create and manage virtual cards, analyze transactions"
  },
  {
    "id": "digits",
    "name": "Digits",
    "category": "Finance & Payments",
    "description": "Analyze transactions and financial statements"
  },
  {
    "id": "rillet",
    "name": "Rillet",
    "category": "Finance & Payments",
    "description": "Access and manage live accounting data"
  },
  {
    "id": "numeric",
    "name": "Numeric",
    "category": "Finance & Payments",
    "description": "Automate accounting close workflows, financial reporting"
  },
  {
    "id": "wave-api",
    "name": "Wave API",
    "category": "Finance & Payments",
    "description": "Manage invoices, customers, accounting for small businesses"
  },
  {
    "id": "xero",
    "name": "Xero",
    "category": "Finance & Payments",
    "description": "View financial data, generate reports, business insights"
  },
  {
    "id": "pazy",
    "name": "Pazy",
    "category": "Finance & Payments",
    "description": "Automate accounts payable, procurement, expense workflows"
  },
  {
    "id": "revenuecat",
    "name": "RevenueCat",
    "category": "Finance & Payments",
    "description": "Manage subscription apps, control entitlements, automate"
  },
  {
    "id": "gusto",
    "name": "Gusto",
    "category": "Finance & Payments",
    "description": "Access payroll, benefits, workforce data"
  },
  {
    "id": "deel",
    "name": "Deel",
    "category": "Finance & Payments",
    "description": "Manage global contracts, people, payroll, time off"
  },
  {
    "id": "freee",
    "name": "freee",
    "category": "Finance & Payments",
    "description": "Manage accounting, HR, invoicing, sales, projects, IT"
  },
  {
    "id": "openai",
    "name": "OpenAI",
    "category": "AI & LLM Services",
    "description": "Leverage GPT model series for text generation and processing"
  },
  {
    "id": "anthropic",
    "name": "Anthropic",
    "category": "AI & LLM Services",
    "description": "Access reliable AI assistant services with safe conversations"
  },
  {
    "id": "google-gemini",
    "name": "Google Gemini",
    "category": "AI & LLM Services",
    "description": "Process multimodal content including text, images, code"
  },
  {
    "id": "grok",
    "name": "Grok",
    "category": "AI & LLM Services",
    "description": "Access real-time information and intelligent conversations"
  },
  {
    "id": "perplexity",
    "name": "Perplexity",
    "category": "AI & LLM Services",
    "description": "Search real-time information, get answers with citations"
  },
  {
    "id": "openrouter",
    "name": "OpenRouter",
    "category": "AI & LLM Services",
    "description": "Compare live AI model data, pricing, benchmarks, rankings"
  },
  {
    "id": "openrouter-api",
    "name": "OpenRouter API",
    "category": "AI & LLM Services",
    "description": "Access multiple AI models through unified interface"
  },
  {
    "id": "cohere",
    "name": "Cohere",
    "category": "AI & LLM Services",
    "description": "Build enterprise AI applications, optimize text processing"
  },
  {
    "id": "replicate",
    "name": "Replicate",
    "category": "AI & LLM Services",
    "description": "Discover, compare, run thousands of AI models"
  },
  {
    "id": "hugging-face",
    "name": "Hugging Face",
    "category": "AI & LLM Services",
    "description": "Explore AI models, access datasets, discover research trends"
  },
  {
    "id": "elevenlabs",
    "name": "ElevenLabs",
    "category": "AI & LLM Services",
    "description": "Generate, clone, transcribe lifelike speech"
  },
  {
    "id": "heygen",
    "name": "HeyGen",
    "category": "AI & LLM Services",
    "description": "Create AI avatars, generate voices, produce realistic videos"
  },
  {
    "id": "runway",
    "name": "Runway",
    "category": "AI & LLM Services",
    "description": "Generate and edit videos, images, audio with state-of-the-art AI"
  },
  {
    "id": "kling",
    "name": "Kling",
    "category": "AI & LLM Services",
    "description": "Generate high-quality AI video content"
  },
  {
    "id": "flux",
    "name": "Flux",
    "category": "AI & LLM Services",
    "description": "Generate, edit, vary, browse FLUX images"
  },
  {
    "id": "leonardo",
    "name": "Leonardo",
    "category": "AI & LLM Services",
    "description": "Create images with curated models and controls"
  },
  {
    "id": "magnific",
    "name": "Magnific",
    "category": "AI & LLM Services",
    "description": "Generate and upscale images, video, audio, 3D assets"
  },
  {
    "id": "tripo-ai",
    "name": "Tripo AI",
    "category": "AI & LLM Services",
    "description": "Transform text or images into detailed 3D models"
  },
  {
    "id": "minimax",
    "name": "MiniMax",
    "category": "AI & LLM Services",
    "description": "Generate speech, music, images, videos"
  },
  {
    "id": "hume",
    "name": "Hume",
    "category": "AI & LLM Services",
    "description": "Create expressive text-to-speech audio"
  },
  {
    "id": "wireflow",
    "name": "Wireflow",
    "category": "AI & LLM Services",
    "description": "Build, run, automate AI workflows across image, video, audio"
  },
  {
    "id": "comfy-cloud",
    "name": "Comfy Cloud",
    "category": "AI & LLM Services",
    "description": "Generate images, video, audio, 3D assets with ComfyUI"
  },
  {
    "id": "fal-ai",
    "name": "fal.ai",
    "category": "AI & LLM Services",
    "description": "Run generative AI models for image, video, audio"
  },
  {
    "id": "agent-opus",
    "name": "Agent Opus",
    "category": "AI & LLM Services",
    "description": "Create polished videos from prompts, scripts, links, assets"
  },
  {
    "id": "veed-fabric",
    "name": "VEED Fabric",
    "category": "AI & LLM Services",
    "description": "Generate AI avatar talking-head videos from text script"
  },
  {
    "id": "higgsfield",
    "name": "Higgsfield",
    "category": "AI & LLM Services",
    "description": "Create cinematic images and videos"
  },
  {
    "id": "descript",
    "name": "Descript",
    "category": "AI & LLM Services",
    "description": "Create, edit, organize, and publish media"
  },
  {
    "id": "gamma",
    "name": "Gamma",
    "category": "AI & LLM Services",
    "description": "Create stunning presentations, docs, webpages, social posts"
  },
  {
    "id": "tavily",
    "name": "Tavily",
    "category": "Search & Research",
    "description": "Perform real-time web searches, extract content from URLs"
  },
  {
    "id": "exa",
    "name": "Exa",
    "category": "Search & Research",
    "description": "Search the web, read pages with clean AI-ready content"
  },
  {
    "id": "parallel",
    "name": "Parallel",
    "category": "Search & Research",
    "description": "Search the live web, fetch content for AI agents"
  },
  {
    "id": "wolfram",
    "name": "Wolfram",
    "category": "Search & Research",
    "description": "Access computation, math, curated knowledge"
  },
  {
    "id": "consensus",
    "name": "Consensus",
    "category": "Search & Research",
    "description": "Search millions of peer-reviewed academic research papers"
  },
  {
    "id": "elicit",
    "name": "Elicit",
    "category": "Search & Research",
    "description": "Search academic papers, create literature review reports"
  },
  {
    "id": "scite",
    "name": "Scite",
    "category": "Search & Research",
    "description": "Ground answers in peer-reviewed research with Smart Citations"
  },
  {
    "id": "context7",
    "name": "Context7",
    "category": "Search & Research",
    "description": "Access current library-specific technical documentation"
  },
  {
    "id": "aws-knowledge",
    "name": "AWS Knowledge",
    "category": "Search & Research",
    "description": "Access AWS documentation, best practices, SOPs"
  },
  {
    "id": "microsoft-learn",
    "name": "Microsoft Learn",
    "category": "Search & Research",
    "description": "Search and fetch official Microsoft documentation"
  },
  {
    "id": "livekit-docs",
    "name": "LiveKit Docs",
    "category": "Search & Research",
    "description": "Search and browse LiveKit documentation, code examples"
  },
  {
    "id": "twilio-documentation",
    "name": "Twilio Documentation",
    "category": "Search & Research",
    "description": "Search and retrieve Twilio API operations and schemas"
  },
  {
    "id": "dovetail",
    "name": "Dovetail",
    "category": "Search & Research",
    "description": "Search and access research projects, highlights, insights"
  },
  {
    "id": "semrush",
    "name": "Semrush",
    "category": "SEO & Marketing Intelligence",
    "description": "Boost SEO, analyze competitors, optimize content strategy"
  },
  {
    "id": "ahrefs",
    "name": "Ahrefs",
    "category": "SEO & Marketing Intelligence",
    "description": "Analyze SEO performance, track rankings, research keywords"
  },
  {
    "id": "ahrefs-api",
    "name": "Ahrefs API",
    "category": "SEO & Marketing Intelligence",
    "description": "Optimize SEO strategies, analyze keywords, track backlinks"
  },
  {
    "id": "dataforseo",
    "name": "DataForSEO",
    "category": "SEO & Marketing Intelligence",
    "description": "Access comprehensive SEO and marketing analytics data"
  },
  {
    "id": "serpstat",
    "name": "Serpstat",
    "category": "SEO & Marketing Intelligence",
    "description": "Accelerate SEO analysis with real-time keyword and competitor data"
  },
  {
    "id": "ubersuggest",
    "name": "Ubersuggest",
    "category": "SEO & Marketing Intelligence",
    "description": "Analyze domains, research keywords, audit sites"
  },
  {
    "id": "local-falcon",
    "name": "Local Falcon",
    "category": "SEO & Marketing Intelligence",
    "description": "Track and optimize local search rankings and AI visibility"
  },
  {
    "id": "peec-ai",
    "name": "Peec AI",
    "category": "SEO & Marketing Intelligence",
    "description": "Analyze and optimize brand's search visibility across AI engines"
  },
  {
    "id": "adzviser",
    "name": "Adzviser",
    "category": "SEO & Marketing Intelligence",
    "description": "Access real-time marketing and sales data across 45+ platforms"
  },
  {
    "id": "airops",
    "name": "AirOps",
    "category": "SEO & Marketing Intelligence",
    "description": "Track AI search visibility, manage Brand Kits, automate workflows"
  },
  {
    "id": "brand24",
    "name": "Brand24",
    "category": "SEO & Marketing Intelligence",
    "description": "Monitor brand mentions, sentiment, influencers"
  },
  {
    "id": "lunarcrush",
    "name": "LunarCrush",
    "category": "SEO & Marketing Intelligence",
    "description": "Access real-time social intelligence for crypto, stocks, trending"
  },
  {
    "id": "particl",
    "name": "Particl",
    "category": "SEO & Marketing Intelligence",
    "description": "Research retail competitors' sales, pricing, promotions"
  },
  {
    "id": "trendtrack",
    "name": "Trendtrack",
    "category": "SEO & Marketing Intelligence",
    "description": "Analyze ecommerce shops, ads, brands with live data"
  },
  {
    "id": "helium-10",
    "name": "Helium 10",
    "category": "SEO & Marketing Intelligence",
    "description": "Access Amazon seller intelligence, keyword research, analytics"
  },
  {
    "id": "shopify",
    "name": "Shopify",
    "category": "E-commerce & Retail",
    "description": "Streamline operations, unlock insights, grow your store"
  },
  {
    "id": "etsy",
    "name": "Etsy",
    "category": "E-commerce & Retail",
    "description": "Explore Etsy Open API endpoints, schemas, guides"
  },
  {
    "id": "wix",
    "name": "Wix",
    "category": "E-commerce & Retail",
    "description": "Search website data, access content, automate workflows"
  },
  {
    "id": "webflow",
    "name": "Webflow",
    "category": "E-commerce & Retail",
    "description": "Manage sites, edit pages, organize CMS content"
  },
  {
    "id": "cafe24",
    "name": "Cafe24",
    "category": "E-commerce & Retail",
    "description": "Search products and categories across Cafe24 stores"
  },
  {
    "id": "mindbody-api",
    "name": "Mindbody API",
    "category": "E-commerce & Retail",
    "description": "Manage fitness/wellness scheduling, clients, sales"
  },
  {
    "id": "github",
    "name": "GitHub",
    "category": "Development & Infrastructure",
    "description": "Manage repositories, track code changes, collaborate"
  },
  {
    "id": "cloudflare",
    "name": "Cloudflare",
    "category": "Development & Infrastructure",
    "description": "Manage DNS, Workers, R2, entire Cloudflare account"
  },
  {
    "id": "vercel",
    "name": "Vercel",
    "category": "Development & Infrastructure",
    "description": "Manage projects, deployments, domains"
  },
  {
    "id": "netlify",
    "name": "Netlify",
    "category": "Development & Infrastructure",
    "description": "Deploy, manage, monitor projects, extensions, environments"
  },
  {
    "id": "supabase",
    "name": "Supabase",
    "category": "Development & Infrastructure",
    "description": "Manage projects, query databases, organize data"
  },
  {
    "id": "neon",
    "name": "Neon",
    "category": "Development & Infrastructure",
    "description": "Use natural language to query and manage Postgres"
  },
  {
    "id": "planetscale",
    "name": "PlanetScale",
    "category": "Development & Infrastructure",
    "description": "Access and optimize PlanetScale databases with AI"
  },
  {
    "id": "prisma-postgres",
    "name": "Prisma Postgres",
    "category": "Development & Infrastructure",
    "description": "Connect to Postgres, manage databases, query securely"
  },
  {
    "id": "sentry",
    "name": "Sentry",
    "category": "Development & Infrastructure",
    "description": "Review errors, analyze root causes, suggest fixes"
  },
  {
    "id": "honeycomb",
    "name": "Honeycomb",
    "category": "Development & Infrastructure",
    "description": "Query observability data, analyze traces, manage SLOs"
  },
  {
    "id": "grafana",
    "name": "Grafana",
    "category": "Development & Infrastructure",
    "description": "Query observability data, dashboards, incidents"
  },
  {
    "id": "coralogix",
    "name": "Coralogix",
    "category": "Development & Infrastructure",
    "description": "Query logs, metrics, traces for AI-native troubleshooting"
  },
  {
    "id": "postman",
    "name": "Postman",
    "category": "Development & Infrastructure",
    "description": "Manage workspaces, collections, environments, monitors"
  },
  {
    "id": "launchdarkly",
    "name": "LaunchDarkly",
    "category": "Development & Infrastructure",
    "description": "Manage feature flags, AgentControl, observability"
  },
  {
    "id": "statsig",
    "name": "Statsig",
    "category": "Development & Infrastructure",
    "description": "Manage feature flags, experiments, product analytics"
  },
  {
    "id": "harness",
    "name": "Harness",
    "category": "Development & Infrastructure",
    "description": "Manage and diagnose delivery workflows"
  },
  {
    "id": "serena",
    "name": "Serena",
    "category": "Development & Infrastructure",
    "description": "Unlock efficient code management with semantic editing tools"
  },
  {
    "id": "magic-patterns",
    "name": "Magic Patterns",
    "category": "Development & Infrastructure",
    "description": "Generate, edit, publish UI prototypes from prompts"
  },
  {
    "id": "lumin-pdf",
    "name": "Lumin PDF",
    "category": "Documents & PDFs",
    "description": "Manage PDFs, signature requests, workspaces"
  },
  {
    "id": "pandadoc",
    "name": "PandaDoc",
    "category": "Documents & PDFs",
    "description": "Create, send, eSign documents"
  },
  {
    "id": "signnow",
    "name": "SignNow",
    "category": "Documents & PDFs",
    "description": "Automate e-signature workflows, send invites, manage documents"
  },
  {
    "id": "dropbox",
    "name": "Dropbox",
    "category": "Documents & PDFs",
    "description": "Search, browse, create, extract content from files"
  },
  {
    "id": "dropbox-api",
    "name": "Dropbox API",
    "category": "Documents & PDFs",
    "description": "Manage files, folders, sharing"
  },
  {
    "id": "box",
    "name": "Box",
    "category": "Documents & PDFs",
    "description": "Search files, preview documents, extract structured data"
  },
  {
    "id": "egnyte",
    "name": "Egnyte",
    "category": "Documents & PDFs",
    "description": "Search, summarize, manage files and folders"
  },
  {
    "id": "revise",
    "name": "Revise",
    "category": "Documents & PDFs",
    "description": "Create, edit, collaborate on documents with real-time syncing"
  },
  {
    "id": "mintlify",
    "name": "Mintlify",
    "category": "Documents & PDFs",
    "description": "Create and manage documentation workflows"
  },
  {
    "id": "responsive",
    "name": "Responsive",
    "category": "Documents & PDFs",
    "description": "Search library, draft RFP responses from approved content"
  },
  {
    "id": "coda",
    "name": "Coda",
    "category": "Documents & PDFs",
    "description": "Create, read, and manage docs, pages, tables"
  },
  {
    "id": "fathom",
    "name": "Fathom",
    "category": "Meeting & Video Intelligence",
    "description": "Search, access, summarize meetings and transcripts"
  },
  {
    "id": "fireflies",
    "name": "Fireflies",
    "category": "Meeting & Video Intelligence",
    "description": "Automate meeting transcription and conversation insights"
  },
  {
    "id": "otter-ai",
    "name": "Otter.ai",
    "category": "Meeting & Video Intelligence",
    "description": "Search and access meeting transcripts"
  },
  {
    "id": "grain",
    "name": "Grain",
    "category": "Meeting & Video Intelligence",
    "description": "Search meetings, transcripts, deal intelligence"
  },
  {
    "id": "tl-dv",
    "name": "tl;dv",
    "category": "Meeting & Video Intelligence",
    "description": "Streamline meeting workflows with transcriptions, highlights"
  },
  {
    "id": "fellow",
    "name": "Fellow",
    "category": "Meeting & Video Intelligence",
    "description": "Search meeting notes, action items, transcripts"
  },
  {
    "id": "granola",
    "name": "Granola",
    "category": "Meeting & Video Intelligence",
    "description": "Search, summarize, gather insights from meeting transcripts"
  },
  {
    "id": "read-ai",
    "name": "Read AI",
    "category": "Meeting & Video Intelligence",
    "description": "Access and analyze meeting transcripts, summaries, action items"
  },
  {
    "id": "krisp",
    "name": "Krisp",
    "category": "Meeting & Video Intelligence",
    "description": "Search meetings, read transcripts, manage action items"
  },
  {
    "id": "circleback",
    "name": "Circleback",
    "category": "Meeting & Video Intelligence",
    "description": "Search meetings, transcripts, action items, emails"
  },
  {
    "id": "demodesk",
    "name": "Demodesk",
    "category": "Meeting & Video Intelligence",
    "description": "Search meetings, transcripts, summaries, coaching scorecards"
  },
  {
    "id": "metaview",
    "name": "Metaview",
    "category": "Meeting & Video Intelligence",
    "description": "Search, analyze, report on interview data, sourcing pipelines"
  },
  {
    "id": "roam",
    "name": "Roam",
    "category": "Meeting & Video Intelligence",
    "description": "Search meetings, transcripts, chat, calendar"
  },
  {
    "id": "plaud",
    "name": "Plaud",
    "category": "Meeting & Video Intelligence",
    "description": "Access and summarize recordings, transcripts, AI notes"
  },
  {
    "id": "jam",
    "name": "Jam",
    "category": "Meeting & Video Intelligence",
    "description": "Analyze screen recordings, context, issues automatically"
  },
  {
    "id": "zocks",
    "name": "Zocks",
    "category": "Meeting & Video Intelligence",
    "description": "Access client and meeting intelligence"
  },
  {
    "id": "alpaca",
    "name": "Alpaca",
    "category": "Financial Markets & Crypto",
    "description": "Trade stocks, crypto, options, analyze real-time market data"
  },
  {
    "id": "alpha-vantage",
    "name": "Alpha Vantage",
    "category": "Financial Markets & Crypto",
    "description": "Access real-time and historical stock market data, indicators"
  },
  {
    "id": "coingecko",
    "name": "CoinGecko",
    "category": "Financial Markets & Crypto",
    "description": "Access real-time market data, prices, trends, onchain analytics"
  },
  {
    "id": "coinmarketcap",
    "name": "CoinMarketCap",
    "category": "Financial Markets & Crypto",
    "description": "Access real-time crypto prices, technical analysis, trends"
  },
  {
    "id": "coindesk",
    "name": "CoinDesk",
    "category": "Financial Markets & Crypto",
    "description": "Access real-time crypto markets, derivatives, on-chain data, news"
  },
  {
    "id": "crypto-com",
    "name": "Crypto.com",
    "category": "Financial Markets & Crypto",
    "description": "Stream live market data for prices, volumes, order books"
  },
  {
    "id": "s-p-global",
    "name": "S&P Global",
    "category": "Financial Markets & Crypto",
    "description": "Query financial, company, market data"
  },
  {
    "id": "factset",
    "name": "FactSet",
    "category": "Financial Markets & Crypto",
    "description": "Access fundamentals, estimates, ownership, deals"
  },
  {
    "id": "financial-modeling-prep",
    "name": "Financial Modeling Prep",
    "category": "Financial Markets & Crypto",
    "description": "Access real-time stock prices, financial statements, data"
  },
  {
    "id": "financial-datasets",
    "name": "Financial Datasets",
    "category": "Financial Markets & Crypto",
    "description": "Access real-time stock prices, financials, SEC filings"
  },
  {
    "id": "morningstar",
    "name": "Morningstar",
    "category": "Financial Markets & Crypto",
    "description": "Access investment data, research, analytics for securities"
  },
  {
    "id": "unusual-whales",
    "name": "Unusual Whales",
    "category": "Financial Markets & Crypto",
    "description": "Access real-time options flow, dark pool, trading data"
  },
  {
    "id": "truthifi",
    "name": "Truthifi",
    "category": "Financial Markets & Crypto",
    "description": "Access live investment portfolio, allocation, fee insights"
  },
  {
    "id": "bigdata-com",
    "name": "Bigdata.com",
    "category": "Financial Markets & Crypto",
    "description": "Access premium financial data, news, filings, intelligence"
  },
  {
    "id": "fiscal",
    "name": "Fiscal",
    "category": "Financial Markets & Crypto",
    "description": "Access institutional financial data and filings"
  },
  {
    "id": "blockscout",
    "name": "Blockscout",
    "category": "Financial Markets & Crypto",
    "description": "Explore blockchain data across supported EVM chains"
  },
  {
    "id": "base",
    "name": "Base",
    "category": "Financial Markets & Crypto",
    "description": "Access Base Account wallet to send, swap, sign onchain"
  },
  {
    "id": "opticodds",
    "name": "OpticOdds",
    "category": "Sports & Entertainment",
    "description": "Access real-time odds, props, results from sportsbooks"
  },
  {
    "id": "alltrails",
    "name": "AllTrails",
    "category": "Sports & Entertainment",
    "description": "Discover trails, plan hikes, check trail weather conditions"
  },
  {
    "id": "flightradar24",
    "name": "Flightradar24",
    "category": "Sports & Entertainment",
    "description": "Track real-time aircraft positions, historical flight data"
  },
  {
    "id": "jinko",
    "name": "Jinko",
    "category": "Sports & Entertainment",
    "description": "Search, price, book, manage global flights and hotels"
  },
  {
    "id": "kiwi-com",
    "name": "Kiwi.com",
    "category": "Sports & Entertainment",
    "description": "Search and compare flights, travel routes, booking options"
  },
  {
    "id": "trivago",
    "name": "Trivago",
    "category": "Sports & Entertainment",
    "description": "Compare hotel and accommodation prices across booking sites"
  },
  {
    "id": "viator",
    "name": "Viator",
    "category": "Sports & Entertainment",
    "description": "Discover and compare travel experiences worldwide"
  },
  {
    "id": "ferryhopper",
    "name": "Ferryhopper",
    "category": "Sports & Entertainment",
    "description": "Search and plan ferry trips with live data and booking links"
  },
  {
    "id": "lambus",
    "name": "Lambus",
    "category": "Sports & Entertainment",
    "description": "Plan trips, add destinations, track expenses, manage bookings"
  },
  {
    "id": "ticket-tailor",
    "name": "Ticket Tailor",
    "category": "Sports & Entertainment",
    "description": "Manage events, tickets, orders, attendee check-ins"
  },
  {
    "id": "instacart",
    "name": "Instacart",
    "category": "Sports & Entertainment",
    "description": "Create recipe pages and shopping lists"
  },
  {
    "id": "splice",
    "name": "Splice",
    "category": "Sports & Entertainment",
    "description": "Discover samples, build music stacks"
  },
  {
    "id": "canva",
    "name": "Canva",
    "category": "Design & Creative Tools",
    "description": "Discover, autofill, export Canva designs"
  },
  {
    "id": "miro",
    "name": "Miro",
    "category": "Design & Creative Tools",
    "description": "Create, search, manage collaborative whiteboards"
  },
  {
    "id": "whimsical",
    "name": "Whimsical",
    "category": "Design & Creative Tools",
    "description": "Create flowcharts, wireframes, mind maps, docs"
  },
  {
    "id": "excalidraw",
    "name": "Excalidraw",
    "category": "Design & Creative Tools",
    "description": "Create, search, edit whiteboard scenes and collections"
  },
  {
    "id": "mermaid-chart",
    "name": "Mermaid Chart",
    "category": "Design & Creative Tools",
    "description": "Create, validate, render Mermaid diagrams"
  },
  {
    "id": "eraser",
    "name": "Eraser",
    "category": "Design & Creative Tools",
    "description": "Create and manage technical diagrams and workspace content"
  },
  {
    "id": "mobbin",
    "name": "Mobbin",
    "category": "Design & Creative Tools",
    "description": "Search real app screens for proven UI design patterns"
  },
  {
    "id": "brandfetch",
    "name": "Brandfetch",
    "category": "Design & Creative Tools",
    "description": "Access official logos, colors, fonts, brand context"
  },
  {
    "id": "cloudinary-asset",
    "name": "Cloudinary Asset",
    "category": "Design & Creative Tools",
    "description": "Upload, transform, search, organize media assets"
  },
  {
    "id": "dupe",
    "name": "Dupe",
    "category": "Design & Creative Tools",
    "description": "Find affordable look-alikes for furniture and fashion"
  },
  {
    "id": "workable",
    "name": "Workable",
    "category": "HR & Recruitment",
    "description": "Manage hiring, candidates, HR operations"
  },
  {
    "id": "ribbon-ai",
    "name": "Ribbon AI",
    "category": "HR & Recruitment",
    "description": "Access real-time ATS pipeline data, candidate insights"
  },
  {
    "id": "rally",
    "name": "Rally",
    "category": "HR & Recruitment",
    "description": "Streamline user research recruiting, scheduling, studies"
  },
  {
    "id": "shapes",
    "name": "Shapes",
    "category": "HR & Recruitment",
    "description": "Access read-only people data and workforce insights"
  },
  {
    "id": "google-maps",
    "name": "Google Maps",
    "category": "Maps & Geolocation",
    "description": "Ground AI applications with trusted geospatial data"
  },
  {
    "id": "mapbox",
    "name": "Mapbox",
    "category": "Maps & Geolocation",
    "description": "Search places, get directions, generate maps"
  },
  {
    "id": "tomtom-maps",
    "name": "TomTom Maps",
    "category": "Maps & Geolocation",
    "description": "Access geocoding, routing, traffic, maps"
  },
  {
    "id": "yelp-api",
    "name": "Yelp API",
    "category": "Maps & Geolocation",
    "description": "Search local businesses, read reviews, discover events"
  },
  {
    "id": "typeform",
    "name": "Typeform",
    "category": "Forms & Surveys",
    "description": "Create forms, collect responses, manage webhooks"
  },
  {
    "id": "tally",
    "name": "Tally",
    "category": "Forms & Surveys",
    "description": "Create, update, manage forms and submissions with natural language"
  },
  {
    "id": "jotform",
    "name": "Jotform",
    "category": "Forms & Surveys",
    "description": "Create, manage, collect data through powerful online forms"
  },
  {
    "id": "surveymonkey",
    "name": "SurveyMonkey",
    "category": "Forms & Surveys",
    "description": "Build surveys, analyze responses, uncover insights"
  },
  {
    "id": "pagerduty",
    "name": "PagerDuty",
    "category": "Incident Management & DevOps Monitoring",
    "description": "Streamline incident management, on-call schedules, services"
  },
  {
    "id": "ilert",
    "name": "ilert",
    "category": "Incident Management & DevOps Monitoring",
    "description": "Query and act on alerts, incidents, on-call schedules"
  },
  {
    "id": "firehydrant",
    "name": "FireHydrant",
    "category": "Incident Management & DevOps Monitoring",
    "description": "Manage incidents, alerts, retrospectives"
  },
  {
    "id": "rootly",
    "name": "Rootly",
    "category": "Incident Management & DevOps Monitoring",
    "description": "Manage incidents, on-call schedules, alerts"
  },
  {
    "id": "alma-food",
    "name": "Alma Food",
    "category": "Health, Wellness & Lifestyle",
    "description": "Review meals, Alma Score, goals, weight trends"
  },
  {
    "id": "habitify",
    "name": "Habitify",
    "category": "Health, Wellness & Lifestyle",
    "description": "Manage habits, logs, notes, progress"
  },
  {
    "id": "aurora-consilio",
    "name": "Aurora (Consilio)",
    "category": "Legal, Compliance & Research",
    "description": "Investigate matters and interrogate documents with AI"
  },
  {
    "id": "neimo",
    "name": "Neimo",
    "category": "Legal, Compliance & Research",
    "description": "Accelerate AI regulatory intelligence for legal/compliance"
  },
  {
    "id": "ketryx",
    "name": "Ketryx",
    "category": "Legal, Compliance & Research",
    "description": "Search, query, manage configuration items and projects"
  },
  {
    "id": "learning-commons",
    "name": "Learning Commons",
    "category": "Legal, Compliance & Research",
    "description": "Resolve K-12 standards, skills, learning progressions"
  },
  {
    "id": "open-targets",
    "name": "Open Targets",
    "category": "Legal, Compliance & Research",
    "description": "Query drug-target associations and disease evidence"
  },
  {
    "id": "biorender",
    "name": "BioRender",
    "category": "Legal, Compliance & Research",
    "description": "Search scientific icon and template library"
  },
  {
    "id": "listen-labs",
    "name": "Listen Labs",
    "category": "Legal, Compliance & Research",
    "description": "Create, launch, analyze AI research studies"
  },
  {
    "id": "tango",
    "name": "Tango",
    "category": "Legal, Compliance & Research",
    "description": "Research federal procurement opportunities, awards, vendors"
  },
  {
    "id": "pophive",
    "name": "PopHIVE",
    "category": "Legal, Compliance & Research",
    "description": "Access public health data from dashboards"
  },
  {
    "id": "dice",
    "name": "Dice",
    "category": "Legal, Compliance & Research",
    "description": "Search tech jobs with natural language and advanced filters"
  },
  {
    "id": "godaddy",
    "name": "GoDaddy",
    "category": "Legal, Compliance & Research",
    "description": "Search and check domain name availability"
  },
  {
    "id": "productboard",
    "name": "Productboard",
    "category": "Product & Engineering",
    "description": "Streamline product spec discovery, refinement, collaboration"
  },
  {
    "id": "devrev",
    "name": "DevRev",
    "category": "Product & Engineering",
    "description": "Search, create, manage work items and customer data"
  },
  {
    "id": "orion",
    "name": "Orion",
    "category": "Product & Engineering",
    "description": "Analyze projects, KPIs, workflows, reports, organizational knowledge"
  },
  {
    "id": "rhythm",
    "name": "Rhythm",
    "category": "Product & Engineering",
    "description": "Manage goals, meetings, tasks, strategic plans"
  },
  {
    "id": "contentsquare",
    "name": "Contentsquare",
    "category": "Product & Engineering",
    "description": "Analyze user journeys and digital experience metrics"
  },
  {
    "id": "enterpret",
    "name": "Enterpret",
    "category": "Product & Engineering",
    "description": "Discover cited customer feedback insights"
  },
  {
    "id": "unwrap",
    "name": "Unwrap",
    "category": "Product & Engineering",
    "description": "Query customer feedback to surface top issues, trends"
  },
  {
    "id": "guru",
    "name": "Guru",
    "category": "Product & Engineering",
    "description": "Search, ask, update knowledge base"
  },
  {
    "id": "my-browser",
    "name": "My Browser",
    "category": "Business Operations & Miscellaneous",
    "description": "Access the web on your own browser (your logged-in sessions)"
  },
  {
    "id": "bitly",
    "name": "Bitly",
    "category": "Business Operations & Miscellaneous",
    "description": "Create, manage, analyze short links and QR codes"
  },
  {
    "id": "linkly",
    "name": "Linkly",
    "category": "Business Operations & Miscellaneous",
    "description": "Create and analyze short links"
  },
  {
    "id": "sanity",
    "name": "Sanity",
    "category": "Business Operations & Miscellaneous",
    "description": "Manage, query, patch documents, schemas, releases"
  },
  {
    "id": "jsonbin-io",
    "name": "JSONBin.io",
    "category": "Business Operations & Miscellaneous",
    "description": "Store and manage JSON data with fast API access"
  },
  {
    "id": "stytch",
    "name": "Stytch",
    "category": "Business Operations & Miscellaneous",
    "description": "Manage projects, redirect URLs, email templates, SDK configs"
  },
  {
    "id": "clerk",
    "name": "Clerk",
    "category": "Business Operations & Miscellaneous",
    "description": "Access Clerk SDK code snippets and implementation patterns"
  },
  {
    "id": "workos",
    "name": "WorkOS",
    "category": "Business Operations & Miscellaneous",
    "description": "Manage organizations, users, SSO connections"
  },
  {
    "id": "doola",
    "name": "doola",
    "category": "Business Operations & Miscellaneous",
    "description": "Form and track Wyoming LLCs end to end"
  },
  {
    "id": "whatsapp-business-cloud",
    "name": "WhatsApp Business Cloud",
    "category": "Communication",
    "description": "Meta WhatsApp Business Cloud API for approval-gated business messaging and conversation events."
  }
] as const;

export type VintageConnectorCatalogItem = (typeof VINTAGE_CONNECTOR_CATALOG)[number];

/** The supplied document declares 348 integrations but contains this many named table rows. */
export const VINTAGE_CONNECTOR_SOURCE_DECLARED_COUNT = 348;
export const VINTAGE_CONNECTOR_SOURCE_ROW_COUNT = 337;
export const VINTAGE_CONNECTOR_COUNT = VINTAGE_CONNECTOR_CATALOG.length;
```


==================================================
FILE: /lib/crm-store.ts
FILENAME: crm-store.ts
FILE TYPE: ts
ROLE: Shared client utility or configuration module
==================================================

```typescript
import { useSyncExternalStore } from "react";

export const PIPELINE_STAGES = [
  "New Lead",
  "Contacted",
  "Qualified",
  "Proposal Sent",
  "Won",
  "Lost",
] as const;

export type DealStage = (typeof PIPELINE_STAGES)[number];
export type RunStatus = "succeeded" | "attention" | "running" | "acknowledged";

export type Contact = {
  id: string;
  name: string;
  initials: string;
  role: string;
  company: string;
  email: string;
  phone: string;
  tags: string[];
  lastActivity: string;
  nextAction: string;
  summary: string;
  reminders: { id: string; label: string; status: "sent" | "skipped" | "failed" }[];
};

export type Deal = {
  id: string;
  name: string;
  contactId: string;
  company: string;
  value: number;
  owner: string;
  stage: DealStage;
  nextAction: string;
  updatedAt: string;
  isPriority?: boolean;
};

export type Task = {
  id: string;
  title: string;
  contactId: string;
  dealId?: string;
  owner: string;
  dueLabel: string;
  status: "overdue" | "today" | "upcoming" | "complete";
};

export type AutomationRule = {
  id: string;
  name: string;
  trigger: string;
  status: "active" | "paused";
  lastRun: string;
};

export type AutomationRun = {
  id: string;
  ruleId: string;
  ruleName: string;
  status: RunStatus;
  timestamp: string;
  records: string;
  detail: string;
};

export type CRMState = {
  contacts: Contact[];
  deals: Deal[];
  tasks: Task[];
  rules: AutomationRule[];
  runs: AutomationRun[];
};

const initialState: CRMState = {
  contacts: [
    {
      id: "contact-maya",
      name: "Maya Haddad",
      initials: "MH",
      role: "Founder",
      company: "Northstar Studio",
      email: "maya@northstar.studio",
      phone: "+1 415 555 0189",
      tags: ["Priority", "Warm lead"],
      lastActivity: "Proposal opened yesterday",
      nextAction: "Send a concise follow-up before 4:00 PM",
      summary: "Maya has opened the proposal twice and asked about onboarding timing. The account is a strong fit for the Growth Retainer.",
      reminders: [
        { id: "reminder-1", label: "Proposal follow-up · 14 Aug", status: "sent" },
        { id: "reminder-2", label: "Discovery recap · 12 Aug", status: "sent" },
      ],
    },
    {
      id: "contact-tomas",
      name: "Tomas Reed",
      initials: "TR",
      role: "Marketing Director",
      company: "Bramble & Co.",
      email: "tomas@bramble.co",
      phone: "+1 206 555 0194",
      tags: ["Qualified", "Inbound"],
      lastActivity: "Booked a discovery call",
      nextAction: "Prepare the automation discovery agenda",
      summary: "Tomas is evaluating CRM consolidation for a small marketing team. The next meeting is the decision point for qualification.",
      reminders: [{ id: "reminder-3", label: "Call confirmation · Today", status: "sent" }],
    },
    {
      id: "contact-nia",
      name: "Nia Okafor",
      initials: "NO",
      role: "Operations Lead",
      company: "Cinder House",
      email: "nia@cinderhouse.co",
      phone: "+1 312 555 0148",
      tags: ["Customer", "Expansion"],
      lastActivity: "Shared a new intake workflow",
      nextAction: "Review requested workflow changes",
      summary: "Nia is an active customer with a potential expansion opportunity around lead routing and follow-up governance.",
      reminders: [{ id: "reminder-4", label: "Workflow review · 13 Aug", status: "skipped" }],
    },
    {
      id: "contact-oliver",
      name: "Oliver Grant",
      initials: "OG",
      role: "Owner",
      company: "Cove Digital",
      email: "oliver@covedigital.io",
      phone: "+1 646 555 0127",
      tags: ["New lead"],
      lastActivity: "Completed the lead form",
      nextAction: "Assign an owner and make first contact",
      summary: "Oliver is a new inbound lead interested in a branded client portal and automated prospect follow-up.",
      reminders: [],
    },
  ],
  deals: [
    {
      id: "deal-northstar",
      name: "Growth Retainer",
      contactId: "contact-maya",
      company: "Northstar Studio",
      value: 8400,
      owner: "E. Vin",
      stage: "Proposal Sent",
      nextAction: "Follow up on proposal",
      updatedAt: "Updated yesterday",
      isPriority: true,
    },
    {
      id: "deal-bramble",
      name: "CRM Consolidation",
      contactId: "contact-tomas",
      company: "Bramble & Co.",
      value: 4800,
      owner: "E. Vin",
      stage: "Qualified",
      nextAction: "Run discovery call",
      updatedAt: "Updated today",
    },
    {
      id: "deal-cinder",
      name: "Workflow Expansion",
      contactId: "contact-nia",
      company: "Cinder House",
      value: 3200,
      owner: "L. Chen",
      stage: "Contacted",
      nextAction: "Review scope change",
      updatedAt: "Updated 2 days ago",
    },
    {
      id: "deal-cove",
      name: "Agency OS Discovery",
      contactId: "contact-oliver",
      company: "Cove Digital",
      value: 6200,
      owner: "Unassigned",
      stage: "New Lead",
      nextAction: "Assign account owner",
      updatedAt: "Created today",
    },
    {
      id: "deal-oak",
      name: "Launch Campaign",
      contactId: "contact-nia",
      company: "Oak & Field",
      value: 5600,
      owner: "L. Chen",
      stage: "Won",
      nextAction: "Schedule onboarding",
      updatedAt: "Updated 3 days ago",
    },
  ],
  tasks: [
    {
      id: "task-follow-up",
      title: "Follow up on Growth Retainer proposal",
      contactId: "contact-maya",
      dealId: "deal-northstar",
      owner: "E. Vin",
      dueLabel: "Overdue · 1 day",
      status: "overdue",
    },
    {
      id: "task-agenda",
      title: "Prepare automation discovery agenda",
      contactId: "contact-tomas",
      dealId: "deal-bramble",
      owner: "E. Vin",
      dueLabel: "Today · 2:30 PM",
      status: "today",
    },
    {
      id: "task-scope",
      title: "Review workflow expansion scope",
      contactId: "contact-nia",
      dealId: "deal-cinder",
      owner: "L. Chen",
      dueLabel: "Tomorrow",
      status: "upcoming",
    },
  ],
  rules: [
    {
      id: "rule-overdue",
      name: "Overdue follow-up reminder",
      trigger: "Follow-up becomes overdue",
      status: "active",
      lastRun: "Ran 18 min ago",
    },
    {
      id: "rule-lead",
      name: "New inbound lead routing",
      trigger: "Lead form received",
      status: "active",
      lastRun: "Ran 1 hr ago",
    },
    {
      id: "rule-inactive",
      name: "Inactive deal watch",
      trigger: "No stage movement for 14 days",
      status: "active",
      lastRun: "Ran this morning",
    },
  ],
  runs: [
    {
      id: "run-1",
      ruleId: "rule-overdue",
      ruleName: "Overdue follow-up reminder",
      status: "attention",
      timestamp: "18 min ago",
      records: "1 contact",
      detail: "A reminder needs owner review before it is sent.",
    },
    {
      id: "run-2",
      ruleId: "rule-lead",
      ruleName: "New inbound lead routing",
      status: "succeeded",
      timestamp: "1 hr ago",
      records: "1 lead",
      detail: "Cove Digital was added to the New Lead stage.",
    },
    {
      id: "run-3",
      ruleId: "rule-inactive",
      ruleName: "Inactive deal watch",
      status: "succeeded",
      timestamp: "This morning",
      records: "2 deals",
      detail: "Two inactive deals were flagged for review.",
    },
  ],
};

let state = initialState;
const listeners = new Set<() => void>();

function publish(nextState: CRMState) {
  state = nextState;
  listeners.forEach((listener) => listener());
}

export function useCRMState() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
    () => state,
  );
}

export function getCRMState() {
  return state;
}

export function resetCRMState() {
  state = initialState;
  listeners.forEach((listener) => listener());
}

export function getContact(contactId: string, currentState = state) {
  return currentState.contacts.find((contact) => contact.id === contactId);
}

export function advanceDeal(dealId: string) {
  const deal = state.deals.find((item) => item.id === dealId);
  if (!deal || deal.stage === "Won" || deal.stage === "Lost") return;

  const currentIndex = PIPELINE_STAGES.indexOf(deal.stage);
  const nextStage = PIPELINE_STAGES[currentIndex + 1];
  publish({
    ...state,
    deals: state.deals.map((item) =>
      item.id === dealId
        ? { ...item, stage: nextStage, updatedAt: "Updated just now" }
        : item,
    ),
  });
}

export function completeTask(taskId: string) {
  publish({
    ...state,
    tasks: state.tasks.map((task) =>
      task.id === taskId ? { ...task, status: "complete", dueLabel: "Completed just now" } : task,
    ),
  });
}

export function sendReminder(contactId: string) {
  const sentLabel = "Reminder sent · Today";
  publish({
    ...state,
    contacts: state.contacts.map((contact) =>
      contact.id === contactId
        ? {
            ...contact,
            reminders: [
              { id: `reminder-${Date.now()}`, label: sentLabel, status: "sent" },
              ...contact.reminders,
            ],
          }
        : contact,
    ),
    tasks: state.tasks.map((task) =>
      task.contactId === contactId && task.status === "overdue"
        ? { ...task, status: "today", dueLabel: "Reminder sent today" }
        : task,
    ),
    runs: state.runs.map((run) =>
      run.status === "attention"
        ? { ...run, status: "succeeded", timestamp: "Just now", detail: "Owner review completed and reminder sent." }
        : run,
    ),
  });
}

export function acknowledgeRun(runId: string) {
  publish({
    ...state,
    runs: state.runs.map((run) =>
      run.id === runId
        ? { ...run, status: "acknowledged", timestamp: "Acknowledged just now", detail: "Owner acknowledged this run for review." }
        : run,
    ),
  });
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}
```


==================================================
FILE: /lib/csv-asset-reader.ts
FILENAME: csv-asset-reader.ts
FILE TYPE: ts
ROLE: Shared client utility or configuration module
==================================================

```typescript
export type CsvPickerAsset = {
  file?: { text: () => Promise<string> } | null;
  uri: string;
};

type CsvAssetReaderDependencies = {
  readNativeText: (uri: string) => Promise<string>;
  readWebUriText: (uri: string) => Promise<string>;
};

/**
 * Reads a picked CSV without evaluating native file APIs in the web route bundle.
 * Native readers are injected by the route and invoked only on a device.
 */
export async function readCsvPickerAsset(
  asset: CsvPickerAsset,
  platform: "web" | "native",
  dependencies: CsvAssetReaderDependencies,
) {
  if (platform === "web") {
    return asset.file ? asset.file.text() : dependencies.readWebUriText(asset.uri);
  }
  return dependencies.readNativeText(asset.uri);
}
```


==================================================
FILE: /lib/csv-import.ts
FILENAME: csv-import.ts
FILE TYPE: ts
ROLE: Shared client utility or configuration module
==================================================

```typescript
export const CONTACT_IMPORT_FIELDS = ["name", "email", "company", "role", "phone", "tags", "nextAction", "summary"] as const;
export type ContactImportField = (typeof CONTACT_IMPORT_FIELDS)[number];
export type ContactImportMapping = Record<ContactImportField, string | null>;

export type ParsedContactImportRow = {
  rowNumber: number;
  name: string;
  email: string;
  company: string;
  role: string;
  phone: string | null;
  tags: string[];
  nextAction: string;
  summary: string;
  errors: string[];
};

const HEADER_ALIASES: Record<ContactImportField, string[]> = {
  name: ["name", "full name", "contact name", "first and last name"],
  email: ["email", "email address", "e-mail"],
  company: ["company", "company name", "organization", "account"],
  role: ["role", "title", "job title", "position"],
  phone: ["phone", "phone number", "mobile", "telephone"],
  tags: ["tags", "tag", "labels", "label"],
  nextAction: ["next action", "next step", "action"],
  summary: ["summary", "notes", "note", "description"],
};

function normalize(value: string) {
  return value.trim().toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ");
}

/** RFC-style CSV parsing for quoted fields, escaped quotes, CRLF, and simple mobile-export CSV files. */
export function parseCSVText(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let value = "";
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];
    if (char === '"') {
      if (quoted && next === '"') {
        value += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
    } else if (char === "," && !quoted) {
      row.push(value.trim());
      value = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && next === "\n") index += 1;
      row.push(value.trim());
      if (row.some((cell) => cell.length > 0)) rows.push(row);
      row = [];
      value = "";
    } else {
      value += char;
    }
  }
  row.push(value.trim());
  if (row.some((cell) => cell.length > 0)) rows.push(row);
  return rows;
}

export function inferContactImportMapping(headers: string[]): ContactImportMapping {
  const mapping = {} as ContactImportMapping;
  for (const field of CONTACT_IMPORT_FIELDS) {
    mapping[field] = headers.find((header) => HEADER_ALIASES[field].includes(normalize(header))) ?? null;
  }
  return mapping;
}

function getCell(headers: string[], row: string[], header: string | null) {
  if (!header) return "";
  const index = headers.indexOf(header);
  return index >= 0 ? (row[index] ?? "").trim() : "";
}

function splitTags(value: string) {
  return value.split(/[;,|]/).map((tag) => tag.trim()).filter(Boolean).slice(0, 12);
}

export function buildContactImportPreview(csvText: string) {
  const rows = parseCSVText(csvText.replace(/^\uFEFF/, ""));
  if (rows.length < 2) throw new Error("Your CSV needs a header row and at least one contact row.");
  const headers = rows[0].map((header) => header.trim());
  const mapping = inferContactImportMapping(headers);
  if (!mapping.name || !mapping.email) throw new Error("Map columns named Name and Email before importing contacts.");
  const parsed: ParsedContactImportRow[] = rows.slice(1, 1001).map((row, index) => {
    const name = getCell(headers, row, mapping.name);
    const email = getCell(headers, row, mapping.email).toLowerCase();
    const company = getCell(headers, row, mapping.company) || "Unspecified company";
    const role = getCell(headers, row, mapping.role) || "Contact";
    const phone = getCell(headers, row, mapping.phone) || null;
    const tags = splitTags(getCell(headers, row, mapping.tags));
    const nextAction = getCell(headers, row, mapping.nextAction) || "Assign a first outreach action";
    const summary = getCell(headers, row, mapping.summary) || "Imported contact awaiting qualification.";
    const errors: string[] = [];
    if (!name) errors.push("Name is required");
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("A valid email is required");
    return { rowNumber: index + 2, name, email, company, role, phone, tags, nextAction, summary, errors };
  });
  return {
    headers,
    mapping,
    rows: parsed,
    totalRows: rows.length - 1,
    truncated: rows.length - 1 > 1000,
    validRows: parsed.filter((row) => row.errors.length === 0).length,
    rejectedRows: parsed.filter((row) => row.errors.length > 0).length,
  };
}
```


==================================================
FILE: /lib/deal-analytics.ts
FILENAME: deal-analytics.ts
FILE TYPE: ts
ROLE: Shared client utility or configuration module
==================================================

```typescript
export const ANALYTICS_STAGES = ["New Lead", "Contacted", "Qualified", "Proposal Sent", "Won", "Lost"] as const;
export type AnalyticsStage = (typeof ANALYTICS_STAGES)[number];

type DealLike = { stage: AnalyticsStage; value?: number; createdAt?: Date | string; updatedAt?: Date | string };

export type StageTransition = {
  from: AnalyticsStage;
  to: AnalyticsStage;
  label: string;
  rate: number;
  entered: number;
  progressed: number;
};

export function getDealStageAnalytics(deals: DealLike[]) {
  const activeStages = ANALYTICS_STAGES.slice(0, 4);
  const visibleDeals = deals.filter((deal) => deal.stage !== "Lost");
  const stageCounts = activeStages.map((stage) => ({ stage, count: deals.filter((deal) => deal.stage === stage).length }));
  const transitions = activeStages.slice(0, -1).map((from, index) => {
    const to = activeStages[index + 1];
    const entered = visibleDeals.filter((deal) => ANALYTICS_STAGES.indexOf(deal.stage) >= index).length;
    const progressed = visibleDeals.filter((deal) => ANALYTICS_STAGES.indexOf(deal.stage) >= index + 1).length;
    return { from, to, label: `${from} → ${to}`, rate: entered ? Math.round((progressed / entered) * 100) : 0, entered, progressed };
  });
  const won = deals.filter((deal) => deal.stage === "Won").length;
  const lost = deals.filter((deal) => deal.stage === "Lost").length;
  const closed = won + lost;
  return {
    stageCounts,
    transitions,
    bestTransition: [...transitions].sort((a, b) => b.rate - a.rate)[0],
    won,
    lost,
    closed,
    winRate: closed ? Math.round((won / closed) * 100) : 0,
  };
}

export function filterDealsByDateRange(deals: DealLike[], startAt: Date, endAt: Date, field: "createdAt" | "updatedAt" = "updatedAt") {
  return deals.filter((deal) => {
    const value = deal[field];
    if (!value) return true;
    const timestamp = new Date(value).getTime();
    return timestamp >= startAt.getTime() && timestamp <= endAt.getTime();
  });
}

export function getActivityVolumeByDay(activities: Array<{ createdAt: Date }>, startAt: Date, endAt: Date) {
  const volumes = new Map<string, number>();
  const cursor = new Date(startAt);
  cursor.setHours(0, 0, 0, 0);
  const last = new Date(endAt);
  last.setHours(0, 0, 0, 0);
  while (cursor <= last) {
    const key = cursor.toISOString().slice(0, 10);
    volumes.set(key, 0);
    cursor.setDate(cursor.getDate() + 1);
  }
  for (const activity of activities) {
    const key = activity.createdAt.toISOString().slice(0, 10);
    if (volumes.has(key)) volumes.set(key, (volumes.get(key) ?? 0) + 1);
  }
  return [...volumes.entries()].map(([date, count]) => ({ date, count }));
}
```


==================================================
FILE: /lib/non-social-webhook-verification.ts
FILENAME: non-social-webhook-verification.ts
FILE TYPE: ts
ROLE: Shared client utility or configuration module
==================================================

```typescript
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const SIGNED_INBOUND_PROVIDER_KEYS = ["stripe", "stripe-api", "typeform", "hubspot"] as const;
export type SignedInboundProviderKey = (typeof SIGNED_INBOUND_PROVIDER_KEYS)[number];

export type ProviderVerification =
  | { configured: false; valid: false; reason: "missing_provider_secret" }
  | { configured: true; valid: true }
  | { configured: true; valid: false; reason: "missing_signature" | "invalid_signature" | "stale_timestamp" };

function secureEqual(left: string, right: string) {
  const leftBytes = Buffer.from(left, "utf8");
  const rightBytes = Buffer.from(right, "utf8");
  return leftBytes.length === rightBytes.length && timingSafeEqual(leftBytes, rightBytes);
}

function stripeSignatureParts(header?: string) {
  const parts = new Map((header ?? "").split(",").map((part) => part.split("=", 2)).filter((part): part is [string, string] => Boolean(part[0] && part[1])));
  return { timestamp: Number(parts.get("t")), signatures: (header ?? "").split(",").filter((part) => part.startsWith("v1=")).map((part) => part.slice(3)) };
}

export function verifyStripeWebhookSignature(input: { rawBody: string; receivedHeader?: string; endpointSecret: string; nowMs?: number }): ProviderVerification {
  if (!input.endpointSecret) return { configured: false, valid: false, reason: "missing_provider_secret" };
  const { timestamp, signatures } = stripeSignatureParts(input.receivedHeader);
  if (!timestamp || signatures.length === 0) return { configured: true, valid: false, reason: "missing_signature" };
  if (Math.abs((input.nowMs ?? Date.now()) - timestamp * 1000) > 300_000) return { configured: true, valid: false, reason: "stale_timestamp" };
  const expected = createHmac("sha256", input.endpointSecret).update(`${timestamp}.${input.rawBody}`, "utf8").digest("hex");
  return signatures.some((signature) => secureEqual(signature, expected)) ? { configured: true, valid: true } : { configured: true, valid: false, reason: "invalid_signature" };
}

export function verifyTypeformWebhookSignature(input: { rawBody: string; receivedHeader?: string; webhookSecret: string }): ProviderVerification {
  if (!input.webhookSecret) return { configured: false, valid: false, reason: "missing_provider_secret" };
  if (!input.receivedHeader) return { configured: true, valid: false, reason: "missing_signature" };
  const expected = `sha256=${createHmac("sha256", input.webhookSecret).update(input.rawBody, "utf8").digest("base64")}`;
  return secureEqual(input.receivedHeader, expected) ? { configured: true, valid: true } : { configured: true, valid: false, reason: "invalid_signature" };
}

/** HubSpot v1 CRM webhook validation uses SHA-256 over the client secret concatenated with the original body. */
export function verifyHubSpotWebhookSignature(input: { rawBody: string; receivedHeader?: string; clientSecret: string }): ProviderVerification {
  if (!input.clientSecret) return { configured: false, valid: false, reason: "missing_provider_secret" };
  if (!input.receivedHeader) return { configured: true, valid: false, reason: "missing_signature" };
  const expected = createHash("sha256").update(`${input.clientSecret}${input.rawBody}`, "utf8").digest("hex");
  return secureEqual(input.receivedHeader, expected) ? { configured: true, valid: true } : { configured: true, valid: false, reason: "invalid_signature" };
}

export function signedInboundProviderKey(providerKey: string): SignedInboundProviderKey | null {
  return (SIGNED_INBOUND_PROVIDER_KEYS as readonly string[]).includes(providerKey) ? providerKey as SignedInboundProviderKey : null;
}
```


==================================================
FILE: /lib/social-asset-policy.ts
FILENAME: social-asset-policy.ts
FILE TYPE: ts
ROLE: Shared client utility or configuration module
==================================================

```typescript
export const SOCIAL_ASSET_MAX_BYTES = 10 * 1024 * 1024;

const SOCIAL_ASSET_MIME_TYPES = new Set([
  "image/jpeg", "image/png", "image/webp", "image/gif",
  "video/mp4", "video/quicktime", "video/webm",
  "application/pdf",
]);

export function isSupportedSocialAssetMimeType(mimeType: string) {
  return SOCIAL_ASSET_MIME_TYPES.has(mimeType.toLowerCase().trim());
}

export function normalizeSocialAssetFileName(value: string) {
  const normalized = value.trim().replace(/[^a-zA-Z0-9._-]/g, "-").replace(/-+/g, "-");
  return normalized.slice(0, 180) || "social-asset";
}

export function decodeSocialAssetBase64(base64: string) {
  const normalized = base64.replace(/\s/g, "");
  if (!normalized || normalized.length > Math.ceil(SOCIAL_ASSET_MAX_BYTES * 1.4) || !/^[A-Za-z0-9+/]+={0,2}$/.test(normalized)) throw new Error("The selected media file is invalid or exceeds the 10 MB workspace limit.");
  const bytes = Buffer.from(normalized, "base64");
  if (!bytes.length || bytes.length > SOCIAL_ASSET_MAX_BYTES) throw new Error("The selected media file exceeds the 10 MB workspace limit.");
  return bytes;
}
```


==================================================
FILE: /lib/social-delivery-policy.ts
FILENAME: social-delivery-policy.ts
FILE TYPE: ts
ROLE: Shared client utility or configuration module
==================================================

```typescript
export type SocialDeliveryReadiness =
  | { allowed: true }
  | { allowed: false; reason: "account_missing"; missingPlatforms: string[] }
  | { allowed: false; reason: "provider_adapter_unavailable"; missingPlatforms: [] };

/**
 * External publishing is permitted only when every requested platform has a live publishing
 * account and an explicit server-side provider adapter. This guard deliberately has no path that
 * assumes a mobile client can hold a provider credential.
 */
export function evaluateSocialDeliveryReadiness(input: { requestedPlatforms: string[]; livePublishingPlatforms: string[]; providerAdapterEnabled: boolean }): SocialDeliveryReadiness {
  const missingPlatforms = input.requestedPlatforms.filter((platform) => !input.livePublishingPlatforms.includes(platform));
  if (missingPlatforms.length) return { allowed: false, reason: "account_missing", missingPlatforms };
  if (!input.providerAdapterEnabled) return { allowed: false, reason: "provider_adapter_unavailable", missingPlatforms: [] };
  return { allowed: true };
}
```


==================================================
FILE: /lib/social-provider-event-mapper.ts
FILENAME: social-provider-event-mapper.ts
FILE TYPE: ts
ROLE: Shared client utility or configuration module
==================================================

```typescript
import type { SocialPlatform } from "../server/db";

type PlainObject = Record<string, unknown>;

function asObject(value: unknown): PlainObject {
  return value && typeof value === "object" && !Array.isArray(value) ? value as PlainObject : {};
}

function text(value: unknown, limit = 2_000) {
  return typeof value === "string" ? value.trim().slice(0, limit) : "";
}

function number(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
}

export type MappedSocialProviderEvent = { eventType: string; externalEventId?: string; payload: PlainObject };

/** Converts selected provider callback shapes into the privacy-minimized event contract used by the CRM inbox and metrics mapper. */
export function mapSocialProviderInboundEvent(provider: SocialPlatform, body: unknown): MappedSocialProviderEvent {
  const root = asObject(body);
  if (provider === "facebook" || provider === "instagram") {
    const entry = Array.isArray(root.entry) ? asObject(root.entry[0]) : root;
    const change = Array.isArray(entry.changes) ? asObject(entry.changes[0]) : {};
    const value = asObject(change.value);
    const sender = asObject(value.from);
    const message = asObject(value.message);
    const eventType = text(change.field, 160) || text(root.object, 160) || "event";
    const externalEventId = text(value.comment_id) || text(message.mid) || text(value.id) || text(root.id);
    return { eventType, externalEventId: externalEventId || undefined, payload: { id: externalEventId, authorName: text(sender.name, 160), authorHandle: text(sender.username || sender.id, 160), content: text(value.text || message.text || value.message, 10_000), occurredAt: text(value.created_time || value.timestamp, 64), impressions: number(value.impressions), reach: number(value.reach), engagements: number(value.engagements), likes: number(value.likes), shares: number(value.shares), comments: number(value.comments), followersDelta: number(value.followers_delta) } };
  }
  if (provider === "linkedin") {
    const eventType = text(root.eventType || root.type, 160) || "event";
    const author = asObject(root.author || root.actor);
    const externalEventId = text(root.id) || text(root.eventId) || text(root.notificationId);
    return { eventType, externalEventId: externalEventId || undefined, payload: { id: externalEventId, authorName: text(author.name, 160), authorHandle: text(author.id || author.urn, 160), content: text(root.message || root.comment || root.text, 10_000), occurredAt: text(root.createdAt || root.timestamp, 64), impressions: number(root.impressions), reach: number(root.reach), engagements: number(root.engagements), likes: number(root.likes), shares: number(root.shares), comments: number(root.comments), followersDelta: number(root.followersDelta) } };
  }
  if (provider === "tiktok") {
    const data = asObject(root.data);
    const author = asObject(data.author || root.author);
    const eventType = text(root.event || root.type, 160) || "event";
    const externalEventId = text(data.id) || text(data.comment_id) || text(root.event_id) || text(root.id);
    return { eventType, externalEventId: externalEventId || undefined, payload: { id: externalEventId, authorName: text(author.display_name || author.name, 160), authorHandle: text(author.username || author.id, 160), content: text(data.text || data.comment || root.message, 10_000), occurredAt: text(data.create_time || root.timestamp, 64), impressions: number(data.impressions), reach: number(data.reach), engagements: number(data.engagements), likes: number(data.likes), shares: number(data.shares), comments: number(data.comments), followersDelta: number(data.followers_delta) } };
  }
  const externalEventId = text(root.id) || text(root.eventId);
  return { eventType: text(root.type || root.event, 160) || "event", externalEventId: externalEventId || undefined, payload: { id: externalEventId, authorName: text(root.authorName, 160), authorHandle: text(root.authorHandle, 160), content: text(root.content, 10_000), occurredAt: text(root.occurredAt, 64) } };
}
```


==================================================
FILE: /lib/social-provider-profiles.ts
FILENAME: social-provider-profiles.ts
FILE TYPE: ts
ROLE: Shared client utility or configuration module
==================================================

```typescript
export const SOCIAL_PROVIDER_KEYS = [
  "facebook",
  "instagram",
  "linkedin",
  "x",
  "tiktok",
  "youtube",
  "pinterest",
  "threads",
] as const;

export type SocialProviderKey = (typeof SOCIAL_PROVIDER_KEYS)[number];
export type SocialContentFormat = "text" | "image" | "carousel" | "video" | "story" | "reel" | "short";

export type SocialProviderProfile = {
  key: SocialProviderKey;
  label: string;
  connectorKeys: string[];
  supportsPublishing: boolean;
  supportsWebhooks: boolean;
  supportsReporting: boolean;
  supportedFormats: SocialContentFormat[];
  maximumAssets: number;
  previewLimit: number;
  webhookVerification: "meta_hmac" | "linkedin_challenge" | "tiktok_signature" | "provider_secret" | "not_configured";
  activationNote: string;
};

/**
 * A capability declaration, not a claim that credentials are already available. Every provider
 * remains inactive until its server-side installation and verified adapter are enabled.
 */
export const SOCIAL_PROVIDER_PROFILES: Record<SocialProviderKey, SocialProviderProfile> = {
  facebook: {
    key: "facebook", label: "Facebook", connectorKeys: ["facebook-pages", "meta-ads-manager"], supportsPublishing: true, supportsWebhooks: true, supportsReporting: true,
    supportedFormats: ["text", "image", "carousel", "video", "story", "reel"], maximumAssets: 10, previewLimit: 63_206, webhookVerification: "meta_hmac",
    activationNote: "A Meta app, Page permissions, and signed callback verification are required before Facebook publishing or inbox events can be enabled.",
  },
  instagram: {
    key: "instagram", label: "Instagram", connectorKeys: ["instagram"], supportsPublishing: true, supportsWebhooks: true, supportsReporting: true,
    supportedFormats: ["image", "carousel", "video", "story", "reel"], maximumAssets: 10, previewLimit: 2_200, webhookVerification: "meta_hmac",
    activationNote: "An Instagram professional account connected through Meta is required before publishing, inbox events, or insights can be enabled.",
  },
  linkedin: {
    key: "linkedin", label: "LinkedIn", connectorKeys: ["linkedin"], supportsPublishing: true, supportsWebhooks: true, supportsReporting: true,
    supportedFormats: ["text", "image", "carousel", "video"], maximumAssets: 9, previewLimit: 3_000, webhookVerification: "linkedin_challenge",
    activationNote: "LinkedIn authorization and periodic HMAC callback validation are required before organization publishing or webhook events can be enabled.",
  },
  x: {
    key: "x", label: "X", connectorKeys: ["x-twitter"], supportsPublishing: true, supportsWebhooks: false, supportsReporting: true,
    supportedFormats: ["text", "image", "video"], maximumAssets: 4, previewLimit: 280, webhookVerification: "not_configured",
    activationNote: "An approved X developer integration is required before publishing or reporting can be enabled.",
  },
  tiktok: {
    key: "tiktok", label: "TikTok", connectorKeys: ["tiktok-for-business"], supportsPublishing: true, supportsWebhooks: true, supportsReporting: true,
    supportedFormats: ["video"], maximumAssets: 1, previewLimit: 2_200, webhookVerification: "tiktok_signature",
    activationNote: "A TikTok developer application, authorized creator scope, HTTPS callback, and idempotent event handling are required before activation.",
  },
  youtube: {
    key: "youtube", label: "YouTube", connectorKeys: ["youtube"], supportsPublishing: true, supportsWebhooks: true, supportsReporting: true,
    supportedFormats: ["video", "short"], maximumAssets: 1, previewLimit: 5_000, webhookVerification: "provider_secret",
    activationNote: "A Google-authorized YouTube channel and verified callback configuration are required before upload, comments, or analytics are enabled.",
  },
  pinterest: {
    key: "pinterest", label: "Pinterest", connectorKeys: ["pinterest"], supportsPublishing: true, supportsWebhooks: true, supportsReporting: true,
    supportedFormats: ["image", "video", "carousel"], maximumAssets: 5, previewLimit: 500, webhookVerification: "provider_secret",
    activationNote: "Pinterest app authorization and validated webhook configuration are required before Pins or performance data are enabled.",
  },
  threads: {
    key: "threads", label: "Threads", connectorKeys: ["threads"], supportsPublishing: true, supportsWebhooks: false, supportsReporting: true,
    supportedFormats: ["text", "image", "video", "carousel"], maximumAssets: 10, previewLimit: 500, webhookVerification: "not_configured",
    activationNote: "A Threads API authorization must be configured before publishing or reporting is enabled.",
  },
};

export function getSocialProviderProfile(platform: string): SocialProviderProfile | undefined {
  return SOCIAL_PROVIDER_PROFILES[platform as SocialProviderKey];
}

export function getSocialProviderForConnector(connectorKey: string): SocialProviderProfile | undefined {
  return Object.values(SOCIAL_PROVIDER_PROFILES).find((profile) => profile.connectorKeys.includes(connectorKey));
}

export function getSocialPreviewIssue(input: { platform: string; body: string; format: string; assetCount: number }) {
  const profile = getSocialProviderProfile(input.platform);
  if (!profile) return "This platform is not in the supported social provider registry.";
  if (!profile.supportedFormats.includes(input.format as SocialContentFormat)) return `${profile.label} does not support this selected content format in the current adapter profile.`;
  if (input.assetCount > profile.maximumAssets) return `${profile.label} allows up to ${profile.maximumAssets} assets in this workflow.`;
  if (input.body.trim().length > profile.previewLimit) return `${profile.label} content should be no longer than ${profile.previewLimit.toLocaleString()} characters.`;
  return null;
}
```


==================================================
FILE: /lib/social-webhook-verification.ts
FILENAME: social-webhook-verification.ts
FILE TYPE: ts
ROLE: Shared client utility or configuration module
==================================================

```typescript
import { createHmac, timingSafeEqual } from "node:crypto";

function equalDigest(expected: string, received: string) {
  const expectedBuffer = Buffer.from(expected, "utf8");
  const receivedBuffer = Buffer.from(received, "utf8");
  return expectedBuffer.length === receivedBuffer.length && timingSafeEqual(expectedBuffer, receivedBuffer);
}

function hmacSha256(value: string, secret: string) {
  return createHmac("sha256", secret).update(value, "utf8").digest("hex");
}

/** Validates Meta's `sha256=<digest>` header against the exact received body. */
export function verifyMetaWebhookSignature(rawBody: string, receivedHeader: string | undefined, appSecret: string) {
  if (!appSecret || !receivedHeader?.startsWith("sha256=")) return false;
  return equalDigest(hmacSha256(rawBody, appSecret), receivedHeader.slice("sha256=".length));
}

/** Builds LinkedIn's required GET endpoint-validation response without exposing the client secret. */
export function createLinkedInWebhookChallenge(challengeCode: string | undefined, clientSecret: string) {
  if (!challengeCode || !clientSecret) return null;
  return {
    challengeCode,
    challengeResponse: hmacSha256(challengeCode, clientSecret),
  };
}

/** Validates LinkedIn's POST signature: HMAC-SHA256(`hmacsha256=` + raw body). */
export function verifyLinkedInWebhookSignature(rawBody: string, receivedHeader: string | undefined, clientSecret: string) {
  if (!clientSecret || !receivedHeader) return false;
  return equalDigest(hmacSha256(`hmacsha256=${rawBody}`, clientSecret), receivedHeader);
}

export type TikTokVerification = { valid: true; timestamp: number } | { valid: false; reason: "missing_signature" | "invalid_signature" | "stale_timestamp" };

/** Validates TikTok's `t=<unix seconds>,s=<digest>` signature and timestamp freshness. */
export function verifyTikTokWebhookSignature(input: { rawBody: string; receivedHeader?: string; clientSecret: string; nowMs?: number; maxAgeSeconds?: number }): TikTokVerification {
  if (!input.clientSecret || !input.receivedHeader) return { valid: false, reason: "missing_signature" };
  const fields = Object.fromEntries(input.receivedHeader.split(",").map((pair) => pair.trim().split("=", 2)).filter(([key, value]) => Boolean(key && value)));
  const timestamp = Number(fields.t);
  const receivedSignature = fields.s;
  if (!Number.isFinite(timestamp) || !receivedSignature) return { valid: false, reason: "invalid_signature" };
  const expectedSignature = hmacSha256(`${timestamp}.${input.rawBody}`, input.clientSecret);
  if (!equalDigest(expectedSignature, receivedSignature)) return { valid: false, reason: "invalid_signature" };
  const nowSeconds = Math.floor((input.nowMs ?? Date.now()) / 1000);
  if (Math.abs(nowSeconds - timestamp) > (input.maxAgeSeconds ?? 5 * 60)) return { valid: false, reason: "stale_timestamp" };
  return { valid: true, timestamp };
}
```


==================================================
FILE: /lib/theme-provider.tsx
FILENAME: theme-provider.tsx
FILE TYPE: tsx
ROLE: Shared client utility or configuration module
==================================================

```tsx
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Appearance, View, useColorScheme as useSystemColorScheme } from "react-native";
import { colorScheme as nativewindColorScheme, vars } from "nativewind";

import { SchemeColors, type ColorScheme } from "@/constants/theme";

type ThemeContextValue = {
  colorScheme: ColorScheme;
  setColorScheme: (scheme: ColorScheme) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useSystemColorScheme() ?? "light";
  const [colorScheme, setColorSchemeState] = useState<ColorScheme>(systemScheme);

  const applyScheme = useCallback((scheme: ColorScheme) => {
    nativewindColorScheme.set(scheme);
    Appearance.setColorScheme?.(scheme);
    if (typeof document !== "undefined") {
      const root = document.documentElement;
      root.dataset.theme = scheme;
      root.classList.toggle("dark", scheme === "dark");
      const palette = SchemeColors[scheme];
      Object.entries(palette).forEach(([token, value]) => {
        root.style.setProperty(`--color-${token}`, value);
      });
    }
  }, []);

  const setColorScheme = useCallback((scheme: ColorScheme) => {
    setColorSchemeState(scheme);
    applyScheme(scheme);
  }, [applyScheme]);

  useEffect(() => {
    applyScheme(colorScheme);
  }, [applyScheme, colorScheme]);

  const themeVariables = useMemo(
    () =>
      vars({
        "color-primary": SchemeColors[colorScheme].primary,
        "color-background": SchemeColors[colorScheme].background,
        "color-surface": SchemeColors[colorScheme].surface,
        "color-foreground": SchemeColors[colorScheme].foreground,
        "color-muted": SchemeColors[colorScheme].muted,
        "color-border": SchemeColors[colorScheme].border,
        "color-success": SchemeColors[colorScheme].success,
        "color-warning": SchemeColors[colorScheme].warning,
        "color-error": SchemeColors[colorScheme].error,
      }),
    [colorScheme],
  );

  const value = useMemo(
    () => ({
      colorScheme,
      setColorScheme,
    }),
    [colorScheme, setColorScheme],
  );
  console.log(value, themeVariables)

  return (
    <ThemeContext.Provider value={value}>
      <View style={[{ flex: 1 }, themeVariables]}>{children}</View>
    </ThemeContext.Provider>
  );
}

export function useThemeContext(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useThemeContext must be used within ThemeProvider");
  }
  return ctx;
}
```


==================================================
FILE: /lib/trpc.ts
FILENAME: trpc.ts
FILE TYPE: ts
ROLE: Shared client utility or configuration module
==================================================

```typescript
import { createTRPCReact } from "@trpc/react-query";
import { httpBatchLink } from "@trpc/client";
import superjson from "superjson";
import type { AppRouter } from "@/server/routers";
import { getApiBaseUrl } from "@/constants/oauth";
import * as Auth from "@/lib/_core/auth";

/**
 * tRPC React client for type-safe API calls.
 *
 * IMPORTANT (tRPC v11): The `transformer` must be inside `httpBatchLink`,
 * NOT at the root createClient level. This ensures client and server
 * use the same serialization format (superjson).
 */
export const trpc = createTRPCReact<AppRouter>();

/**
 * Creates the tRPC client with proper configuration.
 * Call this once in your app's root layout.
 */
export function createTRPCClient() {
  return trpc.createClient({
    links: [
      httpBatchLink({
        url: `${getApiBaseUrl()}/api/trpc`,
        // tRPC v11: transformer MUST be inside httpBatchLink, not at root
        transformer: superjson,
        async headers() {
          const token = await Auth.getSessionToken();
          return token ? { Authorization: `Bearer ${token}` } : {};
        },
        // Custom fetch to include credentials for cookie-based auth
        fetch(url, options) {
          return fetch(url, {
            ...options,
            credentials: "include",
          });
        },
      }),
    ],
  });
}
```


==================================================
FILE: /lib/utils.ts
FILENAME: utils.ts
FILE TYPE: ts
ROLE: Shared client utility or configuration module
==================================================

```typescript
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Combines class names using clsx and tailwind-merge.
 * This ensures Tailwind classes are properly merged without conflicts.
 *
 * Usage:
 * ```tsx
 * cn("px-4 py-2", isActive && "bg-primary", className)
 * ```
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```


==================================================
FILE: /metro.config.js
FILENAME: metro.config.js
FILE TYPE: js
ROLE: Project configuration, documentation, or supporting source file
==================================================

```javascript
const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

module.exports = withNativeWind(config, {
  input: "./global.css",
  // Force write CSS to file system instead of virtual modules
  // This fixes iOS styling issues in development mode
  forceWriteFileSystem: true,
});
```


==================================================
FILE: /nativewind-env.d.ts
FILENAME: nativewind-env.d.ts
FILE TYPE: ts
ROLE: Project configuration, documentation, or supporting source file
==================================================

```typescript
/// <reference types="nativewind/types" />

// NOTE: This file should not be edited and should be committed with your source code. It is generated by NativeWind.
```


==================================================
FILE: /oauth_provider_requirements.md
FILENAME: oauth_provider_requirements.md
FILE TYPE: md
ROLE: Project configuration, documentation, or supporting source file
==================================================

```markdown
# Provider OAuth implementation requirements

## Google OAuth for Gmail and Google Calendar

Google's server-side OAuth flow requires a registered **Web application** OAuth client, explicitly authorized HTTPS callback URI, requested API scopes, an authorization-code exchange, and server-side protection of the resulting tokens. The OAuth client secret must never be placed in the mobile app or source repository. The initial scopes will be Gmail compose/send and Google Calendar events, requested only when a user initiates the relevant connection.

Source: [Google OAuth 2.0 for Web Server Applications](https://developers.google.com/identity/protocols/oauth2/web-server)

## HubSpot OAuth

HubSpot OAuth requires an app client ID, client secret, an HTTPS redirect URI registered in the provider app settings, scopes, a state value returned to the callback, and a server-side authorization-code exchange. The user authorizing the app requires the appropriate HubSpot privileges.

Source: [HubSpot Working with OAuth](https://developers.hubspot.com/docs/apps/legacy-apps/authentication/working-with-oauth)

## Product boundary

The phone client will only open the provider's official authorization page and receive a final completion status. OAuth state, client secrets, authorization codes, access tokens, and refresh tokens are handled only by the protected server boundary. Providers based on permanent API tokens, server credentials, webhooks, or embedded business onboarding remain clearly labelled rather than being presented as direct OAuth connections.
```


==================================================
FILE: /oauth_setup_progress.md
FILENAME: oauth_setup_progress.md
FILE TYPE: md
ROLE: Project configuration, documentation, or supporting source file
==================================================

```markdown
# OAuth Provider Setup Progress

## Google Cloud

The user created the Google Cloud project **Vintage Automations CRM** on August 21, 2026. The confirmed Google Cloud project ID is `vintage-automations-crm`.

The Google Cloud Console is authenticated as the user’s Google account. The **Gmail API** and **Google Calendar API** have both been enabled in this project. The Google Auth Platform branding setup is configured with the app name **Vintage Automations**, the user’s support email, an **External** audience, and the project-account developer contact email.

The uploaded Google Cloud screenshots on August 22, 2026 confirm that the **Vintage Automations CRM Web application OAuth client** was created. The screenshots display a Google-generated Client ID and the one-time client-secret warning. Credential values are deliberately not recorded in this repository or chat. The integration will begin in **external testing mode** and will require privacy-policy details and Google verification before general public production use.

**Next Google step:** preserve the displayed Client ID and Client Secret using the project’s secure credential fields, confirm the Gmail and Calendar redirect URLs remain saved on the client, then add test users under Google Auth Platform → Audience before attempting a connection.

## HubSpot

HubSpot developer-app registration has not yet started. It will require an app Client ID, Client Secret, approved scopes, and the same HTTPS callback base once it is finalized.

The uploaded laptop screenshot reviewed on August 24, 2026 shows a Google search for the HubSpot CLI rather than a terminal window. All four ordered horizontal crops confirm there is no terminal or command output visible. The next action is to open the laptop terminal and run the CLI installation command; no HubSpot command has been executed yet.
```


==================================================
FILE: /package.json
FILENAME: package.json
FILE TYPE: json
ROLE: Project configuration, documentation, or supporting source file
==================================================

```json
{
  "name": "app-template",
  "version": "1.0.0",
  "private": true,
  "main": "expo-router/entry",
  "scripts": {
    "dev": "concurrently -k \"pnpm dev:server\" \"pnpm dev:metro\"",
    "dev:server": "cross-env NODE_ENV=development tsx watch server/_core/index.ts",
    "dev:metro": "cross-env EXPO_USE_METRO_WORKSPACE_ROOT=1 npx expo start --web --port ${EXPO_PORT:-8081}",
    "build": "esbuild server/_core/index.ts --platform=node --packages=external --bundle --format=esm --outdir=dist",
    "start": "NODE_ENV=production node dist/index.js",
    "check": "tsc --noEmit",
    "lint": "expo lint",
    "format": "prettier --write .",
    "test": "vitest run",
    "db:push": "drizzle-kit generate && drizzle-kit migrate",
    "android": "expo start --android",
    "ios": "expo start --ios",
    "qr": "node scripts/generate_qr.mjs"
  },
  "dependencies": {
    "@expo/vector-icons": "^15.0.3",
    "@react-native-async-storage/async-storage": "^2.2.0",
    "@react-navigation/bottom-tabs": "^7.8.12",
    "@react-navigation/elements": "^2.9.2",
    "@react-navigation/native": "^7.1.25",
    "@tanstack/react-query": "^5.90.12",
    "@trpc/client": "11.7.2",
    "@trpc/react-query": "11.7.2",
    "@trpc/server": "11.7.2",
    "axios": "^1.13.2",
    "clsx": "^2.1.1",
    "cookie": "^1.1.1",
    "dotenv": "^16.6.1",
    "drizzle-orm": "^0.44.7",
    "expo": "~54.0.29",
    "expo-audio": "~1.1.0",
    "expo-build-properties": "^1.0.10",
    "expo-constants": "~18.0.12",
    "expo-document-picker": "~14.0.8",
    "expo-font": "~14.0.10",
    "expo-haptics": "~15.0.8",
    "expo-image": "~3.0.11",
    "expo-image-picker": "~17.0.11",
    "expo-keep-awake": "~15.0.8",
    "expo-linking": "~8.0.10",
    "expo-notifications": "~0.32.15",
    "expo-router": "~6.0.19",
    "expo-secure-store": "~15.0.8",
    "expo-speech": "~14.0.8",
    "expo-splash-screen": "~31.0.12",
    "expo-status-bar": "~3.0.9",
    "expo-symbols": "~1.0.8",
    "expo-system-ui": "~6.0.9",
    "expo-video": "~3.0.15",
    "expo-web-browser": "~15.0.10",
    "express": "^4.22.1",
    "jose": "6.1.0",
    "mysql2": "^3.16.0",
    "nativewind": "^4.2.1",
    "react": "19.1.0",
    "react-dom": "19.1.0",
    "react-native": "0.81.5",
    "react-native-gesture-handler": "~2.28.0",
    "react-native-reanimated": "~4.1.6",
    "react-native-safe-area-context": "~5.6.2",
    "react-native-screens": "~4.16.0",
    "react-native-svg": "15.12.1",
    "react-native-web": "~0.21.2",
    "react-native-worklets": "0.5.1",
    "simple-icons": "^15.15.0",
    "superjson": "^1.13.3",
    "tailwind-merge": "^2.6.0",
    "zod": "^4.2.1"
  },
  "devDependencies": {
    "@expo/ngrok": "^4.1.3",
    "@types/cookie": "^0.6.0",
    "@types/express": "^4.17.25",
    "@types/node": "^22.19.3",
    "@types/qrcode": "^1.5.6",
    "@types/react": "~19.1.17",
    "concurrently": "^9.2.1",
    "cross-env": "^7.0.3",
    "drizzle-kit": "^0.31.8",
    "esbuild": "^0.25.12",
    "eslint": "^9.39.2",
    "eslint-config-expo": "~10.0.0",
    "prettier": "^3.7.4",
    "qrcode": "^1.5.4",
    "tailwindcss": "^3.4.17",
    "tsx": "^4.21.0",
    "typescript": "~5.9.3",
    "vitest": "^2.1.9"
  },
  "packageManager": "pnpm@9.12.0"
}
```
