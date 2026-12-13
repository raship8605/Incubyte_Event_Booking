
from rest_framework import generics
from rest_framework.permissions import AllowAny, IsAdminUser
from django.utils import timezone

from .models import Event
from .serializers import EventSerializer
from rest_framework.permissions import IsAdminUser
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status


class EventListView(generics.ListCreateAPIView):
    serializer_class = EventSerializer

    def get_queryset(self):
        return Event.objects.filter(
            date_time__gt=timezone.now()
        ).order_by('date_time')

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAdminUser()]

        return [AllowAny()]


class EventSearchView(generics.ListAPIView):
    serializer_class = EventSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = Event.objects.filter(
            date_time__gt=timezone.now()
        )

        name = self.request.query_params.get('name')
        venue = self.request.query_params.get('venue')
        category = self.request.query_params.get('category')
        min_price = self.request.query_params.get('min_price')
        max_price = self.request.query_params.get('max_price')
        start_date = self.request.query_params.get('start_date')
        end_date = self.request.query_params.get('end_date')

        if name:
            queryset = queryset.filter(name__icontains=name)

        if venue:
            queryset = queryset.filter(venue__icontains=venue)

        if category:
            queryset = queryset.filter(category=category)

        if min_price:
            queryset = queryset.filter(ticket_price__gte=min_price)

        if max_price:
            queryset = queryset.filter(ticket_price__lte=max_price)

        if start_date:
            queryset = queryset.filter(date_time__date__gte=start_date)

        if end_date:
            queryset = queryset.filter(date_time__date__lte=end_date)

        return queryset.order_by('date_time')



class EventUpdateView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Event.objects.all()
    serializer_class = EventSerializer
    permission_classes = [IsAdminUser]

class AddSeatsView(APIView):

    permission_classes = [IsAdminUser]

    def post(self, request, pk):

        seats = request.data.get('seats')

        if (
            not isinstance(seats, int)
            or isinstance(seats, bool)
            or seats < 1
        ):
            return Response(
                {'error': 'Seats must be a whole number greater than zero.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            event = Event.objects.get(id=pk)

        except Event.DoesNotExist:
            return Response(
                {'error': 'Event not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        event.available_seats += seats
        event.save(update_fields=['available_seats'])

        return Response(
            {
                'message': 'Seats added successfully.',
                'available_seats': event.available_seats
            },
            status=status.HTTP_200_OK
        )