# RepeatGuard: Problem Analysis, Proposed Solution & Real-World Implementation Roadmap

**Technical and security review**  
*Hackathon prototype assessment and production-readiness recommendations*  
Version 1.0 · December 2026

---

## 1. Executive Summary

RepeatGuard is a Grievance Root-Cause Intelligence and Repeat-Complaint Prevention platform designed to identify recurring public-service complaints, highlight potentially related operational issues, and support preventive decision-making.

Traditional grievance workflows often focus on registering, assigning, and closing individual tickets. RepeatGuard aims to connect related complaints across locations, departments, and time periods so officials can investigate recurring service failures rather than repeatedly treating isolated symptoms.

The current application is a hackathon prototype using synthetic demonstration data. Real-world deployment would require security controls, verified data integrations, privacy safeguards, operational workflows, model validation, and accountable human oversight.

This report distinguishes the prototype's demonstrated capabilities from future capabilities that must be built and validated.

## 2. Problem Statement and Proposed Solutions

### 2.1 Repeated Complaints
Citizens may report the same unresolved issue multiple times.

**Proposed solution:** Compare new submissions with historical records using text similarity and context such as ward, department, and asset references. Surface potentially recurring complaints for investigation.

### 2.2 Lack of Root-Cause Visibility
Conventional ticketing systems may close individual cases without identifying shared causes.

**Proposed solution:** Group potentially related complaints and present probable causes with supporting evidence for human review.

### 2.3 Limited Historical Analysis
Manual review of large complaint datasets is time-consuming.

**Proposed solution:** Surface recurring trends across departments, locations, and time periods.

### 2.4 Reactive Service Delivery
Authorities may act only after complaints arrive.

**Proposed solution:** Help officials consider preventive actions and monitor whether recurrence changes.

### 2.5 Limited Traceability
Changes and verification actions need an accountable record.

**Proposed solution:** Strengthen the prototype's basic audit-event and SHA-256 fingerprint mechanisms with authenticated, access-controlled audit logging.

## 3. Proposed System and Modules

| Module | Purpose |
|---|---|
| Overview Dashboard | Displays grievance activity and recurring patterns |
| Repeat Radar | Identifies potentially similar or repeated complaints |
| Root Causes | Groups recurring complaints and presents probable explanations |
| Prevention | Supports review of preventive actions and scenario projections |
| Citizen Intake | Provides a structured complaint submission interface |
| Grievance Queue | Supports searching, filtering, and reviewing complaints |
| Audit & Verify | Displays audit events and record-integrity checks |

**Core workflow:** Complaint submission → text/context analysis → similarity matching → recurring-pattern grouping → probable-cause presentation → human investigation → corrective/preventive action → audit trail.

## 4. Current Prototype: Scope and Limitations

The current repository demonstrates synthetic sample records, text normalization and similarity-based matching, contextual repeat scoring, recurring-pattern clustering, rule-based probable root-cause suggestions, prevention scenario projections, CSV import, demo reset, and SHA-256 fingerprints.

| Area | Current limitation | Required improvement |
|---|---|---|
| Data | Synthetic demonstration records | Integrate verified, approved operational data |
| Repeat detection | Heuristic similarity scoring | Validate against manually labelled complaint pairs |
| Root-cause analysis | Keyword/rule-based suggestions | Validate methods with domain experts and evidence |
| Prevention | Demonstration assumptions | Measure actual intervention outcomes |
| Access control | No login or role-based access system | Add identity management and server-side authorization |
| API security | Sensitive actions lack user-level authorization | Protect every sensitive operation |
| Validation | Limited server-side validation | Enforce strict schema and business rules |
| Audit | Basic event and fingerprint mechanisms | Build access-controlled, tamper-evident audit logging |

Similarity scores and probable causes must be treated as decision-support signals, not confirmed findings or automatic decisions.

## 5. Security Requirements for Real-World Deployment

### 5.1 Authentication and Role-Based Access Control

Introduce secure authentication for government employees and administrators. Suggested roles include:

- **Citizen:** Submit grievances and view permitted complaint updates.
- **Field Officer:** Access assigned complaints and update investigation progress.
- **Department Officer:** Review departmental grievances and manage operational actions.
- **Administrator:** Manage users, departments, permissions, and system configuration.
- **Auditor:** Access authorized audit records and verification reports.

Citizens may submit grievances through a controlled public interface, while all privileged operations must be authorized on the server.

### 5.2 API Security

- Authenticate protected API requests and enforce server-side role/permission checks for every sensitive action.
- Validate request schemas, field types, lengths, and allowed values.
- Apply rate limiting, request-size limits, and abuse detection.
- Protect authenticated browser requests against CSRF where applicable.
- Use safe error handling without exposing internal database details.
- Monitor suspicious requests and unusual activity.

### 5.3 Database Security

- Apply least-privilege database roles and restrict direct public access.
- Use Row-Level Security where appropriate and review every policy.
- Encrypt database connections and protect credentials in server-side secret storage.
- Separate development, staging, and production environments.
- Maintain automated backups and regularly test restoration.
- Never expose database credentials or service-role keys in frontend code.

### 5.4 Privacy and Sensitive Data

- Collect only personal information required for a defined purpose.
- Encrypt sensitive information in transit and at rest.
- Separate identity data from analytical complaint records where feasible.
- Define retention, deletion, notice, and breach-response procedures.
- Restrict access to personal information and log sensitive-data access.

> **Important:** Hashing a citizen identifier does not automatically make it anonymous. If it can be linked back to an individual, it must still be treated as sensitive information.

