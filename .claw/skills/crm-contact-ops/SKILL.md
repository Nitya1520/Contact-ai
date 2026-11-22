---
name: crm-contact-ops
description: Operations and workflows for managing contacts, tags, search queries, and CRM insights in ContactAI.
---

# CRM Contact Operations Skill

Use this skill when developing, querying, or troubleshooting contact records, filtering logic, tags, or database queries.

## Data Model Reference (`apps.contacts.models.Contact`)

| Field | Type | Description |
|---|---|---|
| `user` | ForeignKey(`users.User`) | Owner of the contact (enforces multi-tenant isolation) |
| `name` | CharField(255) | Full name of the contact |
| `email` | EmailField | Contact email address |
| `phone_number` | CharField(20) | Phone number string |
| `company` | CharField(255) | Employer / Organization |
| `designation` | CharField(255) | Job title / Role (e.g., Manager, Lead Developer) |
| `tags` | JSONField (list) | Allowed tags: `Client`, `Lead`, `Vendor`, `Family`, `Developer`, `Manager` |
| `notes` | TextField | Free-form notes / context |
| `created_at` | DateTimeField | Timestamp of creation |
| `updated_at` | DateTimeField | Timestamp of last edit |

## Key Query Patterns

### Filtering Contacts
In `apps/contacts/views.py:ContactViewSet`, filtering supports:
- `search`: Full text substring search across `name`, `email`, `company`, `designation`, `notes`.
- `tag`: Filter where `tags__contains=tag`.
- `company`: Substring match on `company__icontains`.
- `designation`: Substring match on `designation__icontains`.

### Insights Aggregation
The dashboard snapshot aggregates:
1. Total contacts count.
2. Tag distribution counts.
3. Top companies by contact count.
4. Top job designations.
This snapshot text is then delivered to `GeminiService.generate_contacts_insights` for human-readable bullet points.
