from django.shortcuts import render

# Create your views here.

from django.db import transaction
from django.utils import timezone

from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from events.models import Event
from .models import Booking
from .serializers import BookingSerializer


class BookingCreateView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, event_id):

        tickets = request.data.get('tickets')

        if not isinstance(tickets, int) or isinstance(tickets, bool) or tickets < 1:
            return Response(
                {'error': 'Ticket quantity must be a whole number greater than zero.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        with transaction.atomic():

            try:
                event = Event.objects.select_for_update().get(
                    id=event_id
                )
            except Event.DoesNotExist:
                return Response(
                    {'error': 'Event not found.'},
                    status=status.HTTP_404_NOT_FOUND
                )

            if event.date_time <= timezone.now():
                return Response(
                    {'error': 'Cannot book a past event.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            if tickets > event.available_seats:
                return Response(
                    {'error': 'Not enough seats available.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            total_price = event.ticket_price * tickets

            booking = Booking.objects.create(
                user=request.user,
                event=event,
                tickets=tickets,
                total_price=total_price
            )

            event.available_seats -= tickets
            event.save(update_fields=['available_seats'])

        serializer = BookingSerializer(booking)

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )

class MyBookingsView(generics.ListAPIView):

    serializer_class = BookingSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Booking.objects.filter(
            user=self.request.user
        ).order_by('-booking_date')

class BookingCancelView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, booking_id):

        try:
            booking = Booking.objects.get(id=booking_id)

        except Booking.DoesNotExist:
            return Response(
                {'error': 'Booking not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        # Check booking ownership
        if booking.user != request.user:
            return Response(
                {'error': 'You cannot cancel another user booking.'},
                status=status.HTTP_403_FORBIDDEN
            )

        # Check whether already cancelled
        if booking.status == 'cancelled':
            return Response(
                {'error': 'Booking is already cancelled.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check whether event has already started
        if booking.event.date_time <= timezone.now():
            return Response(
                {'error': 'Cannot cancel booking after event starts.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        with transaction.atomic():

            booking.status = 'cancelled'
            booking.save(update_fields=['status'])

            event = booking.event
            event.available_seats += booking.tickets
            event.save(update_fields=['available_seats'])

        return Response(
            {'message': 'Booking cancelled successfully.'},
            status=status.HTTP_200_OK
        )