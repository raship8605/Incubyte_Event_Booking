
from django.contrib.auth.models import User
from django.test import TestCase
from django.utils import timezone
from datetime import timedelta
from rest_framework.test import APIClient
from events.models import Event
from decimal import Decimal
from django.db import IntegrityError
from django.db import transaction


# ==============================
# EVENT MODEL TESTS
# ==============================

class EventModelTest(TestCase):

    def test_event_creation(self):

        event = Event.objects.create(
            event_code="EVT001",
            name="Python Conference",
            venue="Pune",
            category="conference",
            date_time=timezone.now() + timedelta(days=10),
            ticket_price=Decimal("500.00"),
            available_seats=100
        )

        self.assertEqual(event.name, "Python Conference")
        self.assertEqual(event.available_seats, 100)

    def test_duplicate_event_code_not_allowed(self):

        Event.objects.create(
            event_code="EVT002",
            name="Python Workshop",
            venue="Pune",
            category="conference",
            date_time=timezone.now() + timedelta(days=10),
            ticket_price=Decimal("300.00"),
            available_seats=50
        )

        with self.assertRaises(IntegrityError):
            with transaction.atomic():

                Event.objects.create(
                    event_code="EVT002",
                    name="Django Workshop",
                    venue="Mumbai",
                    category="conference",
                    date_time=timezone.now() + timedelta(days=15),
                    ticket_price=Decimal("400.00"),
                    available_seats=60
                )


# ==============================
# EVENT LIST API TESTS
# ==============================

class EventListAPITest(TestCase):

    def setUp(self):
        self.client = APIClient()
        self.url = '/api/events/'

        Event.objects.create(
            event_code="EVT101",
            name="Python Conference",
            venue="Pune",
            category="conference",
            date_time=timezone.now() + timedelta(days=10),
            ticket_price=Decimal("500.00"),
            available_seats=100
        )

        Event.objects.create(
            event_code="EVT102",
            name="Old Music Event",
            venue="Mumbai",
            category="concert",
            date_time=timezone.now() - timedelta(days=5),
            ticket_price=Decimal("300.00"),
            available_seats=0
        )

    def test_only_upcoming_events_are_displayed(self):

        response = self.client.get(self.url)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)

        self.assertEqual(
            response.data[0]['name'],
            'Python Conference'
        )


# ==============================
# EVENT SEARCH API TESTS
# ==============================

class EventSearchAPITest(TestCase):

    def setUp(self):
        self.client = APIClient()

        # Corrected URL: trailing slash added
        self.url = '/api/events/search/'

        Event.objects.create(
            event_code="EVT201",
            name="Python Conference",
            venue="Pune",
            category="conference",
            date_time=timezone.now() + timedelta(days=10),
            ticket_price=Decimal("500.00"),
            available_seats=100
        )

        Event.objects.create(
            event_code="EVT202",
            name="Music Festival",
            venue="Mumbai",
            category="concert",
            date_time=timezone.now() + timedelta(days=20),
            ticket_price=Decimal("1000.00"),
            available_seats=200
        )

    def test_search_event_by_name(self):

        response = self.client.get(
            self.url,
            {'name': 'Python'}
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)

        self.assertEqual(
            response.data[0]['name'],
            'Python Conference'
        )

    def test_filter_events_by_category(self):

        response = self.client.get(
            self.url,
            {'category': 'concert'}
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)

        self.assertEqual(
            response.data[0]['name'],
            'Music Festival'
        )

    def test_filter_events_by_price_range(self):

        response = self.client.get(
            self.url,
            {
                'min_price': '400',
                'max_price': '600'
            }
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)

        self.assertEqual(
            response.data[0]['name'],
            'Python Conference'
        )

    def test_search_event_by_venue(self):

        response = self.client.get(
            self.url,
            {'venue': 'Pune'}
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)

        self.assertEqual(
            response.data[0]['name'],
            'Python Conference'
        )

    def test_filter_events_by_date_range(self):

        start_date = (
            timezone.now() + timedelta(days=5)
        ).date().isoformat()

        end_date = (
            timezone.now() + timedelta(days=15)
        ).date().isoformat()

        response = self.client.get(
            self.url,
            {
                'start_date': start_date,
                'end_date': end_date
            }
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)

        self.assertEqual(
            response.data[0]['name'],
            'Python Conference'
        )


# ==============================
# ADMIN EVENT CREATE TESTS
# ==============================

class AdminEventCreateTest(TestCase):

    def setUp(self):
        self.admin = User.objects.create_user(
            username='admin',
            password='admin12345',
            is_staff=True
        )

        self.client = APIClient()
        self.client.force_authenticate(user=self.admin)

    def test_admin_can_create_event(self):

        data = {
            'event_code': 'EVT101',
            'name': 'Python Conference',
            'venue': 'Pune',
            'category': 'conference',
            'date_time': (
                timezone.now() + timedelta(days=10)
            ).isoformat(),
            'ticket_price': '500.00',
            'available_seats': 100
        }

        response = self.client.post('/api/events/', data)

        self.assertEqual(response.status_code, 201)
        self.assertEqual(Event.objects.count(), 1)


# ==============================
# REGULAR USER CREATE TESTS
# ==============================

class RegularUserEventCreateTest(TestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username='normaluser',
            password='user12345'
        )

        self.client = APIClient()
        self.client.force_authenticate(user=self.user)

    def test_regular_user_cannot_create_event(self):

        data = {
            'event_code': 'EVT102',
            'name': 'Music Festival',
            'venue': 'Mumbai',
            'category': 'concert',
            'date_time': (
                timezone.now() + timedelta(days=15)
            ).isoformat(),
            'ticket_price': '1000.00',
            'available_seats': 200
        }

        response = self.client.post('/api/events/', data)

        self.assertEqual(response.status_code, 403)
        self.assertEqual(Event.objects.count(), 0)


