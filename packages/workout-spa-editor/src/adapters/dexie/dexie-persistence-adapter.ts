/**
 * Dexie Persistence Adapter
 *
 * Factory assembling all Dexie repositories into a PersistencePort.
 */

import type { PersistencePort } from "../../ports/persistence-port";
import { createDexieActivityRepository } from "./dexie-activity-repository";
import { createDexieAiModelBindingRepository } from "./dexie-ai-model-binding-repository";
import { createDexieAiProviderRepository } from "./dexie-ai-provider-repository";
import { createDexieAthleteNoteRepository } from "./dexie-athlete-note-repository";
import { createDexieAutoMatchDismissalRepository } from "./dexie-auto-match-dismissal-repository";
import { createDexieCapabilityDecisionRepository } from "./dexie-capability-decision-repository";
import { createDexieChatConversationRepository } from "./dexie-chat-conversation-repository";
import { createDexieChatMessageRepository } from "./dexie-chat-message-repository";
import { createDexieCoachingDayNotesRepository } from "./dexie-coaching-day-notes-repository";
import { createDexieCoachingRepository } from "./dexie-coaching-repository";
import { createDexieCoachingSyncStateRepository } from "./dexie-coaching-sync-state-repository";
import { createDexieConnectionRepository } from "./dexie-connection-repository";
import { createDexieDataTypeSourcePolicyRepository } from "./dexie-data-type-source-policy-repository";
import { db as defaultDb, type KaiordDatabase } from "./dexie-database";
import { createDexieEnergyBalanceRepositories } from "./dexie-energy-balance-repositories";
import { createDexieHealthCleanupRepository } from "./dexie-health-cleanup-repository";
import { createDexieHealthRecordRepositories } from "./dexie-health-repositories";
import { createDexieImportedRecordRepository } from "./dexie-imported-record-repository";
import { createDexieIntegrationPolicyRepository } from "./dexie-integration-policy-repository";
import { createDexieLabRepository } from "./dexie-lab-repository";
import { createDexieMatchedSessionsReadModel } from "./dexie-matched-sessions-read-model";
import { createDexieProfileRepository } from "./dexie-profile-repository";
import { createDexieRouteRepository } from "./dexie-route-repository";
import { createDexieSessionMatchRepository } from "./dexie-session-match-repository";
import { createDexieSyncStateRepository } from "./dexie-sync-state-repository";
import { createDexieTemplateRepository } from "./dexie-template-repository";
import { createDexieTombstoneRepository } from "./dexie-tombstone-repository";
import { createDexieTraceRepository } from "./dexie-trace-repository";
import { createTransactionRunner } from "./dexie-transaction-runner";
import { createDexieUsageEventRepository } from "./dexie-usage-event-repository";
import { createDexieUserPreferencesRepository } from "./dexie-user-preferences-repository";
import { createDexieWorkoutRepository } from "./dexie-workout-repository";

export function createDexiePersistence(
  database: KaiordDatabase = defaultDb
): PersistencePort {
  return {
    workouts: createDexieWorkoutRepository(database),
    templates: createDexieTemplateRepository(database),
    profiles: createDexieProfileRepository(database),
    aiProviders: createDexieAiProviderRepository(database),
    syncState: createDexieSyncStateRepository(database),
    usageEvents: createDexieUsageEventRepository(database),
    traces: createDexieTraceRepository(database),
    coaching: createDexieCoachingRepository(database),
    coachingSyncState: createDexieCoachingSyncStateRepository(database),
    coachingDayNotes: createDexieCoachingDayNotesRepository(database),
    athleteNotes: createDexieAthleteNoteRepository(database),
    routes: createDexieRouteRepository(database),
    connections: createDexieConnectionRepository(database),
    integrationPolicy: createDexieIntegrationPolicyRepository(database),
    sessionMatch: createDexieSessionMatchRepository(database),
    matchedSessionsReadModel: createDexieMatchedSessionsReadModel(database),
    autoMatchDismissal: createDexieAutoMatchDismissalRepository(database),
    userPreferences: createDexieUserPreferencesRepository(database),
    capabilityDecisions: createDexieCapabilityDecisionRepository(database),
    healthCleanup: createDexieHealthCleanupRepository(database),
    activities: createDexieActivityRepository(database),
    importedRecords: createDexieImportedRecordRepository(database),
    dataTypeSourcePolicy: createDexieDataTypeSourcePolicyRepository(database),
    ...createDexieHealthRecordRepositories(database),
    ...createDexieEnergyBalanceRepositories(database),
    chatMessages: createDexieChatMessageRepository(database),
    chatConversations: createDexieChatConversationRepository(database),
    aiModelBindings: createDexieAiModelBindingRepository(database),
    tombstones: createDexieTombstoneRepository(database),
    labs: createDexieLabRepository(database),
    transaction: createTransactionRunner(database),
  };
}
