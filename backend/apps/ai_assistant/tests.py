from rest_framework import status
from rest_framework.test import APITestCase
from apps.users.models import User
from apps.contacts.models import Contact
from apps.ai_assistant.models import ChatSession, ChatMessage
from apps.ai_assistant.services import GeminiService

class AIAssistantTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email='ai_tester@example.com',
            password='Password123!',
            full_name='AI Tester'
        )
        self.manager_contact = Contact.objects.create(
            user=self.user,
            name='Sarah Connor',
            company='Cyberdyne',
            designation='Operations Manager',
            tags=['Manager', 'Lead']
        )
        self.dev_contact = Contact.objects.create(
            user=self.user,
            name='John Connor',
            company='Resistance',
            designation='Senior Developer',
            tags=['Developer']
        )

    def test_mock_nlp_parser_manager_intent(self):
        """Test local mock parser correctly extracts designation filter"""
        result = GeminiService._mock_nlp_parser("Show all managers", user=self.user)
        self.assertEqual(result['intent'], 'search_contacts')
        self.assertEqual(result['filters'].get('designation'), 'manager')

    def test_mock_nlp_parser_developer_intent(self):
        """Test local mock parser extracts developer designation"""
        result = GeminiService._mock_nlp_parser("Find developers", user=self.user)
        self.assertEqual(result['intent'], 'search_contacts')
        self.assertEqual(result['filters'].get('designation'), 'developer')

    def test_mock_nlp_parser_tag_intent(self):
        """Test local mock parser extracts tags like Lead or Vendor"""
        result = GeminiService._mock_nlp_parser("Show all leads", user=self.user)
        self.assertEqual(result['intent'], 'search_contacts')
        self.assertEqual(result['filters'].get('tag'), 'Lead')

    def test_ai_chat_endpoint_search_query(self):
        """Test sending message to /api/chat/ returns matching contacts"""
        self.client.force_authenticate(user=self.user)
        response = self.client.post('/api/chat/', {
            'message': 'Show all managers'
        }, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('session_id', response.data)
        self.assertIn('message', response.data)
        self.assertIn('contacts', response.data)
        
        contacts = response.data['contacts']
        self.assertTrue(any(c['name'] == 'Sarah Connor' for c in contacts))
        self.assertFalse(any(c['name'] == 'John Connor' for c in contacts))

    def test_ai_chat_creates_persistent_session(self):
        """Test chat interactions automatically persist sessions and messages"""
        self.client.force_authenticate(user=self.user)
        response = self.client.post('/api/chat/', {
            'message': 'Hello assistant'
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        session_id = response.data['session_id']
        
        session = ChatSession.objects.filter(id=session_id, user=self.user).first()
        self.assertIsNotNone(session)
        messages = ChatMessage.objects.filter(session=session)
        # Should have at least user message and AI response
        self.assertGreaterEqual(messages.count(), 2)

    def test_chat_sessions_list_and_delete(self):
        """Test listing and deleting chat sessions"""
        self.client.force_authenticate(user=self.user)
        session = ChatSession.objects.create(user=self.user, title='Test Session')
        
        list_res = self.client.get('/api/chat/sessions/')
        self.assertEqual(list_res.status_code, status.HTTP_200_OK)
        results = list_res.data.get('results', list_res.data) if isinstance(list_res.data, dict) else list_res.data
        self.assertTrue(any(s['id'] == session.id for s in results))

        del_res = self.client.delete(f'/api/chat/sessions/{session.id}/')
        self.assertEqual(del_res.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(ChatSession.objects.filter(id=session.id).exists())
