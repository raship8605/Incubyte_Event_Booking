from django.test import TestCase

# Create your tests here.
from django.test import TestCase
from django.contrib.auth.models import User
from rest_framework.test import APIClient


class UserRegistrationTest(TestCase):

    def setUp(self):
        self.client = APIClient()
        self.url = '/api/auth/register'

    def test_user_registration_success(self):

        data = {
            'username': 'rashi',
            'email': 'rashi@example.com',
            'password': 'StrongPass@123'
        }

        response = self.client.post(self.url, data)

        self.assertEqual(response.status_code, 201)
        self.assertTrue(
            User.objects.filter(username='rashi').exists()
        )

    def test_duplicate_username_not_allowed(self):

        User.objects.create_user(
            username='rashi',
            email='old@example.com',
            password='StrongPass@123'
        )

        data = {
            'username': 'rashi',
            'email': 'new@example.com',
            'password': 'StrongPass@123'
        }

        response = self.client.post(self.url, data)

        self.assertEqual(response.status_code, 400)

class UserLoginTest(TestCase):

    def setUp(self):
        self.client = APIClient()
        self.url = '/api/auth/login'

        User.objects.create_user(
            username='rashi',
            email='rashi@example.com',
            password='StrongPass@123'
        )

    def test_login_success(self):

        data = {
            'username': 'rashi',
            'password': 'StrongPass@123'
        }

        response = self.client.post(self.url, data)

        self.assertEqual(response.status_code, 200)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)

    def test_login_with_wrong_password(self):

        data = {
            'username': 'rashi',
            'password': 'WrongPassword123'
        }

        response = self.client.post(self.url, data)

        self.assertEqual(response.status_code, 401)