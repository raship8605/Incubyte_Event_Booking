
from django.urls import path

from .views import (
    EventListView,
    EventSearchView,
    EventUpdateView,
    AddSeatsView,
)

from bookings.views import BookingCreateView


urlpatterns = [
    # Search events
    path('search/', EventSearchView.as_view(), name='event-search'),

    # List and create events
    path('', EventListView.as_view(), name='event-list'),

    # Add seats to an event
    path(
        '<int:pk>/add-seats/',
        AddSeatsView.as_view(),
        name='add-seats',
    ),

    # Book event tickets
path('<int:event_id>/book/', BookingCreateView.as_view(), name='event-book'),
    # Update and delete events
    path(
        '<int:pk>/',
        EventUpdateView.as_view(),
        name='event-update',
    ),
]