### 5.5 Audit Trail and Record Integrity

A SHA-256 hash can help detect changes when compared against a trusted reference, but a hash alone does not make an audit history immutable. Production audit records should be server-generated, timestamped, attributable to authenticated actors, access-controlled, retained securely, and protected against unauthorized modification. Consider hash-linked events or another independently verifiable integrity mechanism.

### 5.6 Public Submission Protection

- Rate limiting and abuse detection for public forms.
- CAPTCHA or equivalent challenge when appropriate.
- Input validation, sanitization, and duplicate-submission checks.
- Strict file-type and size validation plus malware scanning for attachments.

## 6. Additional Capabilities for Operational Deployment

### Government Identity and Organizational Integration
Integrate an approved employee identity provider and verified ward, zone, department, infrastructure, asset, and existing grievance-system registries. Follow the relevant authority's identity and data-sharing requirements.

### Notifications and Escalation
Provide controlled notifications for assignments, recurring issues, overdue investigations, escalations, and preventive-action deadlines through approved email, SMS, or government communication channels.

### Geographic Intelligence
Consider PostGIS and mapping tools for ward-level heatmaps, location-based complaint clusters, asset-level recurrence, and geographic service trends. Location collection and display must follow privacy and operational rules.

### Analytics and Human Feedback
Track repeat complaint rate, average resolution time, reopening rate, department/ward trends, preventive-action completion, and recurrence after intervention. Let authorized officials confirm or reject suggested matches, correct probable causes, and record investigation findings.

## 7. Code-Level Findings from the Current Repository

### Priority 1 — Protect Destructive Replacement
The API includes a replace operation that deletes existing grievance rows before inserting a supplied dataset. Do not expose this operation publicly. Restrict it to authorized administrators, require explicit confirmation, and disable it in production unless a controlled administrative workflow requires it.

### Priority 2 — Correct Audit Event Handling
The API uses the audit action for both reading and writing. The read condition is checked before the POST insertion condition, making the intended insertion branch unreachable. The frontend also sends an entry object while the API expects event fields at the top level. Align the request contract and add automated tests.

### Priority 3 — Do Not Hide Failed Writes
The apiRequestSafe helper catches errors and returns null. This can conceal failed persistence. Distinguish successful database writes, local fallback, and failed operations; show accurate status to users.

### Priority 4 — Validate CSV Imports
Add file-size and row-count limits, header/schema validation, field-length and date checks, allowed department/ward validation, duplicate-ID checks, preview/confirmation, and transactional rollback.

### Priority 5 — Separate Demo Initialization from Production
The database-loading flow can seed synthetic records when the database is empty. Disable automatic demo-data insertion in production and separate demo reset from production data operations.

## 8. Recommended Technology Additions

| Requirement | Suggested option |
|---|---|
| Authentication | Supabase Auth or an approved government identity provider |
| Authorization | Server-side RBAC and permission checks |
| Request validation | Zod or equivalent schema validation |
| Database security | PostgreSQL roles, constraints, and Row-Level Security |
| Rate limiting | Redis-backed limiter or managed API protection |
| Monitoring | Sentry or equivalent error monitoring |
| Security testing | OWASP ZAP and dependency vulnerability scanning |
| Automated testing | Vitest and Playwright |
| Geospatial analysis | PostGIS and a mapping library |
| Notifications | Approved SMS, email, or government messaging gateway |
| File security | File validation, size limits, and malware scanning |

Technology selection must account for government procurement rules, hosting restrictions, infrastructure policies, support requirements, and total cost of ownership.

## 9. Suggested Implementation Roadmap

### Phase 1 — Prototype Stabilization
Fix audit-event handling, improve database error reporting, validate CSV uploads, separate demo operations from production, add core automated tests, and document architecture.

### Phase 2 — Security Foundation
Implement authentication and RBAC, protect sensitive APIs, add validation and rate limiting, strengthen database permissions, secure audit logging, and establish backup/recovery.

### Phase 3 — Operational Integration
Connect approved grievance datasets and administrative registries, add officer assignments, notifications, escalation, geographic analytics, and privacy/retention policies.

### Phase 4 — Intelligence Validation
Create manually reviewed labelled datasets; measure precision, recall, and F1; assess false positives/negatives; validate root-cause suggestions with domain experts; compare prevention projections with real outcomes.

### Phase 5 — Controlled Pilot
Pilot with one department or administrative area, train officials, monitor security and performance, collect citizen/officer feedback, and evaluate impact before expansion.

## 10. Expected Impact and Measurement

With reliable data, appropriate security, validated analytical methods, and human oversight, RepeatGuard could help authorities identify recurring failures earlier, reduce repeated manual handling, improve departmental visibility, support evidence-based investigations, prioritize preventive maintenance, and strengthen accountability.

These are intended benefits, not measured results of the current prototype. A controlled pilot should establish baselines and evaluate actual outcomes using clearly defined metrics.

## 11. Conclusion

RepeatGuard proposes a shift from complaint closure to recurring-problem prevention. Rather than treating each grievance as an isolated ticket, it aims to connect historical evidence, identify recurring patterns, support root-cause investigation, and encourage preventive action.

The hackathon prototype demonstrates the concept and core workflow. Real-world implementation requires more than adding a login page or connecting a database: it requires secure access controls, verified data, reliable backend operations, privacy safeguards, transparent analytical methods, and accountable human decision-making.

**Long-term objective:** Help public authorities move from reactive grievance handling towards evidence-driven and preventive public-service management.

---

<div align="center">

**RepeatGuard — Find the pattern. Understand the cause. Prevent the repeat.**

</div>
