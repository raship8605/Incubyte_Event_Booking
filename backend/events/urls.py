from django.urls import path
from .views import EventListView, EventSearchView
from .views import EventListView, EventSearchView, EventUpdateView, AddSeatsView


urlpatterns = [
    path('search', EventSearchView.as_view(), name='event-search'),
    path('', EventListView.as_view(), name='event-list'),
    path('<int:pk>/', EventUpdateView.as_view(), name='event-update'),
    path(
    '<int:pk>/add-seats/',
    AddSeatsView.as_view(),
    name='add-seats'
),
]