from django.test import TestCase

# Create your tests here.

from django.test import TestCase
from django.contrib.auth.models import User
from django.utils import timezone
from datetime import timedelta
from decimal import Decimal

from events.models import Event
from .models import Booking
from rest_framework.test import APIClient


class BookingModelTest(TestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username='bookinguser',
            password='user12345'
        )

        self.event = Event.objects.create(
            event_code='BOOK101',
            name='Python Conference',
            venue='Pune',
            category='conference',
            date_time=timezone.now() + timedelta(days=10),
            ticket_price=500,
            available_seats=100
        )

    def test_booking_creation(self):

        booking = Booking.objects.create(
            user=self.user,
            event=self.event,
            tickets=3,
            total_price=Decimal('1500.00')
        )

        self.assertEqual(booking.tickets, 3)
        self.assertEqual(
            booking.total_price,
            Decimal('1500.00')
        )
        self.assertEqual(booking.status, 'confirmed')
        self.assertEqual(booking.event, self.event)
        self.assertEqual(booking.user, self.user)



class BookingCreateAPITest(TestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username='apiuser',
            password='user12345'
        )

        self.event = Event.objects.create(
            event_code='API101',
            name='Python Conference',
            venue='Pune',
            category='conference',
            date_time=timezone.now() + timedelta(days=10),
            ticket_price=500,
            available_seats=100
        )

        self.client = APIClient()
        self.client.force_authenticate(user=self.user)

        self.url = f'/api/bookings/events/{self.event.id}/book/'

    def test_user_can_book_tickets(self):

        response = self.client.post(
            self.url,
            {'tickets': 3},
            format='json'
        )

        self.assertEqual(response.status_code, 201)

        self.assertEqual(
            response.data['total_price'],
            '1500.00'
        )

        self.event.refresh_from_db()

        self.assertEqual(self.event.available_seats, 97)

        self.assertEqual(Booking.objects.count(), 1)

    def test_user_cannot_book_more_than_available_seats(self):

        response = self.client.post(
            self.url,
            {'tickets': 101},
            format='json'
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(Booking.objects.count(), 0)

        self.event.refresh_from_db()

        self.assertEqual(self.event.available_seats, 100)

    def test_user_cannot_book_zero_tickets(self):

        response = self.client.post(
            self.url,
            {'tickets': 0},
            format='json'
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(Booking.objects.count(), 0)


class MyBookingsAPITest(TestCase):

    def setUp(self):
        self.user1 = User.objects.create_user(
            username='user1',
            password='user12345'
        )

        self.user2 = User.objects.create_user(
            username='user2',
            password='user12345'
        )

        self.event = Event.objects.create(
            event_code='MYBOOK101',
            name='Python Conference',
            venue='Pune',
            category='conference',
            date_time=timezone.now() + timedelta(days=10),
            ticket_price=500,
            available_seats=100
        )

        # Booking belonging to user1
        Booking.objects.create(
            user=self.user1,
            event=self.event,
            tickets=2,
            total_price=Decimal('1000.00')
        )

        # Booking belonging to user2
        Booking.objects.create(
            user=self.user2,
            event=self.event,
            tickets=3,
            total_price=Decimal('1500.00')
        )

        self.client = APIClient()
        self.client.force_authenticate(user=self.user1)

        self.url = '/api/bookings/me/'

    def test_user_can_see_own_bookings(self):
        response = self.client.get(self.url)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['tickets'], 2)

    def test_user_cannot_see_other_users_bookings(self):
        response = self.client.get(self.url)

        for booking in response.data:
            self.assertNotEqual(
                booking['tickets'], 3
            )

class BookingCancelAPITest(TestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username='canceluser',
            password='user12345'
        )

        self.other_user = User.objects.create_user(
            username='otheruser',
            password='user12345'
        )

        self.event = Event.objects.create(
            event_code='CANCEL101',
            name='Python Conference',
            venue='Pune',
            category='conference',
            date_time=timezone.now() + timedelta(days=10),
            ticket_price=500,
            available_seats=90
        )

        self.booking = Booking.objects.create(
            user=self.user,
            event=self.event,
            tickets=10,
            total_price=Decimal('5000.00')
        )

        self.client = APIClient()
        self.client.force_authenticate(user=self.user)

        self.url = f'/api/bookings/{self.booking.id}/cancel/'

    def test_user_can_cancel_own_booking(self):
        response = self.client.post(self.url)

        self.assertEqual(response.status_code, 200)

        self.booking.refresh_from_db()
        self.event.refresh_from_db()

        self.assertEqual(self.booking.status, 'cancelled')
        self.assertEqual(self.event.available_seats, 100)

    def test_user_cannot_cancel_twice(self):
        self.client.post(self.url)

        response = self.client.post(self.url)

        self.assertEqual(response.status_code, 400)

    def test_user_cannot_cancel_another_users_booking(self):
        self.client.force_authenticate(user=self.other_user)

        response = self.client.post(self.url)

        self.assertEqual(response.status_code, 403)

    def test_user_cannot_cancel_after_event_starts(self):
        self.event.date_time = timezone.now() - timedelta(days=1)
        self.event.save()

        response = self.client.post(self.url)

        self.assertEqual(response.status_code, 400)


