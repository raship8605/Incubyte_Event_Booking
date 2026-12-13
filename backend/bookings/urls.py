from django.urls import path
from .views import (
    BookingCreateView,
    MyBookingsView,
    BookingCancelView
)
urlpatterns = [
    path(
        'events/<int:event_id>/book/',
        BookingCreateView.as_view(),
        name='booking-create'
    ),
    path('me/', MyBookingsView.as_view(), name='my-bookings'),
    path(
    '<int:booking_id>/cancel/',
    BookingCancelView.as_view(),
    name='booking-cancel'
),
]