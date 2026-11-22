from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from apps.users.models import User
from apps.contacts.models import Contact

class ContactManagementTests(APITestCase):
    def setUp(self):
        self.user_a = User.objects.create_user(
            email='user_a@example.com',
            password='Password123!',
            full_name='User A'
        )
        self.user_b = User.objects.create_user(
            email='user_b@example.com',
            password='Password123!',
            full_name='User B'
        )

        self.contact_a1 = Contact.objects.create(
            user=self.user_a,
            name='Alice Walker',
            email='alice@techcorp.com',
            company='TechCorp',
            designation='Engineering Director',
            tags=['Client', 'Manager'],
            notes='Key decision maker'
        )
        self.contact_a2 = Contact.objects.create(
            user=self.user_a,
            name='Bob Builder',
            email='bob@contractor.com',
            company='BuilderCo',
            designation='Lead Architect',
            tags=['Vendor'],
            notes='Hardware supplier'
        )
        self.contact_b1 = Contact.objects.create(
            user=self.user_b,
            name='Charlie Private',
            email='charlie@secret.com',
            company='SecretOrg',
            designation='Special Agent',
            tags=['Lead']
        )

    def test_list_contacts_user_isolation(self):
        """Ensure User A only sees their own contacts, not User B's"""
        self.client.force_authenticate(user=self.user_a)
        response = self.client.get('/api/contacts/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        results = response.data.get('results', response.data)
        names = [c['name'] for c in results]
        self.assertIn('Alice Walker', names)
        self.assertIn('Bob Builder', names)
        self.assertNotIn('Charlie Private', names)

    def test_create_contact_auto_assigns_user(self):
        """Ensure contact creation automatically scopes to authenticated user"""
        self.client.force_authenticate(user=self.user_a)
        payload = {
            'name': 'David Miller',
            'email': 'david@innovate.com',
            'phone_number': '+1 (555) 019-2834',
            'company': 'Innovate LLC',
            'designation': 'Product Lead',
            'tags': ['Lead']
        }
        response = self.client.post('/api/contacts/', payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        created = Contact.objects.get(id=response.data['id'])
        self.assertEqual(created.user, self.user_a)

    def test_search_contacts_by_keyword(self):
        """Test substring search matches company, name, or designation"""
        self.client.force_authenticate(user=self.user_a)
        response = self.client.get('/api/contacts/?search=TechCorp')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        results = response.data.get('results', response.data)
        self.assertEqual(len(results), 1)
        self.assertEqual(results[0]['name'], 'Alice Walker')

    def test_filter_contacts_by_tag(self):
        """Test cross-database JSON tag filtering"""
        self.client.force_authenticate(user=self.user_a)
        response = self.client.get('/api/contacts/?tag=Vendor')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        results = response.data.get('results', response.data)
        self.assertEqual(len(results), 1)
        self.assertEqual(results[0]['name'], 'Bob Builder')

    def test_update_contact_details(self):
        """Test partial update of contact attributes"""
        self.client.force_authenticate(user=self.user_a)
        response = self.client.patch(f'/api/contacts/{self.contact_a1.id}/', {
            'designation': 'VP of Engineering'
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.contact_a1.refresh_from_db()
        self.assertEqual(self.contact_a1.designation, 'VP of Engineering')

    def test_delete_contact(self):
        """Test contact deletion"""
        self.client.force_authenticate(user=self.user_a)
        response = self.client.delete(f'/api/contacts/{self.contact_a2.id}/')
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Contact.objects.filter(id=self.contact_a2.id).exists())

    def test_cannot_access_other_user_contact(self):
        """User A should get 404 when trying to access User B's contact directly"""
        self.client.force_authenticate(user=self.user_a)
        response = self.client.get(f'/api/contacts/{self.contact_b1.id}/')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_contacts_insights_endpoint(self):
        """Test demographic aggregation insights endpoint supports GET & POST"""
        self.client.force_authenticate(user=self.user_a)
        get_res = self.client.get('/api/contacts/insights/')
        self.assertEqual(get_res.status_code, status.HTTP_200_OK)
        self.assertIn('aggregates', get_res.data)
        self.assertEqual(get_res.data['aggregates']['total_contacts'], 2)

        post_res = self.client.post('/api/contacts/insights/')
        self.assertEqual(post_res.status_code, status.HTTP_200_OK)
        self.assertIn('summary', post_res.data)
