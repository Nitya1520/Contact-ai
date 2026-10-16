from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from apps.contacts.models import Contact

User = get_user_model()

class Command(BaseCommand):
    help = 'Seeds the database with high-fidelity Contact records linked to the demo user'

    def handle(self, *args, **options):
        self.stdout.write('Seeding contact directory...')
        
        # 1. Fetch or create demo user
        demo_email = 'demo@contactai.com'
        user, created = User.objects.get_or_create(
            email=demo_email,
            defaults={
                'full_name': 'John Doe',
                'avatar_url': 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80'
            }
        )
        if created:
            user.set_password('password123')
            user.save()
            self.stdout.write(self.style.SUCCESS(f"Created demo user: {demo_email} (password123)"))
        else:
            self.stdout.write(f"Linked seed contacts to existing user: {demo_email}")

        # 2. Clear existing contacts to prevent duplicates
        Contact.objects.filter(user=user).delete()

        # 3. Seed contact list
        seed_data = [
            {
                'name': 'Raj Patel',
                'phone_number': '+91 98765 43210',
                'email': 'raj.patel@infosys.com',
                'designation': 'Software Engineer',
                'company': 'Infosys',
                'notes': 'Key developer for cloud migration. Handles payroll integrations. Prefers email.',
                'tags': ['Developer', 'Client'],
                'is_favorite': True,
                'avatarUrl': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80'
            },
            {
                'name': 'Sarah Jenkins',
                'phone_number': '+1 (555) 234-5678',
                'email': 'sjenkins@google.com',
                'designation': 'Product Manager',
                'company': 'Google',
                'notes': 'Met at TechCrunch. Handles search APIs integrations. Vendor manager.',
                'tags': ['Manager', 'Vendor'],
                'is_favorite': True,
                'avatarUrl': 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80'
            },
            {
                'name': 'Michael Chang',
                'phone_number': '+1 (555) 345-6789',
                'email': 'mchang@meta.com',
                'designation': 'Data Scientist',
                'company': 'Meta',
                'notes': 'AI consultant. Working on PyTorch LLM training optimizations.',
                'tags': ['Developer', 'Lead'],
                'is_favorite': False,
                'avatarUrl': 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80'
            },
            {
                'name': 'Priya Sharma',
                'phone_number': '+91 91234 56789',
                'email': 'priya.sharma@infosys.com',
                'designation': 'HR Manager',
                'company': 'Infosys',
                'notes': 'Manages global campus recruitment and hiring strategies.',
                'tags': ['Manager', 'Client'],
                'is_favorite': False,
                'avatarUrl': 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80'
            },
            {
                'name': 'Emily Rodriguez',
                'phone_number': '+1 (555) 456-7890',
                'email': 'emily.r@apple.com',
                'designation': 'UX Designer',
                'company': 'Apple',
                'notes': 'Met at Figma schema event. Excellent visual systems expert.',
                'tags': ['Lead', 'Vendor'],
                'is_favorite': False,
                'avatarUrl': 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80'
            },
            {
                'name': 'David Kim',
                'phone_number': '+1 (555) 567-8901',
                'email': 'dkim@tcs.com',
                'designation': 'CTO',
                'company': 'TCS',
                'notes': 'Technology advisor. Exploring joint system architectures.',
                'tags': ['Manager', 'Client'],
                'is_favorite': True,
                'avatarUrl': 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80'
            },
            {
                'name': 'James Wilson',
                'phone_number': '+1 (555) 678-9012',
                'email': 'jwilson@microsoft.com',
                'designation': 'VP of Engineering',
                'company': 'Microsoft',
                'notes': 'Handles developer tooling and system integrations. Great vendor partner.',
                'tags': ['Manager', 'Vendor'],
                'is_favorite': False,
                'avatarUrl': 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80'
            },
            {
                'name': 'Lisa Geller',
                'phone_number': '+1 (555) 789-0123',
                'email': 'lgeller@netflix.com',
                'designation': 'Developer',
                'company': 'Netflix',
                'notes': 'React specialist. Working on video streaming rendering modules.',
                'tags': ['Developer', 'Lead'],
                'is_favorite': False,
                'avatarUrl': 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80'
            }
        ]

        for item in seed_data:
            avatar_url = item.pop('avatarUrl')
            Contact.objects.create(
                user=user,
                **item
            )
            
        self.style.SUCCESS(f"Successfully seeded {len(seed_data)} high-fidelity contacts linked to {demo_email}!")
