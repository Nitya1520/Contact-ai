import csv
import io
from django.db import models, transaction
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Contact
from .serializers import ContactSerializer

class ContactViewSet(viewsets.ModelViewSet):
    serializer_class = ContactSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        queryset = Contact.objects.filter(user=user)
        
        # Search query params
        search = self.request.query_params.get('search', None)
        if search:
            queryset = queryset.filter(
                models.Q(name__icontains=search) |
                models.Q(phone_number__icontains=search) |
                models.Q(email__icontains=search) |
                models.Q(designation__icontains=search) |
                models.Q(company__icontains=search) |
                models.Q(notes__icontains=search) |
                models.Q(tags__icontains=search)  # searches inside tags text representation
            )

        # Filters parameters
        designation = self.request.query_params.get('designation', None)
        if designation:
            queryset = queryset.filter(designation__iexact=designation)
            
        company = self.request.query_params.get('company', None)
        if company:
            queryset = queryset.filter(company__iexact=company)

        is_favorite = self.request.query_params.get('is_favorite', None)
        if is_favorite is not None:
            is_favorite_bool = is_favorite.lower() in ['true', '1']
            queryset = queryset.filter(is_favorite=is_favorite_bool)

        tag = self.request.query_params.get('tag', None)
        if tag:
            # Query in JSONField list of tags (cross-database compatible)
            queryset = queryset.filter(tags__icontains=tag)

        # Sorting parameters
        ordering = self.request.query_params.get('ordering', None)
        if ordering:
            allowed = ['name', '-name', 'company', '-company', 'designation', '-designation', 'created_at', '-created_at', 'is_favorite', '-is_favorite']
            if ordering in allowed:
                queryset = queryset.order_by(ordering)
        else:
            # Default sorting
            queryset = queryset.order_by('-created_at')
            
        return queryset

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=False, methods=['get', 'post'], url_path='insights')
    def get_insights(self, request):
        contacts = self.get_queryset()
        
        # Calculate structured aggregates
        total_contacts = contacts.count()
        favorite_count = contacts.filter(is_favorite=True).count()
        
        # Job designations counts
        designations = list(contacts.values('designation').annotate(count=models.Count('designation')).order_by('-count')[:5])
        total_managers = contacts.filter(designation__icontains='manager').count()
        total_developers = contacts.filter(
            models.Q(designation__icontains='developer') | 
            models.Q(designation__icontains='engineer')
        ).count()
        
        # Company representation counts
        companies = list(contacts.values('company').annotate(count=models.Count('company')).order_by('-count')[:5])
        
        # Tag distribution
        tags_dist = {}
        for c in contacts:
            for t in c.tags:
                tags_dist[t] = tags_dist.get(t, 0) + 1
        sorted_tags = sorted(tags_dist.items(), key=lambda x: x[1], reverse=True)[:5]

        # Call Gemini to get human-readable insights
        try:
            from apps.ai_assistant.services import GeminiService
            
            # Format text dashboard snapshot for Gemini context
            snapshot = (
                f"SaaS Database Insights Context:\n"
                f"- Total Connections: {total_contacts}\n"
                f"- Starred Favorites: {favorite_count}\n"
                f"- Total Managers: {total_managers}\n"
                f"- Total Developers/Engineers: {total_developers}\n"
                f"- Top Companies: {', '.join([f'{x.get('company') or 'Private'} ({x.get('count')})' for x in companies])}\n"
                f"- Top Job Designations: {', '.join([f'{x.get('designation') or 'Other'} ({x.get('count')})' for x in designations])}\n"
                f"- Top Contact Tags: {', '.join([f'{k} ({v})' for k, v in sorted_tags])}\n"
            )
            
            summary = GeminiService.generate_contacts_insights(snapshot)
        except Exception as e:
            summary = f"Gemini insights generation temporarily unavailable: {str(e)}"

        return Response({
            "aggregates": {
                "total_contacts": total_contacts,
                "favorite_count": favorite_count,
                "total_managers": total_managers,
                "total_developers": total_developers,
                "company_distribution": companies,
                "designation_distribution": designations,
                "tags_distribution": sorted_tags,
            },
            "summary": summary
        }, status=status.HTTP_200_OK)

    @action(detail=False, methods=['post'], url_path='import-csv')
    def import_csv(self, request):
        csv_file = request.FILES.get('file')
        if not csv_file:
            return Response({"error": "No file uploaded."}, status=status.HTTP_400_BAD_REQUEST)
        
        if not csv_file.name.endswith('.csv'):
            return Response({"error": "File is not a CSV."}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            file_data = csv_file.read()
            try:
                data_set = file_data.decode('utf-8-sig')
            except UnicodeDecodeError:
                data_set = file_data.decode('latin-1')
        except Exception as e:
            return Response({"error": f"Failed to decode file: {str(e)}"}, status=status.HTTP_400_BAD_REQUEST)
            
        io_string = io.StringIO(data_set)
        reader = csv.reader(io_string, delimiter=',')
        
        try:
            headers = next(reader)
        except StopIteration:
            return Response({"error": "CSV file is empty."}, status=status.HTTP_400_BAD_REQUEST)
            
        headers = [h.strip().lower() for h in headers]
        
        # Synonyms dictionary for mapping columns
        mapping = {}
        for idx, h in enumerate(headers):
            if h in ['name', 'full name', 'fullname']:
                mapping['name'] = idx
            elif h in ['phone', 'phone number', 'phonenumber', 'phone_number', 'mobile', 'cell']:
                mapping['phone_number'] = idx
            elif h in ['email', 'email address', 'email_address']:
                mapping['email'] = idx
            elif h in ['designation', 'role', 'job title', 'jobtitle', 'title', 'position']:
                mapping['designation'] = idx
            elif h in ['company', 'organization', 'company name', 'companyname']:
                mapping['company'] = idx
            elif h in ['notes', 'description', 'about']:
                mapping['notes'] = idx
            elif h in ['tags', 'tag']:
                mapping['tags'] = idx
            elif h in ['favorite', 'is_favorite', 'is favorite', 'starred', 'star']:
                mapping['is_favorite'] = idx

        if 'name' not in mapping:
            return Response({"error": "CSV must contain a 'Name' column."}, status=status.HTTP_400_BAD_REQUEST)
        if 'phone_number' not in mapping:
            return Response({"error": "CSV must contain a 'Phone' or 'Phone Number' column."}, status=status.HTTP_400_BAD_REQUEST)

        success_count = 0
        skipped_count = 0
        invalid_rows = []
        user = request.user
        
        # Cache existing contacts to prevent duplicate database checks
        existing_contacts = Contact.objects.filter(user=user)
        existing_combos = set()
        for c in existing_contacts:
            email_lower = c.email.lower() if c.email else ""
            phone_clean = c.phone_number.replace(' ', '').replace('-', '').replace('+', '').replace('(', '').replace(')', '')
            existing_combos.add((c.name.lower().strip(), email_lower, phone_clean))

        row_num = 1
        for row in reader:
            row_num += 1
            if not row or all(cell.strip() == "" for cell in row):
                continue
            
            # Pad row if columns are missing
            while len(row) < len(headers):
                row.append("")
                
            name = row[mapping['name']].strip()
            phone = row[mapping['phone_number']].strip()
            email = row[mapping['email']].strip() if 'email' in mapping else ""
            designation = row[mapping['designation']].strip() if 'designation' in mapping else ""
            company = row[mapping['company']].strip() if 'company' in mapping else ""
            notes = row[mapping['notes']].strip() if 'notes' in mapping else ""
            tags_str = row[mapping['tags']].strip() if 'tags' in mapping else ""
            fav_str = row[mapping['is_favorite']].strip().lower() if 'is_favorite' in mapping else ""
            
            errors = []
            if not name:
                errors.append("Name is required.")
            if not phone:
                errors.append("Phone number is required.")
            
            phone_clean = phone.replace(' ', '').replace('-', '').replace('+', '').replace('(', '').replace(')', '')
            if phone and not phone_clean.isdigit():
                errors.append("Phone number must contain only numbers and formatting characters.")
                
            if email:
                from django.core.validators import validate_email
                from django.core.exceptions import ValidationError
                try:
                    validate_email(email)
                except ValidationError:
                    errors.append("Invalid email address format.")
                    
            if errors:
                invalid_rows.append({
                    "row": row_num,
                    "name": name or f"Row {row_num}",
                    "errors": errors
                })
                continue
                
            email_lower = email.lower() if email else ""
            combo = (name.lower(), email_lower, phone_clean)
            
            if combo in existing_combos:
                skipped_count += 1
                continue
                
            tags = []
            if tags_str:
                tags = [t.strip() for t in tags_str.split(',') if t.strip()]
                
            is_favorite = fav_str in ['true', '1', 'yes', 'y']
            
            try:
                Contact.objects.create(
                    user=user,
                    name=name,
                    phone_number=phone,
                    email=email or None,
                    designation=designation or None,
                    company=company or None,
                    notes=notes or None,
                    tags=tags,
                    is_favorite=is_favorite
                )
                success_count += 1
                existing_combos.add(combo)
            except Exception as e:
                invalid_rows.append({
                    "row": row_num,
                    "name": name,
                    "errors": [f"Database error: {str(e)}"]
                })

        return Response({
            "imported": success_count,
            "skipped": skipped_count,
            "failed": len(invalid_rows),
            "errors": invalid_rows
        }, status=status.HTTP_200_OK)
