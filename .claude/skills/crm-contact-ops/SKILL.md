---
name: crm-contact-ops
description: Operations, schema models, filtering patterns, vCard export, and multi-tenant isolation for ContactAI contacts.
---

# CRM Contact Operations Skill

Use this skill when developing, querying, or troubleshooting contact records, filtering logic, tags, or database queries in ContactAI.

## Data Model Reference (`apps.contacts.models.Contact`)

| Field | Type | Description |
|---|---|---|
| `user` | ForeignKey(`users.User`) | Owner of the contact (guarantees strict multi-tenant isolation) |
| `name` | CharField(255) | Full name of the contact |
| `email` | EmailField | Contact email address (validated format) |
| `phone_number` | CharField(20) | Phone number string |
| `company` | CharField(255) | Employer / Organization name |
| `designation` | CharField(255) | Job title / Role (e.g., Senior Lead, Manager) |
| `tags` | JSONField (list) | Array of tag strings: `["VIP", "Client", "Lead", "Engineering", "Partner"]` |
| `notes` | TextField | Private meeting context and notes |
| `created_at` | DateTimeField | Timestamp of creation |
| `updated_at` | DateTimeField | Timestamp of last modification |

## Critical Query & Multi-Tenancy Rules

1. **User Isolation:** All operations in views and tests must be filtered by `request.user`:
   ```python
   contacts = Contact.objects.filter(user=request.user)
   ```
2. **Cross-Database Tag Matching:**
   SQLite does not support Postgres `tags__contains`. Always use case-insensitive string containment:
   ```python
   # Correct (cross-db compatible on SQLite3 and PostgreSQL):
   queryset = queryset.filter(tags__icontains=tag)
   ```
3. **Full-Text Multi-Field Search:**
   ```python
   queryset = queryset.filter(
       Q(name__icontains=search) |
       Q(email__icontains=search) |
       Q(company__icontains=search) |
       Q(designation__icontains=search) |
       Q(notes__icontains=search)
   )
   ```

## Exporting Formats

- **vCard 3.0 (`.vcf`):** Generated in `ContactDetailsPage.jsx` via MIME `text/vcard` containing `FN`, `EMAIL`, `TEL`, `ORG`, `TITLE`, and `NOTE`. Imports directly into Apple Contacts, Outlook, and Google Contacts.
- **CSV:** Client-side CSV generator in `ContactsListPage.jsx` enabling tabular data backup.