# ==============================
# ADMIN EVENT UPDATE TESTS
# ==============================

class AdminEventUpdateTest(TestCase):

    def setUp(self):
        self.admin = User.objects.create_user(
            username='eventadmin',
            password='admin12345',
            is_staff=True
        )

        self.event = Event.objects.create(
            event_code='EVT201',
            name='Python Conference',
            venue='Pune',
            category='conference',
            date_time=timezone.now() + timedelta(days=10),
            ticket_price=500,
            available_seats=100
        )

        self.client = APIClient()
        self.client.force_authenticate(user=self.admin)

    def test_admin_can_update_event(self):

        data = {
            'event_code': 'EVT201',
            'name': 'Advanced Python Conference',
            'venue': 'Mumbai',
            'category': 'conference',
            'date_time': (
                timezone.now() + timedelta(days=15)
            ).isoformat(),
            'ticket_price': '700.00',
            'available_seats': 100
        }

        response = self.client.put(
            f'/api/events/{self.event.id}/',
            data,
            format='json'
        )

        self.assertEqual(response.status_code, 200)

        self.event.refresh_from_db()

        self.assertEqual(
            self.event.name,
            'Advanced Python Conference'
        )

        self.assertEqual(self.event.venue, 'Mumbai')


# ==============================
# REGULAR USER UPDATE TESTS
# ==============================

class RegularUserEventUpdateTest(TestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username='normaluser2',
            password='user12345'
        )

        self.event = Event.objects.create(
            event_code='EVT301',
            name='Python Conference',
            venue='Pune',
            category='conference',
            date_time=timezone.now() + timedelta(days=10),
            ticket_price=500,
            available_seats=100
        )

        self.client = APIClient()
        self.client.force_authenticate(user=self.user)

    def test_regular_user_cannot_update_event(self):

        data = {
            'event_code': 'EVT301',
            'name': 'Changed Conference',
            'venue': 'Mumbai',
            'category': 'conference',
            'date_time': (
                timezone.now() + timedelta(days=15)
            ).isoformat(),
            'ticket_price': '700.00',
            'available_seats': 100
        }

        response = self.client.put(
            f'/api/events/{self.event.id}/',
            data,
            format='json'
        )

        self.assertEqual(response.status_code, 403)

        self.event.refresh_from_db()

        self.assertEqual(
            self.event.name,
            'Python Conference'
        )


# ==============================
# ADMIN EVENT DELETE TESTS
# ==============================

class AdminEventDeleteTest(TestCase):

    def setUp(self):
        self.admin = User.objects.create_user(
            username='deleteadmin',
            password='admin12345',
            is_staff=True
        )

        self.event = Event.objects.create(
            event_code='EVT401',
            name='Old Conference',
            venue='Pune',
            category='conference',
            date_time=timezone.now() + timedelta(days=10),
            ticket_price=500,
            available_seats=100
        )

        self.client = APIClient()
        self.client.force_authenticate(user=self.admin)

    def test_admin_can_delete_event(self):

        response = self.client.delete(
            f'/api/events/{self.event.id}/'
        )

        self.assertEqual(response.status_code, 204)
        self.assertEqual(Event.objects.count(), 0)


# ==============================
# REGULAR USER DELETE TESTS
# ==============================

class RegularUserEventDeleteTest(TestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username='deleteuser',
            password='user12345'
        )

        self.event = Event.objects.create(
            event_code='EVT501',
            name='Music Festival',
            venue='Mumbai',
            category='concert',
            date_time=timezone.now() + timedelta(days=10),
            ticket_price=1000,
            available_seats=200
        )

        self.client = APIClient()
        self.client.force_authenticate(user=self.user)

    def test_regular_user_cannot_delete_event(self):

        response = self.client.delete(
            f'/api/events/{self.event.id}/'
        )

        self.assertEqual(response.status_code, 403)

        self.assertTrue(
            Event.objects.filter(id=self.event.id).exists()
        )


# ==============================
# ADD SEATS API TESTS
# ==============================

class AddSeatsAPITest(TestCase):

    def setUp(self):
        self.admin = User.objects.create_superuser(
            username='seatadmin',
            password='admin12345',
            email='admin@test.com'
        )

        self.user = User.objects.create_user(
            username='normaluser',
            password='user12345'
        )

        self.event = Event.objects.create(
            event_code='SEATS101',
            name='Python Conference',
            venue='Pune',
            category='conference',
            date_time=timezone.now() + timedelta(days=10),
            ticket_price=500,
            available_seats=20
        )

        self.client = APIClient()
        self.url = f'/api/events/{self.event.id}/add-seats/'

    def test_admin_can_add_seats(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.post(
            self.url,
            {'seats': 50},
            format='json'
        )

        self.assertEqual(response.status_code, 200)

        self.event.refresh_from_db()
        self.assertEqual(self.event.available_seats, 70)

    def test_normal_user_cannot_add_seats(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.url,
            {'seats': 50},
            format='json'
        )

        self.assertEqual(response.status_code, 403)

    def test_admin_cannot_add_zero_seats(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.post(
            self.url,
            {'seats': 0},
            format='json'
        )

        self.assertEqual(response.status_code, 400)

        self.event.refresh_from_db()
        self.assertEqual(self.event.available_seats, 20)
