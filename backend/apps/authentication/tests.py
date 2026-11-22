from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from apps.users.models import User

class AuthenticationTests(APITestCase):
    def setUp(self):
        self.register_url = reverse('auth_register')
        self.login_url = reverse('token_obtain_pair')
        self.refresh_url = reverse('token_refresh')
        self.logout_url = reverse('auth_logout')
        self.profile_url = reverse('auth_profile')
        
        self.user_data = {
            'full_name': 'Test User',
            'email': 'testuser@example.com',
            'password': 'SecurePassword123!',
            'confirm_password': 'SecurePassword123!'
        }
        self.existing_user = User.objects.create_user(
            email='existing@example.com',
            password='Password123!',
            full_name='Existing User'
        )

    def test_user_registration_success(self):
        """Test successful registration with token issuance"""
        response = self.client.post(self.register_url, self.user_data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)
        self.assertEqual(response.data['user']['email'], self.user_data['email'])

    def test_user_registration_duplicate_email(self):
        """Test registration failure on duplicate email"""
        data = self.user_data.copy()
        data['email'] = 'existing@example.com'
        response = self.client.post(self.register_url, data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_user_registration_password_mismatch(self):
        """Test registration failure when passwords do not match"""
        data = self.user_data.copy()
        data['confirm_password'] = 'DifferentPassword123!'
        response = self.client.post(self.register_url, data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_user_login_success(self):
        """Test login returns access and refresh JWT tokens"""
        response = self.client.post(self.login_url, {
            'email': 'existing@example.com',
            'password': 'Password123!'
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)

    def test_user_login_invalid_credentials(self):
        """Test login fails with incorrect password"""
        response = self.client.post(self.login_url, {
            'email': 'existing@example.com',
            'password': 'WrongPassword!'
        })
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_profile_retrieval_authenticated(self):
        """Test retrieving profile with valid JWT Bearer header"""
        self.client.force_authenticate(user=self.existing_user)
        response = self.client.get(self.profile_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['email'], 'existing@example.com')

    def test_profile_retrieval_unauthenticated(self):
        """Test profile access is forbidden without auth"""
        response = self.client.get(self.profile_url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_token_refresh(self):
        """Test refreshing access token with valid refresh token"""
        login_res = self.client.post(self.login_url, {
            'email': 'existing@example.com',
            'password': 'Password123!'
        })
        refresh_token = login_res.data['refresh']
        response = self.client.post(self.refresh_url, {'refresh': refresh_token})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)

    def test_user_logout_blacklists_token(self):
        """Test logout successfully blacklists refresh token"""
        self.client.force_authenticate(user=self.existing_user)
        login_res = self.client.post(self.login_url, {
            'email': 'existing@example.com',
            'password': 'Password123!'
        })
        refresh_token = login_res.data['refresh']
        response = self.client.post(self.logout_url, {'refresh': refresh_token})
        self.assertEqual(response.status_code, status.HTTP_205_RESET_CONTENT)
